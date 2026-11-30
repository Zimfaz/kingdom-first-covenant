// One church-family list for the whole app (milestone 1 review, 26 Nov, marketing and product):
// set-up (Your church), Who you're open to, the waitlist form and the opening targets all use these six.
// Ids are stored; never reuse or renumber one. Labels say "church", never "tradition" (owner, 26 Nov).
export type FamilyId = 'catholic' | 'eastern_orthodox' | 'oriental_orthodox' | 'anglican' | 'protestant' | 'between';

export const FAMILIES: { id: FamilyId; label: string; churches: string[] }[] = [
  { id: 'catholic', label: 'Catholic (including Eastern Catholic)', churches: ['Catholic (Latin, Roman)', 'Eastern Catholic: Byzantine', 'Eastern Catholic: Maronite, Syro-Malabar, Chaldean and others'] },
  { id: 'eastern_orthodox', label: 'Eastern Orthodox', churches: ['Eastern Orthodox (Greek, Antiochian, Romanian and others)', 'Eastern Orthodox (Russian, Serbian, Georgian and others)'] },
  { id: 'oriental_orthodox', label: 'Oriental Orthodox (Coptic, Ethiopian, Eritrean, Armenian, Syriac)', churches: ['Coptic Orthodox', 'Ethiopian or Eritrean Orthodox Tewahedo', 'Armenian Apostolic', 'Syriac or Malankara Orthodox'] },
  { id: 'anglican', label: 'Anglican', churches: ['Church of England', 'Church in Wales', 'Scottish Episcopal Church', 'Church of Ireland'] },
  { id: 'protestant', label: 'Protestant and free churches', churches: ['Baptist', 'Methodist', 'Pentecostal', 'Presbyterian or Reformed', 'Independent or non-denominational', 'Charismatic', 'Salvation Army', 'Quaker', 'Another church'] },
  { id: 'between', label: 'Between churches', churches: ['I’m between churches'] }
];

/** The family a chosen church belongs to (null before a church is chosen). */
export function familyOf(church: string | null): FamilyId | null {
  if (!church) return null;
  const f = FAMILIES.find((x) => x.churches.includes(church));
  return f ? f.id : null;
}
