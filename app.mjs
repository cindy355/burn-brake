import { DEFAULT_RULE, LIMITS, MODELS, QUALITY, formatUsd, validateRule } from './simulator.mjs';
import { loadRecordings, recording, staticReplay, testRule } from './runtime.mjs';

const el = id => document.getElementById(id);
const STEP_MS = 900;
const RULE_KEY = 'burn-brake.rule';
const LANGUAGE_KEY = 'burn-brake.language';
const text = {
  en: {
    liveMode: 'Measured', showLive: 'View measured replay', showMock: 'Mock scenario',
    scenario: 'Measured scenario', sampleCostLabel: 'Included sample checks',
    scenarioNames: { 'long-context': 'Long context · sampled', 'runaway-loop': 'Runaway loop · sampled',
      'multi-agent-burst': 'Multi-agent burst · sampled', 'full-gate': 'Full check · rollback' },
    sampleBaseline: 'All Super VL (measured)', sampleChartHint: 'Cost by workload batch',
    sampleSettlementHint: 'Compare routed costs, including sample checks, with matched all-Super VL calls.',
    sampleRuleHint: interval => `After the brake, compare the first eligible task and every ${interval}th task thereafter. A failed check restores Super VL.`,
    sampleQualityHint: 'Sampled tasks are scored against fixed answers on both routes.',
    sampleGateRule: 'Both models must return the exact reference answer on each sampled task.',
    sampleWarnings: { repeatedPolls: 'The same unchanged job was polled four times. Burn Brake switches to Lightning.',
      parallelAgents: 'Three agents spiked in the same batch. Burn Brake switches to Lightning.',
      costSpike: 'The long-context batch crossed 3× the warm-up cost. Burn Brake switches to Lightning.' },
    sampleRollback: 'A sampled answer failed the check. Super VL resumed handling eligible work.',
    sampleSwitched: 'Lightning is handling eligible work, with periodic comparisons to Super VL.',
    liveReady: 'Recorded Nebius API responses and token counts. Replay is local.',
    staticReady: 'Mock data playback. Try a rule change or return to the recorded live test.',
    judgeEvidence: 'Judging evidence',
    liveCostBasis: 'Measured tokens × official rates', liveSpend: 'Cost so far',
    liveRate: 'Latest workload cost', liveRateHint: 'One workload request', liveChartHint: 'Cost per workload request',
    liveRuleHint: 'A request costing at least 3× the warm-up average triggers the brake. The test cap was US$1.',
    liveQualityHint: 'Ten tasks scored against fixed answers using real API responses.',
    liveSettlement: 'Test settlement', liveSettlementHint: 'Compare the routed test with the same workload repriced on the initial model.',
    liveBaseline: 'Without brake (estimate)', liveEventsHint: 'Actual event times in UTC.',
    liveFoot: 'Live costs use API-reported token counts and the official rates. Playing either recording uses zero API calls.',
    liveStep: (step, total) => `Step ${step} of ${total}`, liveCap: cap => `${cap} run cap`,
    liveWarning: 'A workload request cost at least 3× the warm-up average. Burn Brake switches to Lightning.',
    liveRollback: 'Quality gate restored Super VL',
    liveRollbackDetail: 'Lightning exceeded the allowed score gap. Super VL handled the next workload.',
    liveSwitchedDetail: 'Lightning processed the same long-context workload.',
    liveCostSettled: 'Measured test costs settled',
    liveBrake: 'Route changed from Super VL to Lightning', curveDidNotFall: 'Workload cost did not fall',
    additionalCost: 'Additional cost', increase: 'Cost increase',
    mode: 'Offline replay', fixtureMode: 'Local simulation', language: 'Language', eyebrow: 'Agent budget control',
    hero: 'Stop your AI agents from burning your budget.',
    intro: 'See spending speed, switch to a cheaper model, and check the answers.',
    run: 'Play demo', replay: 'Replay demo', pause: 'Pause', previous: 'Previous', next: 'Next',
    playhead: 'Replay position', minuteOf: (minute, total) => `Minute ${minute} of ${total}`,
    recordedReady: 'A complete recording is loaded. Play it or jump to any minute.',
    fixtureAvailable: 'The mock service is available. The complete recording is ready to play.',
    missingKey: 'No API key. The complete recording is ready to play.',
    creditsExhausted: 'Credits exhausted. The complete recording is ready to play.',
    creditsExpired: 'Credits expired. The complete recording is ready to play.',
    unavailable: 'The demo service is unavailable. The complete recording is ready to play.',
    fixtureReady: 'Local rule test using mock usage and answers.',
    testRule: 'Test rule with mock data', loadRecording: 'Return to recording', download: 'Download evidence',
    costBasis: 'Estimate (mock data)', answerDetails: 'Questions and answers',
    active: 'Agent is running', activeDetail: 'Tracking tokens and cost as the agent runs tasks.',
    risk: 'Spending is on track to pass your warning threshold',
    switched: 'Brake applied. The agent is using a cheaper model.',
    reverted: 'Switched back to Ultra after the quality check',
    economy: 'Economy route active under the demo cap',
    done: 'Simulation complete',
    cooldown: 'The demo is cooling down. The complete recording is ready to play.',
    runLimit: 'The daily run limit was reached. The complete recording is ready to play.',
    costLimit: 'The demo cost limit was reached. The complete recording is ready to play.',
    runwayWarning: minutes => `At that speed, your monthly budget would run out in ${minutes} minutes.`,
    exhausted: 'The simulated monthly budget has been reached.',
    forecastWarning: amount => `At that speed, the projected month-end bill is ${amount} (mock estimate).`,
    autoOff: 'Turn on auto-switch to have Burn Brake change models.',
    switching: 'Burn Brake will switch to Nano to slow spending.',
    metrics: 'Budget metrics', monthSpend: 'Month-to-date spend', budgetOf: amount => `of ${amount} monthly budget`,
    burnRate: 'Spending speed', perMinute: value => `${value}/min`, recentAverage: 'Average of the last 3 simulated minutes',
    runway: 'Time until budget runs out', minutes: value => `${value} min`, projectionOf: value => `${value} projected at month end`,
    currentModel: 'Current model', currentModelColumn: 'Model', economyReady: 'Economy route ready',
    routePremium: 'Premium comparison route', routeEconomy: 'Economy route',
    chart: 'Spend over time', chartHint: 'Workload cost per simulated minute',
    chartCaption: 'Evaluation costs are included in the totals below.',
    actual: 'Routed cost', without: 'Without brake',
    rule: 'Brake rule', ruleHint: 'Warn when the projected month-end bill reaches the threshold.',
    budget: 'Monthly budget', threshold: 'Warning threshold', automatic: 'Auto-switch model', save: 'Save rule',
    savedRule: 'Rule saved for the next run.', invalidRule: 'Enter $0.01–$25 and a whole-number threshold of 1–100%.',
    quality: 'Quality gate', qualityHint: 'Ten tasks scored against fixed answers (mock results).', waiting: 'Waiting',
    expected: 'Expected', gap: points => `Gap of ${points} percentage points.`,
    before: 'Before · Ultra', after: 'After · Nano', passed: 'Passed', failed: 'Rolled back', skipped: 'Skipped',
    gateRule: (floor, drop) => `Nano must score at least ${floor}% and finish within ${drop} points of Ultra.`,
    correct: 'Pass', wrong: 'Fail', settlement: 'Session savings',
    settlementHint: 'The same workloads at Ultra rates, minus the routed cost.',
    saved: 'USD saved', reduction: 'Cost reduction', baseline: 'Without brake', sessionCost: 'This demo, including checks',
    monthEstimate: `31 days at ${LIMITS.runsPerDay} demos/day`,
    usage: 'Usage by agent and task', noUsage: 'Waiting for usage', tokenTotal: count => `${count} total tokens`,
    agent: 'Agent / task', tokens: 'Tokens', cost: 'Cost', emptyUsage: 'Agent and task totals will appear here.',
    events: 'Event history', eventsHint: 'Recorded simulated times in UTC.',
    emptyEvents: 'Policy events will appear here during the demo.',
    foot: 'Mock data estimates. Select View live test for the measured December 25 run.',
    event: {
      cap: 'Demo cap selected Nano before starting', anomaly: 'Spending spike detected', warning: 'Budget warning issued',
      brake: 'Route changed from Ultra to Nano', curve: 'Spending speed fell',
      avoided: 'Spending was lower than the Ultra baseline', quality: 'Quality results compared',
      rollback: 'Quality gate restored the Ultra route', settlement: 'Session savings calculated',
    },
    labels: {},
  },
  'zh-Hant': {
    liveMode: 'Measured · 實測', showLive: '查看實測回放', showMock: '假資料情境',
    scenario: '實測情境', sampleCostLabel: '已含抽樣品檢費',
    scenarioNames: { 'long-context': '長上下文 · 抽樣', 'runaway-loop': '失控迴圈 · 抽樣',
      'multi-agent-burst': '多助理暴衝 · 抽樣', 'full-gate': '全量品檢 · 回滾' },
    sampleBaseline: '全 Super VL（實測）', sampleChartHint: '每批任務的費用',
    sampleSettlementHint: '將含抽樣品檢的路由成本，與同一批任務全跑 Super VL 的實測成本比較。',
    sampleRuleHint: interval => `煞車後檢查第一項適用任務，之後每隔 ${interval} 項抽查一次。未通過就切回 Super VL。`,
    sampleQualityHint: '同一組抽查任務由兩個模型作答，再按固定答案判分。',
    sampleGateRule: '每筆抽查中，兩個模型都必須給出符合格式的標準答案。',
    sampleWarnings: { repeatedPolls: '同一個未變更的工作已輪詢四次。Burn Brake 將切換到 Lightning。',
      parallelAgents: '同一批次有三個助理同時暴衝。Burn Brake 將切換到 Lightning。',
      costSpike: '長上下文批次費用超過暖身平均值三倍。Burn Brake 將切換到 Lightning。' },
    sampleRollback: '抽查未通過，已由 Super VL 接手後續任務。',
    sampleSwitched: 'Lightning 正在處理適用任務，系統會定期用 Super VL 對照。',
    liveReady: 'Nebius API 回應與 token 用量實錄，可在本機回放。',
    staticReady: '假資料回放。可調整規則，或回到真實實測紀錄。',
    judgeEvidence: '評審證據',
    liveCostBasis: '實測 token × 官方費率', liveSpend: '本次累計費用',
    liveRate: '最近一筆任務費用', liveRateHint: '單筆任務呼叫', liveChartHint: '每筆任務的費用',
    liveRuleHint: '單筆任務成本達暖身平均值的 3 倍時啟動煞車，整輪上限為 US$1。',
    liveQualityHint: '以標準答案判分，使用兩個模型的真實 API 回應。',
    liveSettlement: '實測結算', liveSettlementHint: '以原模型費率重算同一批任務，並比較含品質測試的實際路由費用。',
    liveBaseline: '未煞車（估算）', liveEventsHint: '事件發生的真實 UTC 時間。',
    liveFoot: '實測費用以 API 回傳的 token 數及官方費率重算。兩種回放皆不呼叫 API。',
    liveStep: (step, total) => `第 ${step}／${total} 步`, liveCap: cap => `單輪上限 ${cap}`,
    liveWarning: '單筆任務費用達暖身平均值的 3 倍。Burn Brake 將切換到 Lightning。',
    liveRollback: '品質未達門檻，已切回 Super VL',
    liveRollbackDetail: 'Lightning 的分差超過門檻，下一筆任務由 Super VL 處理。',
    liveSwitchedDetail: 'Lightning 已處理同一筆長上下文任務。',
    liveCostSettled: '已結算本次實測費用',
    liveBrake: '路由從 Super VL 切換到 Lightning', curveDidNotFall: '任務費用未下降',
    additionalCost: '增加費用', increase: '成本增幅',
    mode: '離線回放', fixtureMode: '本機模擬', language: '語言', eyebrow: 'AI 助理預算管理',
    hero: '別讓 AI 助理燒光你的預算。', intro: '監看花費速度、自動切到較便宜的模型，並查驗答案品質。',
    run: '播放示範', replay: '重新播放', pause: '暫停', previous: '上一步', next: '下一步',
    playhead: '回放進度', minuteOf: (minute, total) => `第 ${minute}／${total} 分鐘`,
    recordedReady: '已載入完整錄製示範，可播放或跳到任一分鐘。',
    fixtureAvailable: '本機模擬服務可用，已載入完整錄製示範。',
    missingKey: '目前沒有 API 金鑰，已載入完整錄製示範。',
    creditsExhausted: '點數已用完，已載入完整錄製示範。',
    creditsExpired: '點數已到期，已載入完整錄製示範。',
    unavailable: '示範服務目前無法使用，已載入完整錄製示範。',
    fixtureReady: '以本機假用量與假答案測試規則。',
    testRule: '用假資料測試規則', loadRecording: '回到錄製示範', download: '下載證據紀錄',
    costBasis: '估算（假資料）', answerDetails: '查看題目與答案',
    active: '助理正在處理任務', activeDetail: '同步計算任務的 token 與花費。',
    risk: '預估月末花費將超過警告門檻', switched: '已啟動煞車，助理已改用較便宜的模型。',
    reverted: '品質未達門檻，已切回 Ultra', economy: '已依示範用量上限切到省錢路由',
    done: '模擬結束',
    cooldown: '示範正在冷卻，已載入完整錄製示範。',
    runLimit: '已達每日示範上限，已載入完整錄製示範。',
    costLimit: '已達示範成本上限，已載入完整錄製示範。',
    runwayWarning: minutes => `照當時的速度，${minutes} 分鐘後就會用完本月預算。`,
    exhausted: '模擬花費已達本月預算。',
    forecastWarning: amount => `照當時的速度，月末帳單為 ${amount}（估算，假資料）。`,
    autoOff: '開啟自動切換即可讓 Burn Brake 更換模型。', switching: 'Burn Brake 將切換到 Nano，放慢花費速度。',
    metrics: '預算指標', monthSpend: '本月累計花費', budgetOf: amount => `每月預算 ${amount}`,
    burnRate: '花費速度', perMinute: value => `${value}／分鐘`, recentAverage: '最近 3 個模擬分鐘平均',
    runway: '距用完預算', minutes: value => `${value} 分鐘`, projectionOf: value => `月末預估 ${value}`,
    currentModel: '目前模型', currentModelColumn: '模型', economyReady: '省錢路由已就緒',
    routePremium: '高價對照路由', routeEconomy: '省錢路由', chart: '花費走勢', chartHint: '每個模擬分鐘的任務成本',
    chartCaption: '品質檢查費用計入下方結算。',
    actual: '煞車路由', without: '未煞車', rule: '煞車規則', ruleHint: '預估月末帳單達到門檻時發出警告。',
    budget: '每月預算', threshold: '警告門檻', automatic: '自動切換模型', save: '儲存規則',
    savedRule: '已儲存，下次執行會套用。', invalidRule: '預算須為 $0.01–$25，門檻須為 1–100 的整數。',
    quality: '品質守門', qualityHint: '以固定標準答案查驗十項任務，分數來自假答案。', waiting: '等待結果',
    expected: '標準答案', gap: points => `相差 ${points} 個百分點。`,
    before: '降級前 · Ultra', after: '降級後 · Nano', passed: '通過', failed: '已切回', skipped: '未執行',
    gateRule: (floor, drop) => `Nano 至少須得 ${floor}%，且與 Ultra 的分差不得超過 ${drop} 個百分點。`,
    correct: '通過', wrong: '未過', settlement: '本次省下多少',
    settlementHint: '以 Ultra 處理同批任務的費用，減去實際路由費用。',
    saved: '省下美元', reduction: '成本降幅', baseline: '未煞車費用', sessionCost: '單次示範（含品質檢查）',
    monthEstimate: `31 天估算（每天 ${LIMITS.runsPerDay} 場）`,
    usage: '助理與任務用量', noUsage: '等待用量資料', tokenTotal: count => `共 ${count} 個 token`,
    agent: '助理／任務', tokens: 'Token 數', cost: '費用', emptyUsage: '助理與任務的用量將顯示於此。',
    events: '事件紀錄', eventsHint: '時間戳採錄製時的模擬 UTC 時間。', emptyEvents: '規則事件會隨回放進度出現。',
    foot: '所有成本數字皆為估算（假資料）。回放不會呼叫模型服務。',
    event: {
      cap: '開始前依示範上限改用 Nano', anomaly: '偵測到花費速度異常', warning: '已發出預算警告',
      brake: '路由從 Ultra 切換為 Nano', curve: '花費速度下降', avoided: '費用低於同批 Ultra 基準',
      quality: '已比較品質分數', rollback: '品質守門已恢復 Ultra 路由', settlement: '已結算本次省下的費用',
    },
    labels: {
      'Briefing agent': '摘要助理', 'Summarize release notes': '摘要版本說明', 'Quality gate': '品質守門',
      'Reconcile invoice adjustments': '核算發票調整',
      'Convert a cross-day deadline': '換算跨日截止時間',
      'Apply authorization exceptions': '套用授權例外',
      'Schedule dependent jobs': '安排相依工作',
      'Reconcile retried transactions': '核銷重試交易',
      'Apply a tiered quota': '計算分級額度',
      'Count events at window boundaries': '計數時間窗邊界事件',
      'Select compatible releases': '選擇相容版本',
      'Rebalance inventory': '重新計算可用庫存',
      'Allocate shipments across priority queues': '依優先序分配出貨',
    },
  },
};

function loadSetting(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function saveSetting(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* The demo can run with storage disabled. */ }
}

let language = loadSetting(LANGUAGE_KEY, 'en');
if (!Object.hasOwn(text, language)) language = 'en';
let rule = DEFAULT_RULE;
try { rule = validateRule(loadSetting(RULE_KEY, DEFAULT_RULE)); }
catch { /* Use the defaults for invalid or outdated settings. */ }
let run = recording;
let liveRecording = null;
let scenarioRecordings = [];
let frameIndex = 0;
let timer = null;
let fallbackReason = 'recordedReady';
let loadingRun = false;
let ruleMessage = '';
let frame = run.frames[frameIndex];

const copy = () => text[language];
const localized = label => copy().labels[label] ?? label;
const money = (nanos, digits = 5) => formatUsd(nanos, digits, language);
const budgetMoney = value => money(value * 1_000_000_000, 2);
const percentage = value => `${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(value)}%`;
const isLive = () => run.source === 'live';
const isSampled = () => Boolean(run.scenario && run.policy);
const warningText = event => copy().sampleWarnings[event.reason] ?? copy().liveWarning;
const modelName = model => isLive() ? (model === 'premium' ? 'Nemotron 3.5 Super VL' : 'Nemotron 3.5 Lightning') : MODELS[model].label;
const recordedCost = nanos => money(nanos, isLive() ? 8 : 5);
function put(id, value) {
  const target = el(id);
  if (target.textContent !== value) target.textContent = value;
}

function child(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function renderNotice() {
  const t = copy();
  let title = frame.settlement ? t.done : t.active;
  let description = t.activeDetail;
  let tone = '';
  if (frame.warning) {
    const warning = frame.warning;
    const messages = [isLive() ? warningText(warning) : warning.minutesLeft === 0 ? t.exhausted : warning.runsOutThisMonth
      ? t.runwayWarning(warning.minutesLeft) : t.forecastWarning(money(warning.projected, 2))];
    title = t.risk;
    tone = 'warning';
    if (isLive()) title = t.event.anomaly;
    if (frame.quality && !frame.quality.passed) {
      title = isLive() ? t.liveRollback : t.reverted;
      if (isLive()) messages[0] = isSampled() ? t.sampleRollback : t.liveRollbackDetail;
    }
    else if (frame.model === 'economy') {
      title = run.forceEconomy ? t.economy : t.switched;
      if (isLive()) messages[0] = isSampled() ? t.sampleSwitched : t.liveSwitchedDetail;
      tone = '';
    } else if (!run.rule.autoBrake) messages.push(t.autoOff);
    else if (!frame.settlement && !isLive()) messages.push(t.switching);
    description = messages.join(' ');
  } else if (run.forceEconomy) {
    title = t.economy;
  }
  el('notice').dataset.tone = tone;
  el('notice').querySelector('.notice-icon').textContent = tone ? '!' : 'i';
  put('notice-title', title);
  put('notice-detail', description);
}

function renderEvidence() {
  const t = copy();
  const live = isLive();
  const costBasis = live ? t.liveCostBasis : t.costBasis;
  const usage = (frame?.usage ?? []).map(row => {
    const tr = document.createElement('tr');
    const work = child('td', localized(row.agent));
    work.append(child('small', localized(row.task)));
    tr.append(work, child('td', modelName(row.model)),
      child('td', (row.input + row.output).toLocaleString(language)), child('td', money(row.cost, 6)));
    return tr;
  });
  const events = (frame?.events ?? []).map(event => {
    const row = document.createElement('li');
    const body = document.createElement('div');
    const time = child('time', event.timestamp.replace('T', ' ').replace(/(?:\.000)?Z$/, ' UTC'));
    time.dateTime = event.timestamp;
    let detail = '';
    if (event.type === 'warning') {
      const warning = event.minutesLeft === 0 ? t.exhausted : event.runsOutThisMonth
        ? t.runwayWarning(event.minutesLeft) : t.forecastWarning(money(event.projected, 2));
      detail = live ? warningText(event) : `${warning} ${event.autoBrake ? t.switching : t.autoOff}`;
    }
    if (event.type === 'curve' || event.type === 'avoided' || event.type === 'curveDidNotFall') {
      const value = live ? recordedCost : amount => t.perMinute(money(amount));
      detail = `${value(event.from)} → ${value(event.to)} · ${costBasis}`;
    }
    if (event.type === 'quality') detail = `${percentage(event.premium)} → ${percentage(event.economy)}`;
    if (event.type === 'settlement') detail = `${recordedCost(event.actual ?? frame.actual)} · ${costBasis}`;
    if (!live && event.type === 'settlement') detail = `${money(event.savings)} · ${percentage(event.percent)} · ${costBasis}`;
    const eventTitle = live && event.type === 'brake' ? t.liveBrake
      : live && event.type === 'rollback' ? t.liveRollback
      : live && event.type === 'settlement' ? t.liveCostSettled
      : event.type === 'curveDidNotFall' ? t.curveDidNotFall : t.event[event.type];
    body.append(child('strong', eventTitle), time);
    if (detail) body.append(child('p', detail));
    row.append(body);
    return row;
  });
  put('token-total', frame ? t.tokenTotal(frame.tokens.toLocaleString(language)) : t.noUsage);
  el('usage-rows').replaceChildren(...usage);
  el('usage-empty').hidden = usage.length > 0;
  el('events').replaceChildren(...events);
  el('events-empty').hidden = events.length > 0;
}

function render() {
  const t = copy();
  const grade = frame?.quality;
  const result = frame?.settlement;
  const lastIndex = run.frames.length - 1;
  const recorded = run === recording;
  const live = isLive();
  const sampled = isSampled();
  document.querySelector('.metrics').classList.toggle('live-metrics', live);
  for (const item of document.querySelectorAll('[data-live-copy]')) {
    item.textContent = t[live ? item.dataset.liveCopy : item.dataset.i18n];
  }
  if (sampled) {
    for (const [key, value] of Object.entries({
      liveBaseline: t.sampleBaseline, liveChartHint: t.sampleChartHint, liveSettlementHint: t.sampleSettlementHint,
      liveQualityHint: t.sampleQualityHint, liveRuleHint: t.sampleRuleHint(run.policy.interval),
    })) {
      for (const item of document.querySelectorAll(`[data-live-copy="${key}"]`)) item.textContent = value;
    }
  }
  el('sample-cost-row').hidden = !sampled;
  put('sample-cost', result && sampled ? recordedCost(run.summary.qualityCost) : '—');
  const picker = el('live-scenario');
  const activeScenario = run.scenario ?? 'full-gate';
  el('scenario-picker').hidden = !live || scenarioRecordings.length === 0;
  const choices = [...scenarioRecordings, liveRecording].filter(Boolean).map(data => {
    const key = data.scenario ?? 'full-gate';
    const option = child('option', t.scenarioNames[key]);
    option.value = key;
    return option;
  });
  if (picker.options.length !== choices.length || choices.some((option, index) => picker.options[index].text !== option.text)) {
    picker.replaceChildren(...choices);
  }
  picker.value = activeScenario;
  el('runway-metric').hidden = live;
  el('month-estimate-row').hidden = live;
  el('rule-form').hidden = live;
  el('live-toggle').hidden = !liveRecording;
  put('live-toggle', live ? t.showMock : t.showLive);
  el('evidence-download').href = sampled ? './sampled-demo.json' : live ? './live-demo.json' : './evidence/closed-loop.md';
  el('judge-evidence').hidden = !staticReplay;
  renderNotice();
  put('mode-label', live ? t.liveMode : recorded ? t.mode : t.fixtureMode);
  put('replay-reason', live ? t.liveReady : recorded ? t[fallbackReason] : t.fixtureReady);
  put('run-label', timer !== null ? t.pause : frameIndex === lastIndex ? t.replay : t.run);
  const position = (live ? t.liveStep : t.minuteOf)(frame.minute, run.frames.length);
  put('replay-position', position);
  el('playhead').max = lastIndex;
  el('playhead').value = frameIndex;
  el('playhead').setAttribute('aria-valuetext', position);
  el('previous-frame').disabled = frameIndex === 0;
  el('next-frame').disabled = frameIndex === lastIndex;
  el('load-recording').hidden = recorded;
  el('test-rule').disabled = loadingRun;
  put('metrics-basis', live ? t.liveCostBasis : t.costBasis);
  put('spend', live ? recordedCost(frame.spend) : money(frame.spend, 4));
  put('budget-caption', live ? t.liveCap(money(run.cap ?? 1_000_000_000, 2)) : t.budgetOf(budgetMoney(run.rule.budget)));
  put('rate', live ? recordedCost(frame.rate) : t.perMinute(money(frame.rate)));
  put('runway', frame?.minutesLeft == null ? '—' : t.minutes(frame.minutesLeft));
  put('projection', frame ? t.projectionOf(money(frame.projected, 3)) : t.noUsage);
  put('model', modelName(frame.model));
  put('model-caption', frame ? frame.model === 'premium' ? t.routePremium : t.routeEconomy : t.economyReady);
  put('rule-status', t[ruleMessage] ?? '');

  put('quality-status', grade ? grade.passed ? t.passed : t.failed : result ? t.skipped : t.waiting);
  el('quality-status').dataset.tone = grade ? grade.passed ? 'pass' : 'fail' : '';
  put('before-label', live ? modelName('premium') : t.before);
  put('after-label', live ? modelName('economy') : t.after);
  put('score-before', grade ? percentage(grade.premium) : '—');
  put('score-after', grade ? percentage(grade.economy) : '—');
  const gate = sampled ? t.sampleGateRule : live ? t.gateRule(QUALITY.minimum, QUALITY.maximumDrop).replace('Nano','Lightning').replace('Ultra','Super VL')
    : t.gateRule(QUALITY.minimum, QUALITY.maximumDrop);
  put('gate-rule', grade ? `${gate} ${t.gap(grade.gap)}` : gate);
  el('quality-tasks').hidden = !grade;
  el('quality-tasks').replaceChildren(...(grade?.tasks ?? []).map(task => {
    const item = child('li', localized(task.name));
    const score = passed => passed ? t.correct : t.wrong;
    item.append(child('b', `${score(task.premium)} → ${score(task.economy)}`));
    return item;
  }));
  el('quality-answers').hidden = !grade;
  const questions = (grade?.tasks ?? []).map(task => {
    const item = child('li', task.prompt);
    item.append(child('p', `${t.expected} ${task.expected} · ${modelName('premium')} ${task.premiumAnswer} · ${modelName('economy')} ${task.economyAnswer}`));
    return item;
  });
  el('quality-questions').replaceChildren(...questions);

  const higher = live && result?.savings < 0;
  put('saved-label', higher ? t.additionalCost : t.saved);
  put('reduction-label', higher ? t.increase : t.reduction);
  put('saved', result ? recordedCost(higher ? -result.savings : result.savings) : '—');
  put('reduction', result ? percentage(higher ? -result.percent : result.percent) : '—');
  put('baseline', result ? recordedCost(frame.baseline) : '—');
  put('session-cost', result ? recordedCost(frame.actual) : '—');
  put('month-estimate', result ? money(frame.actual * LIMITS.runsPerDay * 31, 2) : '—');
  renderEvidence();
  drawChart();
}

function drawChart() {
  const canvas = el('cost-chart');
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  const points = frame?.samples ?? [];
  const max = Math.max(1_000_000, ...points.map(point => Math.max(point.cost, point.withoutBrake))) * 1.12;
  const live = isLive();
  const lastMinute = run.frames.length;
  const plot = { left: 77, right: width - 9, top: 13, bottom: height - 24 };
  const x = minute => plot.left + (minute - 1) / (lastMinute - 1) * (plot.right - plot.left);
  const y = cost => plot.bottom - cost / max * (plot.bottom - plot.top);

  ctx.font = '11px Segoe UI, sans-serif';
  ctx.strokeStyle = '#35445d';
  ctx.fillStyle = '#b7c5da';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let step = 0; step <= 4; step++) {
    const cost = max * step / 4;
    const position = y(cost);
    ctx.beginPath();
    ctx.moveTo(plot.left, position);
    ctx.lineTo(plot.right, position);
    ctx.stroke();
    ctx.fillText(money(cost, 4), plot.left - 8, position);
  }
  ctx.textAlign = 'center';
  for (let minute = 1; minute <= lastMinute; minute++) ctx.fillText(live ? String(minute) : `${minute}m`, x(minute), height - 9);

  const current = points.at(-1);
  const t = copy();
  const hint = isSampled() ? t.sampleChartHint : live ? t.liveChartHint : t.chartHint;
  const comparison = isSampled() ? t.sampleBaseline : live ? t.liveBaseline : t.without;
  canvas.setAttribute('aria-label', current ? `${hint}. ${live ? t.liveCostBasis : t.costBasis}. ${t.actual} ${recordedCost(current.cost)}. ${comparison} ${recordedCost(current.withoutBrake)}.` : hint);
  if (!current) return;

  const brake = frame.events.find(event => event.type === 'brake');
  if (brake) {
    ctx.fillStyle = '#d7fa8010';
    ctx.fillRect(x(brake.minute), plot.top, plot.right - x(brake.minute), plot.bottom - plot.top);
  }

  function line(key, color, dash = []) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(x(point.minute), y(point[key]));
      else ctx.lineTo(x(point.minute), y(point[key]));
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }
  line('withoutBrake', '#a1aec5', [5, 5]);
  line('cost', '#d7fa80');
  ctx.beginPath();
  ctx.arc(x(current.minute), y(current.cost), 4, 0, Math.PI * 2);
  ctx.fillStyle = '#d7fa80';
  ctx.fill();
}

function setLanguage(value) {
  language = value;
  document.documentElement.lang = language;
  el('language').value = language;
  for (const item of document.querySelectorAll('[data-i18n]')) item.textContent = copy()[item.dataset.i18n];
  for (const item of document.querySelectorAll('[data-i18n-label]')) item.setAttribute('aria-label', copy()[item.dataset.i18nLabel]);
  render();
}

function readRule() {
  if (!el('rule-form').reportValidity()) return null;
  return validateRule({ budget: el('budget').valueAsNumber, warnPercent: el('threshold').valueAsNumber, autoBrake: el('auto-brake').checked });
}

function pause() {
  clearInterval(timer);
  timer = null;
}

function seek(index) {
  frameIndex = Math.min(run.frames.length - 1, Math.max(0, index));
  frame = run.frames[frameIndex];
  if (frameIndex === run.frames.length - 1) pause();
  render();
}

function loadRun(nextRun) {
  pause();
  run = nextRun;
  seek(0);
}

el('budget').value = rule.budget.toFixed(2);
el('threshold').value = rule.warnPercent;
el('auto-brake').checked = rule.autoBrake;
el('language').addEventListener('change', event => {
  setLanguage(event.target.value);
  saveSetting(LANGUAGE_KEY, language);
});
el('rule-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const updated = readRule();
    if (!updated) return;
    rule = updated;
    saveSetting(RULE_KEY, rule);
    ruleMessage = 'savedRule';
  } catch {
    ruleMessage = 'invalidRule';
  }
  render();
});

el('run-demo').addEventListener('click', () => {
  if (timer !== null) pause();
  else {
    if (frameIndex === run.frames.length - 1) seek(0);
    timer = setInterval(() => seek(frameIndex + 1), STEP_MS);
  }
  render();
});
el('playhead').addEventListener('input', event => {
  pause();
  seek(event.target.valueAsNumber);
});
el('previous-frame').addEventListener('click', () => { pause(); seek(frameIndex - 1); });
el('next-frame').addEventListener('click', () => { pause(); seek(frameIndex + 1); });
el('load-recording').addEventListener('click', () => loadRun(recording));
el('live-toggle').addEventListener('click', () => loadRun(isLive() ? recording : scenarioRecordings[0] ?? liveRecording));
el('live-scenario').addEventListener('change', event =>
  loadRun(scenarioRecordings.find(data => data.scenario === event.target.value) ?? liveRecording));

el('test-rule').addEventListener('click', async () => {
  if (loadingRun) return;
  let settings;
  try { settings = readRule(); }
  catch { ruleMessage = 'invalidRule'; render(); return; }
  if (!settings) return;
  ruleMessage = '';
  rule = settings;
  saveSetting(RULE_KEY, rule);
  loadingRun = true;
  render();
  try {
    const plan = await testRule(settings);
    if (plan.frames?.length) loadRun(plan);
    else {
      fallbackReason = plan.replayReason;
      loadRun(recording);
    }
  } catch {
    fallbackReason = 'unavailable';
    loadRun(recording);
  } finally {
    loadingRun = false;
    render();
  }
});

const playback = await loadRecordings();
fallbackReason = playback.reason;
liveRecording = playback.live;
scenarioRecordings = playback.sampled ?? [];
if (staticReplay) {
  run = scenarioRecordings[0] ?? liveRecording;
  frame = run.frames[0];
}
new ResizeObserver(drawChart).observe(el('cost-chart'));
setLanguage(language);
