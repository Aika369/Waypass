// Turns engine results into sentences. No facts are added here: every word comes from
// the requirement, the profile value, or a fixed template. English, Russian, Kazakh.

const D = {
  en: {
    label: { citizenship: 'Citizenship', residence: 'Country of residence', stage: 'Current stage', grade: 'School grade',
      degree_completed: 'Completed degree', years_since_graduation: 'Years since graduation', age: 'Age', gpa: 'GPA',
      language_en: 'English test', test: 'Test', work_months: 'Work experience, months', gender: 'Gender', country_rules: 'Rules for your country' },
    op: { in: 'allowed: {v}', not_in: 'must not be: {v}', '>=': 'minimum {v}', '<=': 'at most {v}', '==': 'required: {v}', between: 'from {a} to {b}' },
    unknown: 'unknown', unconfirmed: 'not confirmed',
    stageName: { school: 'school student', ug: 'undergraduate', ms: "master's student", phd: 'PhD student', postdoc: 'postdoc', pro: 'professional' },
    degree: ['none', 'secondary school', "bachelor's", "master's", 'doctorate'],
    gender: { female: 'female', male: 'male' },
    special: {
      deadline_passed: 'Applications closed: the deadline passed on {d}',
      gpa_scale_mismatch: 'GPA: yours is {a}. The programme gives its minimum as {v} and no conversion for your scale',
      country_rules_missing: 'This programme sets rules per country, and the rules for yours are not in our database',
      sensitive_not_provided: '{l}: the programme has a requirement here ({r}). You have not shared this, and you do not have to',
      test_expired: '{l}: {a} meets the minimum, but the certificate expires before the deadline',
      not_in_school: '{l}: for school students only ({r})',
      age_date_unspecified: 'Age: the programme does not say on which date age is counted, and the answer depends on it ({r})',
    },
    ask: {
      field_missing: 'Add “{l}” to your profile.',
      field_unconfirmed: 'Attach a document that confirms “{l}”.',
      gpa_scale_mismatch: 'Check the programme’s page for how it converts grades.',
      country_rules_missing: 'Ask the programme’s national partner in your country.',
      test_expired: 'Plan a retake before the deadline.',
      age_date_unspecified: 'Ask the organiser which date they use.',
      sensitive_not_provided: 'Check the programme’s page to see whether this applies to you.',
    },
  },
  ru: {
    label: { citizenship: 'Гражданство', residence: 'Страна проживания', stage: 'Текущий этап', grade: 'Класс школы',
      degree_completed: 'Полученная степень', years_since_graduation: 'Лет с выпуска', age: 'Возраст', gpa: 'GPA',
      language_en: 'Тест по английскому', test: 'Тест', work_months: 'Опыт работы, мес.', gender: 'Пол', country_rules: 'Правила для вашей страны' },
    op: { in: 'допустимо: {v}', not_in: 'не должно быть: {v}', '>=': 'минимум {v}', '<=': 'не более {v}', '==': 'требуется: {v}', between: 'от {a} до {b}' },
    unknown: 'неизвестно', unconfirmed: 'не подтверждено',
    stageName: { school: 'школьник', ug: 'студент бакалавриата', ms: 'магистрант', phd: 'докторант (PhD)', postdoc: 'постдок', pro: 'специалист' },
    degree: ['нет', 'среднее образование', 'бакалавр', 'магистр', 'доктор (PhD)'],
    gender: { female: 'женский', male: 'мужской' },
    special: {
      deadline_passed: 'Приём закрыт: дедлайн прошёл {d}',
      gpa_scale_mismatch: 'GPA: у вас {a}. Программа указывает минимум {v} и не даёт пересчёта для вашей шкалы',
      country_rules_missing: 'Программа задаёт правила по странам, и правил для вашей страны нет в нашей базе',
      sensitive_not_provided: '{l}: у программы есть требование ({r}). Вы не указали эти сведения и не обязаны их указывать',
      test_expired: '{l}: {a} выше минимума, но сертификат истекает до дедлайна',
      not_in_school: '{l}: только для школьников ({r})',
      age_date_unspecified: 'Возраст: программа не указывает, на какую дату он считается, а ответ от этого зависит ({r})',
    },
    ask: {
      field_missing: 'Укажите «{l}» в профиле.',
      field_unconfirmed: 'Прикрепите документ, подтверждающий «{l}».',
      gpa_scale_mismatch: 'Посмотрите на странице программы, как она пересчитывает оценки.',
      country_rules_missing: 'Уточните у национального партнёра программы в вашей стране.',
      test_expired: 'Запланируйте пересдачу до дедлайна.',
      age_date_unspecified: 'Спросите организатора, какую дату он использует.',
      sensitive_not_provided: 'Посмотрите на странице программы, относится ли это к вам.',
    },
  },
  kk: {
    label: { citizenship: 'Азаматтық', residence: 'Тұратын елі', stage: 'Қазіргі кезең', grade: 'Мектеп сыныбы',
      degree_completed: 'Алған дәрежесі', years_since_graduation: 'Бітіргеннен бергі жыл', age: 'Жасы', gpa: 'GPA',
      language_en: 'Ағылшын тілі тесті', test: 'Тест', work_months: 'Жұмыс тәжірибесі, ай', gender: 'Жынысы', country_rules: 'Еліңізге арналған ережелер' },
    op: { in: 'рұқсат етілген: {v}', not_in: 'болмауы керек: {v}', '>=': 'кемінде {v}', '<=': '{v} аспауы керек', '==': 'қажет: {v}', between: '{a} мен {b} аралығында' },
    unknown: 'белгісіз', unconfirmed: 'расталмаған',
    stageName: { school: 'мектеп оқушысы', ug: 'бакалавриат студенті', ms: 'магистрант', phd: 'докторант (PhD)', postdoc: 'постдок', pro: 'маман' },
    degree: ['жоқ', 'орта білім', 'бакалавр', 'магистр', 'доктор (PhD)'],
    gender: { female: 'әйел', male: 'ер' },
    special: {
      deadline_passed: 'Қабылдау жабылды: дедлайн {d} күні өтті',
      gpa_scale_mismatch: 'GPA: сізде {a}. Бағдарлама минимумды {v} деп көрсетеді және сіздің шкалаңызға қайта есептеу бермейді',
      country_rules_missing: 'Бағдарлама ережелерді елдер бойынша белгілейді, ал сіздің еліңіздің ережелері біздің базада жоқ',
      sensitive_not_provided: '{l}: бағдарламаның талабы бар ({r}). Сіз бұл мәліметті көрсетпедіңіз және көрсетуге міндетті емессіз',
      test_expired: '{l}: {a} минимумнан жоғары, бірақ сертификат мерзімі дедлайнға дейін аяқталады',
      not_in_school: '{l}: тек мектеп оқушыларына ({r})',
      age_date_unspecified: 'Жасы: бағдарлама жастың қай күнге есептелетінін көрсетпеген, ал жауап соған байланысты ({r})',
    },
    ask: {
      field_missing: 'Профильде «{l}» өрісін толтырыңыз.',
      field_unconfirmed: '«{l}» мәліметін растайтын құжат тіркеңіз.',
      gpa_scale_mismatch: 'Бағдарлама бағаларды қалай қайта есептейтінін оның бетінен қараңыз.',
      country_rules_missing: 'Бағдарламаның еліңіздегі ұлттық серіктесінен нақтылаңыз.',
      test_expired: 'Дедлайнға дейін қайта тапсыруды жоспарлаңыз.',
      age_date_unspecified: 'Ұйымдастырушыдан қай күнді қолданатынын сұраңыз.',
      sensitive_not_provided: 'Бұл сізге қатысты ма, бағдарлама бетінен қараңыз.',
    },
  },
};

const LOCALE = { en: 'en-GB', ru: 'ru-RU', kk: 'kk-KZ' };
const regionNames = {};
// Some browsers ship without Kazakh region names; these cover the countries in use so far.
const KK = { KZ: 'Қазақстан', KG: 'Қырғызстан', UZ: 'Өзбекстан', TJ: 'Тәжікстан', TM: 'Түрікменстан', RU: 'Ресей', TR: 'Түркия',
  DE: 'Германия', GB: 'Ұлыбритания', US: 'АҚШ', KR: 'Оңтүстік Корея', NL: 'Нидерланд', LV: 'Латвия', HU: 'Венгрия', CH: 'Швейцария',
  IN: 'Үндістан', NG: 'Нигерия', GE: 'Грузия', CN: 'Қытай', JP: 'Жапония', FR: 'Франция', IT: 'Италия', CA: 'Канада' };
export function countryName(code, lang = 'en') {
  try {
    if (lang === 'kk' && KK[code]) return KK[code];
    regionNames[lang] ??= new Intl.DisplayNames([lang], { type: 'region' });
    return regionNames[lang].of(code) || code;
  } catch { return (lang === 'kk' && KK[code]) || code; }
}
// Dates are shown as the organiser wrote them (their calendar day), not shifted to the reader's time zone.
export function formatDate(iso, lang = 'en') {
  return new Date(`${String(iso).slice(0, 10)}T00:00:00Z`)
    .toLocaleDateString(LOCALE[lang] || 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const fill = (s, vars) => s.replace(/\{(\w)\}/g, (_, k) => vars[k] ?? '');

function value(criterion, v, lang, req) {
  const d = D[lang];
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(x => value(criterion, x, lang, req)).join(', ');
  switch (criterion) {
    case 'citizenship': case 'residence': case 'country_rules': return countryName(v, lang);
    case 'stage': return d.stageName[v] ?? v;
    case 'degree_completed': return d.degree[v] ?? String(v);
    case 'gender': return d.gender[v] ?? v;
    case 'gpa': return typeof v === 'object' ? `${v.value} / ${v.scale}` : `${v} / ${req?.scale}`;
    case 'language_en':
      if (typeof v === 'object' && 'test' in v) return `${v.test.toUpperCase()} ${v.value}`;
      if (typeof v === 'object') return Object.entries(v).map(([k, n]) => `${k.toUpperCase()} ${n}`).join(' / ');
      return String(v);
    default: return String(v);
  }
}

function label(r, lang) {
  if (r.criterion === 'test') return (r.requirement?.test || 'test').toUpperCase();
  return D[lang].label[r.criterion] ?? r.criterion;
}

function rule(r, lang) {
  const d = D[lang], req = r.requirement;
  if (!req) return '';
  // Show the GPA minimum on the person's own scale when the programme publishes one for it.
  if (r.criterion === 'gpa' && r.actual?.scale && r.actual.scale !== req.scale && req.scales?.[String(r.actual.scale)] != null) {
    return fill(d.op['>='], { v: `${req.scales[String(r.actual.scale)]} / ${r.actual.scale}` });
  }
  if (r.op === 'between') return fill(d.op.between, { a: value(r.criterion, r.expected[0], lang, req), b: value(r.criterion, r.expected[1], lang, req) });
  return fill(d.op[r.op] ?? '{v}', { v: value(r.criterion, r.expected, lang, req) });
}

/** One sentence for one requirement result. */
export function line(r, lang = 'en') {
  const d = D[lang] ? lang : 'en', dict = D[d];
  const l = label(r, d), ru = rule(r, d), a = value(r.criterion, r.actual, d, r.requirement);
  if (r.reason_code === 'deadline_passed') return fill(dict.special.deadline_passed, { d: formatDate(r.expected, d) });
  if (dict.special[r.reason_code]) return fill(dict.special[r.reason_code], { l, r: ru, a, v: value(r.criterion, r.expected, d, r.requirement) });
  if (r.reason_code === 'field_missing') return `${l}: ${dict.unknown} (${ru})`;
  if (r.reason_code === 'field_unconfirmed') return `${l}: ${a}, ${dict.unconfirmed} (${ru})`;
  return `${l}: ${a} — ${ru}`;
}

/** What the person can do about an unknown result, or null. */
export function ask(r, lang = 'en') {
  const d = D[lang] ? lang : 'en';
  const tpl = r.status === 'unknown' ? D[d].ask[r.reason_code] : null;
  return tpl ? fill(tpl, { l: label(r, d) }) : null;
}

export const stageName = (stage, lang = 'en') => (D[lang] || D.en).stageName[stage] ?? stage;
