// Token counts are offline accounting fixtures, independent of the prompt lengths.
export const QUALITY_TASKS = [
  {
    name: 'Reconcile invoice adjustments',
    prompt: 'An invoice has a $42.00 base and two $7.50 add-ons. Apply a 10% discount to the base only, add 5% tax on the discounted subtotal, then subtract a $3.00 credit. Round to cents at the end. Return the amount with two decimals.',
    expected: '52.44', input: 45, output: 4,
  },
  {
    name: 'Convert a cross-day deadline',
    prompt: 'A deadline is 2027-03-11 23:40 at UTC−08:00. Convert to UTC+08:00 and return YYYY-MM-DD HH:mm.',
    expected: '2027-03-12 15:40', input: 49, output: 4,
  },
  {
    name: 'Apply authorization exceptions',
    prompt: 'Cancel if consent is REVOKED, including for supervisors. Otherwise hold if the account is FROZEN. Otherwise approve up to 100, or above 100 for a supervisor. Process A (revoked, frozen, supervisor, 200), B (active, frozen, supervisor, 50), C (active, open, standard, 100). Return actions separated by |.',
    expected: 'cancel | hold | approve', input: 44, output: 5,
  },
  {
    name: 'Schedule dependent jobs',
    prompt: 'A takes 3 min. After A, B (4 min) and C (2 min) can start in parallel. D takes 5 min and waits for both. E takes 1 min after C and is independent of D. At what minute have all jobs finished, starting at 0 with unlimited workers? Return an integer.',
    expected: '12', input: 55, output: 4,
  },
  {
    name: 'Reconcile retried transactions',
    prompt: 'Per ID retain the latest revision, and sum only settled amounts. A r1 settled 19; B r1 settled 30; A r2 void 19; C r1 settled 8; B r2 settled 25; C r1 settled 8 again. Return the integer total.',
    expected: '33', input: 52, output: 5,
  },
  {
    name: 'Apply a tiered quota',
    prompt: 'A batch adds 540 units after 880 units have already accrued. The first 1,000 cumulative units cost 2 cents each and the rest cost 1 cent each. How many cents does this batch add? Return an integer.',
    expected: '660', input: 50, output: 5,
  },
  {
    name: 'Count events at window boundaries',
    prompt: 'Count distinct IDs with a SUCCESS event in [10:00, 10:05). Events are A 09:59 SUCCESS, B 10:00 SUCCESS, B 10:02 SUCCESS, C 10:03 FAIL, D 10:04 SUCCESS, E 10:05 SUCCESS. Return an integer.',
    expected: '2', input: 63, output: 4,
  },
  {
    name: 'Select compatible releases',
    prompt: 'Select the highest stable 2.x version and the highest stable 3.x version under 3.2. Candidates: 2.9.8, 2.10.0, 2.11.0-rc.1, 3.0.9, 3.1.12, 3.1.3, 3.2.0. Return the two versions separated by |.',
    expected: '2.10.0 | 3.1.12', input: 51, output: 5,
  },
  {
    name: 'Rebalance inventory',
    prompt: 'SKU A starts with 26 and adds 12, then ships 6 and reserves 17. B starts with 18, adds 5, ships 9 and reserves 2. Available is stock minus shipped and reserved. Pick the SKU with more available and return SKU | available.',
    expected: 'A | 15', input: 45, output: 4,
  },
  {
    name: 'Allocate shipments across priority queues',
    prompt: 'Allocate 18 units in priority order to A (requested 9, allocation cap 7), B (requested 5, cap 8), and C (requested 10, cap 9). Return allocated quantities for A, B and C separated by |.',
    expected: '7 | 5 | 6', input: 50, output: 5,
  },
];

export const FIXTURE_ANSWERS = Object.freeze({
  premium: Object.freeze(['52.44', '2027-03-12 15:40', 'cancel|hold|approve', '12', '33', '660', '2', '2.10.0|3.1.12', 'a|15', '7|5|6']),
  economy: Object.freeze(['52.44', '2027-03-12 15:40', 'cancel|hold|approve', '12', '33', '660', '2', '2.9.8|3.1.12', 'A | 15', '7 | 5 | 6']),
});

const normalize = answer => String(answer ?? '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/\s*\|\s*/g, '|');

export function evaluateQuality(answers, thresholds) {
  const tasks = QUALITY_TASKS.map(({ name, prompt, expected }, index) => {
    const premiumAnswer = String(answers.premium?.[index] ?? '');
    const economyAnswer = String(answers.economy?.[index] ?? '');
    return {
      name, prompt, expected, premiumAnswer, economyAnswer,
      premium: normalize(premiumAnswer) === normalize(expected),
      economy: normalize(economyAnswer) === normalize(expected),
    };
  });
  const score = model => 100 * tasks.filter(task => task[model]).length / tasks.length;
  const premium = score('premium');
  const economy = score('economy');
  const gap = Math.abs(premium - economy);
  return { tasks, premium, economy, gap, passed: economy >= thresholds.minimum && gap <= thresholds.maximumDrop };
}
