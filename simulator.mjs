import { evaluateQuality, FIXTURE_ANSWERS, QUALITY_TASKS } from './quality.mjs';

const NANOS_PER_DOLLAR = 1_000_000_000;

export const dollars = nanos => nanos / NANOS_PER_DOLLAR;
export function formatUsd(nanos, digits = 5, language = 'en-US') {
  const amount = new Intl.NumberFormat(language, {
    minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(dollars(nanos));
  return `US$${amount}`;
}
export const DEFAULT_RULE = Object.freeze({ budget: 0.2, warnPercent: 80, autoBrake: true });
export const LIMITS = Object.freeze({ runsPerDay: 5, daily: 500_000_000, total: 25_000_000_000, cooldownMs: 5_000 });
export const QUALITY = Object.freeze({ minimum: 80, maximumDrop: 10 });
export const FIXTURE_STARTED_AT = '2026-12-23T02:00:00.000Z';
export const COST_BASIS = 'Estimate (mock data) / 估算（假資料）';

export const MODELS = Object.freeze({
  premium: Object.freeze({ label: 'Nemotron 3 Ultra', input: 1_000, output: 3_000 }),
  economy: Object.freeze({ label: 'Nemotron 3 Nano', input: 60, output: 240 }),
});

export const OPENING_SPEND = 125_420_000;
const MINUTES_UNTIL_MONTH_END = 120;
const RATE_WINDOW = 3;

const usage = (agent, task, input, output) => ({ agent, task, input, output });
const brief = (input, output) => usage('Briefing agent', 'Summarize release notes', input, output);

export const DEMO_BATCHES = Object.freeze([
  [brief(190, 20)],
  [brief(210, 25)],
  [brief(200, 25)],
  [brief(3_000, 300)],
  [brief(3_100, 280)],
  [brief(2_900, 290)],
  [brief(3_000, 300)],
  [brief(3_250, 310)],
  [brief(3_050, 295)],
]);

export function validateRule(rule) {
  if (!rule || !Number.isFinite(rule.budget) || rule.budget < 0.01 || rule.budget > 25 ||
      !Number.isInteger(rule.warnPercent) || rule.warnPercent < 1 || rule.warnPercent > 100 ||
      typeof rule.autoBrake !== 'boolean') {
    throw new RangeError('Enter a budget from $0.01 to $25 and a whole-number threshold from 1 to 100%.');
  }
  return { budget: Math.round(rule.budget * 100) / 100, warnPercent: rule.warnPercent, autoBrake: rule.autoBrake };
}

export function price(model, { input, output }) {
  return input * MODELS[model].input + output * MODELS[model].output;
}

function summarizeUsage(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = JSON.stringify([row.agent, row.task, row.model]);
    const group = groups.get(key) ?? { agent: row.agent, task: row.task, model: row.model, input: 0, output: 0, cost: 0 };
    group.input += row.input;
    group.output += row.output;
    group.cost += row.cost;
    groups.set(key, group);
  }
  return [...groups.values()];
}

export function buildDemo(rule = DEFAULT_RULE, {
  batches = DEMO_BATCHES,
  answers = FIXTURE_ANSWERS,
  openingSpend = OPENING_SPEND,
  minutesUntilMonthEnd = MINUTES_UNTIL_MONTH_END,
  forceEconomy = false,
} = {}) {
  rule = validateRule(rule);
  const budget = Math.round(rule.budget * NANOS_PER_DOLLAR);
  const warningAt = budget * rule.warnPercent / 100;
  const usageRows = [];
  const events = [];
  const samples = [];
  const frames = [];
  let model = forceEconomy ? 'economy' : 'premium';
  let actual = 0;
  let baseline = 0;
  let tokens = 0;
  let gateAt = -1;
  let quality = null;
  let warning = null;

  function record(row, currentModel) {
    const cost = price(currentModel, row);
    actual += cost;
    tokens += row.input + row.output;
    usageRows.push({ ...row, model: currentModel, cost });
    return cost;
  }

  for (const [index, batch] of batches.entries()) {
    const minute = index + 1;
    let eventOffsetMs = 0;
    const event = (type, data = {}) => {
      const timestamp = new Date(Date.parse(FIXTURE_STARTED_AT) + index * 60_000 + eventOffsetMs).toISOString();
      events.push({ ...data, minute, type, timestamp });
      eventOffsetMs += 1_000;
    };
    if (minute === 1 && forceEconomy) event('cap');

    const shouldBrake = warning && rule.autoBrake && minute === warning.minute + 1 && model === 'premium';
    if (shouldBrake) {
      model = 'economy';
      gateAt = minute + 1;
      event('brake', { from: 'premium', to: model });
    }

    const cost = batch.reduce((sum, row) => sum + record(row, model), 0);
    const withoutBrake = batch.reduce((sum, row) => sum + price('premium', row), 0);
    baseline += withoutBrake;
    samples.push({ minute, cost, withoutBrake, model });
    if (shouldBrake && cost < samples[index - 1].cost) event('curve', { from: samples[index - 1].cost, to: cost });
    else if (shouldBrake && cost < withoutBrake) event('avoided', { from: withoutBrake, to: cost });

    if (minute === gateAt) {
      for (const candidate of ['premium', 'economy']) {
        for (const task of QUALITY_TASKS) {
          record(usage('Quality gate', task.name, task.input, task.output), candidate);
        }
      }
      quality = evaluateQuality(answers, QUALITY);
      event('quality', { premium: quality.premium, economy: quality.economy, gap: quality.gap, passed: quality.passed });
      if (!quality.passed) {
        model = 'premium';
        event('rollback');
      }
    }

    const recent = samples.slice(-RATE_WINDOW);
    const rate = recent.reduce((sum, sample) => sum + sample.cost, 0) / recent.length;
    const spend = openingSpend + actual;
    const remainingMonth = Math.max(0, minutesUntilMonthEnd - minute);
    const projected = spend + rate * remainingMonth;
    const minutesLeft = spend >= budget ? 0 : rate ? Math.ceil((budget - spend) / rate) : null;
    if (!warning && recent.length === RATE_WINDOW && projected >= warningAt) {
      warning = { minute, minutesLeft, projected, runsOutThisMonth: minutesLeft !== null && minutesLeft <= remainingMonth };
      event('anomaly', { rate, projected, warningAt });
      event('warning', { ...warning, autoBrake: rule.autoBrake });
    }

    const finished = minute === batches.length;
    const savings = baseline - actual;
    const settlement = finished ? { savings, percent: baseline ? 100 * savings / baseline : 0 } : null;
    if (settlement) event('settlement', { ...settlement, baseline, actual });
    frames.push({
      minute, model, actual, baseline, tokens, rate, spend, projected, minutesLeft, warning,
      events: [...events], samples: [...samples], usage: summarizeUsage(usageRows), quality,
      settlement,
    });
  }

  return { frames, actual, forceEconomy, rule, costBasis: COST_BASIS };
}

export function replayReason({ keyAvailable, creditsRemaining, creditsExpireAt }, now = Date.now()) {
  if (!keyAvailable) return 'missingKey';
  if (creditsExpireAt != null && creditsExpireAt <= now) return 'creditsExpired';
  if (creditsRemaining <= 0) return 'creditsExhausted';
  return null;
}

export function createDemoService({ limits = LIMITS, clock = Date.now } = {}) {
  const cachedPlans = new Map();
  let day = '';
  let runs = 0;
  let daily = 0;
  let total = 0;
  let lastRun = -Infinity;

  function plan(rule, forceEconomy) {
    const key = JSON.stringify([rule, forceEconomy]);
    if (!cachedPlans.has(key)) {
      if (cachedPlans.size >= 32) cachedPlans.delete(cachedPlans.keys().next().value);
      cachedPlans.set(key, buildDemo(rule, { forceEconomy }));
    }
    return cachedPlans.get(key);
  }

  return {
    start(settings) {
      const rule = validateRule(settings);
      const now = clock();
      const today = new Date(now).toISOString().slice(0, 10);
      if (today !== day) {
        day = today;
        runs = 0;
        daily = 0;
      }
      if (now - lastRun < limits.cooldownMs) return { blocked: 'cooldown' };
      if (runs >= limits.runsPerDay) return { blocked: 'runLimit' };
      const available = Math.min(limits.daily - daily, limits.total - total);
      let run = plan(rule, false);
      if (run.actual > available) run = plan(rule, true);
      if (run.actual > available) return { blocked: 'costLimit' };

      lastRun = now;
      runs++;
      daily += run.actual;
      total += run.actual;
      return { ...run, startedAt: now };
    },
  };
}
