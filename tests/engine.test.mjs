import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluate, evaluateAll, ageOn, ENGINE_VERSION } from '../js/engine.js';
import { line, ask } from '../js/explain.js';

const { opportunities } = JSON.parse(readFileSync(new URL('../data/opportunities.json', import.meta.url)));
const byId = id => opportunities.find(o => o.id === id);
const today = new Date('2026-11-17T12:00:00+05:00');
const run = (id, profile) => evaluate(byId(id), profile, { today });
const of = (result, criterion) => result.results.find(r => r.criterion === criterion);

const graduate = {
  citizenship: ['KZ'], residence: 'KZ', stage: 'ms', degree_completed: 2, graduation_year: 2023, age: 24,
  gpa: { value: 3.4, scale: 4, status: 'confirmed' },
  tests: { ielts: { value: 7, status: 'confirmed' } },
  work_months: { value: 30, status: 'confirmed' },
};
const student = {
  citizenship: ['KZ'], residence: 'KZ', stage: 'school', grade: 12, birth_date: '2009-03-12', degree_completed: 0,
  gpa: { value: 4.82, scale: 5, status: 'confirmed' },
  tests: { ielts: { value: 7.5, status: 'confirmed', valid_until: '2028-06-14' }, sat: { value: 1450, status: 'self' } },
};

test('every requirement met gives "yes"', () => {
  const r = run('steppe-masters', graduate);
  assert.equal(r.bucket, 'yes');
  assert.ok(r.results.every(x => x.status === 'pass'));
  assert.equal(r.engine_version, ENGINE_VERSION);
});

test('one failed requirement gives "no"', () => {
  const r = run('steppe-masters', { ...graduate, citizenship: ['RU'] });
  assert.equal(r.bucket, 'no');
  assert.equal(of(r, 'citizenship').status, 'fail');
});

test('a missing fact is unknown and never "yes"', () => {
  const r = run('steppe-masters', { ...graduate, work_months: null });
  assert.equal(r.bucket, 'maybe');
  assert.equal(of(r, 'work_months').reason_code, 'field_missing');
});

test('an unconfirmed documentary fact is unknown, with an ask', () => {
  const r = run('steppe-masters', { ...graduate, work_months: { value: 30, status: 'self' } });
  assert.equal(r.bucket, 'maybe');
  const w = of(r, 'work_months');
  assert.equal(w.reason_code, 'field_unconfirmed');
  assert.match(ask(w, 'en'), /document/);
});

test('an unconfirmed fact that fails anyway is a fail', () => {
  const r = run('steppe-masters', { ...graduate, work_months: { value: 6, status: 'self' } });
  assert.equal(of(r, 'work_months').status, 'fail');
});

test('a hidden fact is treated as missing', () => {
  const r = run('steppe-masters', { ...graduate, work_months: { value: 30, status: 'hidden' } });
  assert.equal(of(r, 'work_months').reason_code, 'field_missing');
});

test('a fail outranks an unknown', () => {
  const r = run('steppe-masters', { ...graduate, citizenship: ['RU'], work_months: null });
  assert.equal(r.bucket, 'no');
});

test('a passed deadline closes the programme whatever the profile says', () => {
  const r = run('baltic-talent', graduate);
  assert.equal(r.bucket, 'no');
  assert.equal(r.results[0].reason_code, 'deadline_passed');
  assert.ok(r.days_left < 0);
});

test('not_in on residence', () => {
  assert.equal(of(run('anatolia-graduate', { ...graduate, residence: 'TR' }), 'residence').status, 'fail');
  assert.equal(of(run('anatolia-graduate', graduate), 'residence').status, 'pass');
});

test('any one of several citizenships can qualify', () => {
  assert.equal(of(run('steppe-masters', { ...graduate, citizenship: ['RU', 'KG'] }), 'citizenship').status, 'pass');
});

test('age is counted on the date the programme names', () => {
  assert.equal(ageOn('2009-03-12', new Date('2027-03-11')), 17);
  assert.equal(ageOn('2009-03-12', new Date('2027-03-12')), 18);
  // 17 at the deadline, 18 when the school starts: the programme counts at the start.
  const r = run('tien-shan-research-school', { ...student, grade: 11 });
  assert.equal(of(r, 'age').status, 'fail');
  assert.equal(of(r, 'age').actual, 18);
});

test('age is unknown when the programme names no date and the dates disagree', () => {
  const opp = structuredClone(byId('tien-shan-research-school'));
  delete opp.requirements.find(x => x.criterion === 'age').at;
  const r = evaluate(opp, { ...student, grade: 11 }, { today });
  assert.equal(of(r, 'age').reason_code, 'age_date_unspecified');
  assert.equal(r.bucket, 'maybe');
});

test('GPA is compared only on a scale the programme publishes', () => {
  // 4.82 / 5 against a published 5-point minimum of 4.5
  assert.equal(of(run('precollege-engineering-scholarship', student), 'gpa').status, 'pass');
  // 4.82 / 5 against a programme that gives only a 4-point minimum
  const r = run('undergrad-research-internship', { ...student, stage: 'ug' });
  assert.equal(of(r, 'gpa').reason_code, 'gpa_scale_mismatch');
  assert.equal(of(r, 'gpa').status, 'unknown');
});

test('a self-reported test score that meets the minimum still needs a document', () => {
  const r = run('precollege-engineering-scholarship', student);
  assert.equal(of(r, 'test').reason_code, 'field_unconfirmed');
  assert.equal(r.bucket, 'maybe');
});

test('a language certificate that expires before the deadline is unknown', () => {
  const p = { ...student, tests: { ielts: { value: 7.5, status: 'confirmed', valid_until: '2026-12-01' } } };
  assert.equal(of(run('young-leaders-forum', p), 'language_en').reason_code, 'test_expired');
});

test('one accepted language test is enough', () => {
  const p = { ...graduate, tests: { ielts: { value: 5.5, status: 'confirmed' }, toefl: { value: 95, status: 'confirmed' } } };
  const r = of(run('steppe-masters', p), 'language_en');
  assert.equal(r.status, 'pass');
  assert.equal(r.actual.test, 'toefl');
});

test('a sensitive criterion is unknown without consent and a volunteered fact', () => {
  const camp = p => of(run('girls-engineering-camp', p), 'gender');
  assert.equal(camp(student).reason_code, 'sensitive_not_provided');
  assert.equal(camp({ ...student, sensitive: { gender: 'female' } }).reason_code, 'sensitive_not_provided');
  assert.equal(camp({ ...student, sensitive: { gender: 'female' }, consents: { sensitive_data: true } }).status, 'pass');
  assert.equal(camp({ ...student, sensitive: { gender: 'male' }, consents: { sensitive_data: true } }).status, 'fail');
});

test('per-country rules: a covered country gets its route, an uncovered one is unknown', () => {
  const phd = { ...graduate, stage: 'phd', degree_completed: 3 };
  const kz = run('doctoral-fellowship', phd);
  assert.equal(kz.route, 'national_nomination');
  assert.equal(kz.bucket, 'yes');
  const kg = run('doctoral-fellowship', { ...phd, citizenship: ['KG'] });
  assert.equal(of(kg, 'country_rules').reason_code, 'country_rules_missing');
  assert.equal(kg.bucket, 'maybe');
});

test('applies_if skips a requirement that is for other countries', () => {
  const opp = structuredClone(byId('steppe-masters'));
  opp.requirements.find(x => x.criterion === 'work_months').applies_if = { citizenship: ['UZ'] };
  const r = evaluate(opp, { ...graduate, work_months: null }, { today });
  assert.equal(of(r, 'work_months'), undefined);
  assert.equal(r.bucket, 'yes');
});

test('a school-only programme fails for someone past school', () => {
  const r = run('youth-science-fair', graduate);
  assert.equal(of(r, 'grade').reason_code, 'not_in_school');
  assert.equal(r.bucket, 'no');
});

test('records checked more than 30 days ago are flagged stale', () => {
  assert.equal(run('delta-research-masters', graduate).stale, true);
  assert.equal(run('steppe-masters', graduate).stale, false);
});

test('the same input always gives the same output', () => {
  assert.deepEqual(run('silk-road-fellows', graduate), run('silk-road-fellows', graduate));
});

test('evaluateAll sorts by deadline and puts closed programmes last', () => {
  const all = evaluateAll(opportunities, graduate, { today });
  assert.equal(all.at(-1).opp.id, 'baltic-talent');
  assert.equal(all[0].opp.id, 'silk-road-fellows');
});

test('every example record evaluates and explains in three languages', () => {
  for (const profile of [graduate, student, {}]) {
    for (const { result } of evaluateAll(opportunities, profile, { today })) {
      for (const r of result.results) {
        for (const lang of ['en', 'ru', 'kk']) {
          const text = line(r, lang);
          assert.ok(text && !text.includes('undefined') && !/\{\w\}/.test(text), `${result.opportunity_id} ${r.criterion} ${lang}: ${text}`);
        }
      }
    }
  }
});

test('every example record has the fields a published record needs', () => {
  for (const o of opportunities) {
    assert.ok(o.id && o.title && o.organizer && o.deadline && o.apply_url, o.id);
    assert.ok(o.source?.url && o.source?.verified_at, `${o.id}: source and check date`);
    assert.ok(['en', 'ru', 'kk'].every(l => o.funding.summary[l] && o.applicant_costs[l]), `${o.id}: three languages`);
    assert.equal(o.fictional, true, `${o.id}: example data must be marked fictional`);
  }
});
