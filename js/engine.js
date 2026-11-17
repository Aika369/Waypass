// Waypass eligibility engine.
// Pure functions, no DOM, no network. The same file runs in the browser and in Node tests.
//
// Principles (see docs/ARCHITECTURE.md):
//   1. Rules decide, not a language model. Same profile + same record = same answer.
//   2. A missing, hidden or unconfirmed fact is "unknown". Unknown never becomes "yes".
//   3. Any fail -> "no". Otherwise any unknown -> "maybe". Otherwise "yes".
//   4. Sensitive criteria are checked only with consent and a fact the person entered.

export const ENGINE_VERSION = '0.2.0';

const DAY = 864e5;
const STALE_AFTER_DAYS = 30;

const res = (status, reason_code, actual) => ({ status, reason_code, actual });

function compare(op, actual, value) {
  switch (op) {
    case 'in': return value.includes(actual);
    case 'not_in': return !value.includes(actual);
    case '>=': return actual >= value;
    case '<=': return actual <= value;
    case '==': return actual === value;
    case 'between': return actual >= value[0] && actual <= value[1];
    default: throw new Error(`Unknown operator: ${op}`);
  }
}

const blank = v => v == null || v === '' || (Array.isArray(v) && v.length === 0);

/** Age in whole years on a given date. */
export function ageOn(birthISO, date) {
  const b = new Date(`${birthISO}T00:00:00Z`);
  let a = date.getUTCFullYear() - b.getUTCFullYear();
  const m = date.getUTCMonth() - b.getUTCMonth();
  if (m < 0 || (m === 0 && date.getUTCDate() < b.getUTCDate())) a--;
  return a;
}

// A documentary fact looks like { value, status }, status: 'confirmed' | 'self' | 'hidden'.
function documentary(f) {
  if (f == null || f.status === 'hidden' || blank(f.value)) return { state: 'missing' };
  return { state: f.status === 'self' ? 'unconfirmed' : 'ok', value: f.value, fact: f };
}

function scalar(req, value) {
  if (blank(value)) return res('unknown', 'field_missing');
  return compare(req.op, value, req.value) ? res('pass', 'met', value) : res('fail', 'not_met', value);
}

function testResult(req, t, minimum, deadline) {
  const d = documentary(t);
  if (d.state === 'missing') return null;
  if (!(d.value >= minimum)) return res('fail', 'not_met', d.value);
  if (d.state === 'unconfirmed') return res('unknown', 'field_unconfirmed', d.value);
  if (t.valid_until && new Date(t.valid_until) < deadline) return res('unknown', 'test_expired', d.value);
  return res('pass', 'met', d.value);
}

const CRITERIA = {
  citizenship(req, p) {
    const list = p.citizenship;
    if (blank(list)) return res('unknown', 'field_missing');
    const hit = list.some(c => req.value.includes(c));
    const ok = req.op === 'not_in' ? !hit : hit;
    return res(ok ? 'pass' : 'fail', ok ? 'met' : 'not_met', list);
  },
  residence: (req, p) => scalar(req, p.residence),
  stage: (req, p) => scalar(req, p.stage),
  degree_completed: (req, p) => scalar(req, p.degree_completed),

  grade(req, p) {
    if (blank(p.grade) && p.stage && p.stage !== 'school') return res('fail', 'not_in_school');
    return scalar(req, p.grade);
  },

  years_since_graduation(req, p, opp) {
    if (blank(p.graduation_year)) return res('unknown', 'field_missing');
    const years = new Date(opp.deadline).getUTCFullYear() - p.graduation_year;
    return compare(req.op, years, req.value) ? res('pass', 'met', years) : res('fail', 'not_met', years);
  },

  // Age is counted on the date the programme names. If it names none, the engine tries the
  // deadline and the start date; if those disagree the answer is unknown, not a guess.
  age(req, p, opp) {
    if (blank(p.birth_date)) {
      if (blank(p.age)) return res('unknown', 'field_missing');
      return scalar(req, p.age);
    }
    const dates = req.at
      ? [req.at === 'deadline' ? opp.deadline : req.at === 'start' ? opp.start_date : req.at]
      : [opp.deadline, opp.start_date];
    const ages = dates.filter(Boolean).map(d => ageOn(p.birth_date, new Date(d)));
    const verdicts = new Set(ages.map(a => compare(req.op, a, req.value)));
    if (verdicts.size > 1) return res('unknown', 'age_date_unspecified', ages[0]);
    return verdicts.has(true) ? res('pass', 'met', ages[ages.length - 1]) : res('fail', 'not_met', ages[ages.length - 1]);
  },

  // Grades stay on their own scale. They are compared only when the programme publishes a
  // minimum for that scale (req.scale, or req.scales for other scales).
  gpa(req, p) {
    const d = documentary(p.gpa);
    if (d.state === 'missing') return res('unknown', 'field_missing');
    const scale = d.fact.scale;
    const minimum = scale === req.scale ? req.value : req.scales?.[String(scale)];
    const actual = { value: d.value, scale };
    if (minimum == null) return res('unknown', 'gpa_scale_mismatch', actual);
    if (!(d.value >= minimum)) return res('fail', 'not_met', actual);
    if (d.state === 'unconfirmed') return res('unknown', 'field_unconfirmed', actual);
    return res('pass', 'met', actual);
  },

  // req.value lists accepted tests and minimums, e.g. { ielts: 6.5, toefl: 90 }. One is enough.
  language_en(req, p, opp) {
    const found = Object.entries(req.value)
      .map(([name, min]) => [name, testResult(req, p.tests?.[name], min, new Date(opp.deadline))])
      .filter(([, r]) => r);
    if (!found.length) return res('unknown', 'field_missing');
    for (const want of ['pass', 'unknown', 'fail']) {
      const hit = found.find(([, r]) => r.status === want);
      if (hit) return { ...hit[1], actual: { test: hit[0], value: hit[1].actual } };
    }
  },

  test(req, p, opp) {
    const r = testResult(req, p.tests?.[req.test], req.value, new Date(opp.deadline));
    return r || res('unknown', 'field_missing');
  },

  work_months(req, p) {
    const d = documentary(p.work_months);
    if (d.state === 'missing') return res('unknown', 'field_missing');
    if (!compare(req.op, d.value, req.value)) return res('fail', 'not_met', d.value);
    if (d.state === 'unconfirmed') return res('unknown', 'field_unconfirmed', d.value);
    return res('pass', 'met', d.value);
  },
};

function sensitive(req, p) {
  const value = p.sensitive?.[req.criterion];
  if (!p.consents?.sensitive_data || blank(value)) return res('unknown', 'sensitive_not_provided');
  return scalar(req, value);
}

function applies(req, p) {
  const cond = req.applies_if;
  if (!cond) return true;
  if (cond.citizenship) return (p.citizenship || []).some(c => cond.citizenship.includes(c));
  return true;
}

/**
 * Evaluate one opportunity against one profile.
 * @returns {{opportunity_id, bucket:'yes'|'maybe'|'no', days_left, stale, route, results, engine_version, evaluated_at}}
 */
export function evaluate(opp, profile, { today = new Date() } = {}) {
  const deadline = new Date(opp.deadline);
  const verified = opp.source?.verified_at ? new Date(opp.source.verified_at) : null;
  const out = {
    opportunity_id: opp.id,
    days_left: Math.ceil((deadline - today) / DAY),
    stale: !verified || (today - verified) / DAY > STALE_AFTER_DAYS,
    route: null,
    engine_version: ENGINE_VERSION,
    evaluated_at: today.toISOString(),
  };
  const meta = { source_url: opp.source?.url ?? null, verified_at: opp.source?.verified_at ?? null };

  if (opp.status === 'closed' || deadline < today) {
    return { ...out, bucket: 'no', results: [{ criterion: 'deadline', status: 'fail', reason_code: 'deadline_passed', expected: opp.deadline, ...meta }] };
  }

  const results = [];
  for (const req of opp.requirements || []) {
    if (!applies(req, profile)) continue;
    const fn = req.is_sensitive ? sensitive : CRITERIA[req.criterion];
    if (!fn) throw new Error(`Unknown criterion: ${req.criterion}`);
    results.push({
      requirement_id: req.id ?? null,
      criterion: req.criterion,
      op: req.op,
      expected: req.value,
      requirement: req,
      ...fn(req, profile, opp),
      ...meta,
    });
  }

  // Some programmes set rules and routes per sending country. If the person's country is
  // not covered by the record, say so instead of assuming the general rules apply.
  const cr = opp.country_rules;
  if (cr && !blank(profile.citizenship)) {
    const mine = profile.citizenship.find(c => cr.covered.includes(c));
    if (mine) out.route = cr.routes?.[mine] ?? null;
    else results.push({ criterion: 'country_rules', status: 'unknown', reason_code: 'country_rules_missing', actual: profile.citizenship, ...meta });
  }

  const bucket = results.some(r => r.status === 'fail') ? 'no'
    : results.some(r => r.status === 'unknown') ? 'maybe' : 'yes';
  return { ...out, bucket, results };
}

/** Evaluate many opportunities; soonest deadline first, closed ones last. */
export function evaluateAll(opps, profile, options) {
  return opps
    .map(opp => ({ opp, result: evaluate(opp, profile, options) }))
    .sort((a, b) => (a.result.days_left < 0) - (b.result.days_left < 0) || a.result.days_left - b.result.days_left);
}
