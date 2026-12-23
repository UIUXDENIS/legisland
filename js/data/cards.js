/* Roluri, cartele de acțiuni, tabla de punctaj – denumiri și texte din cartelele originale. */
window.LL = window.LL || {};

LL.WIN = 35; // „Jocul se încheie când unul dintre jucători ajunge la 35 de puncte.”

LL.ROLES = {
  parinte:    { n: 'Părinte / Îngrijitorul copilului', s: 'Părinte', c: '#c0503c', d: 'Sprijină, îndrumă și creează condiții pentru creșterea, educația și dezvoltarea copiilor și tinerilor.', p: 'Pe parcursul unei ture poate pune orice carte de acțiune în blocul de prevenire, chiar dacă acesta nu corespunde acțiunii solicitate.', wild: 4 },
  specialist: { n: 'Specialist / Specialistă în protecția drepturilor copilului', s: 'Specialist', c: '#7d9a1f', d: 'Colaborează cu primarul/primara pentru a asigura respectarea drepturilor tuturor copiilor și protecția celor aflați în situații de risc.', p: 'Dacă acumulează mai mult de 5 puncte în timpul unei runde, Antilex va pierde un punct în timpul rundei respective.' },
  primar:     { n: 'Primar / Primară', s: 'Primar', c: '#4a5296', d: 'Responsabil/ă de asigurarea siguranței și protecției tuturor copiilor și tinerilor din comunitate.', p: 'Când va depăși 20 de puncte pe tabla de punctaj, va primi adițional, la fiecare rundă, un punct.' },
  medic:      { n: 'Medic / Medică', s: 'Medic', c: '#4a9c82', d: 'Oferă îngrijire medicală, având grijă de sănătatea fizică și mentală a copiilor și tinerilor.', p: 'La plasarea cartelei de acțiuni „Dreptul la un mediu sigur și sănătos” de către oricine dintre participanți va primi un punct, iar dacă cartela este plasată de el/ea însuși va primi 2 puncte.', card: 'ds' },
  profesor:   { n: 'Profesor / Profesoară', s: 'Profesor', c: '#84404a', d: 'Ghidează elevii în procesul de învățare, asigurându-le dreptul la educație și stare de bine.', p: 'La plasarea cartelei de acțiuni „Programe școlare de prevenire” de către oricine dintre participanți va primi un punct, iar dacă cartela este plasată de el/ea însuși va primi 2 puncte.', card: 'ps' },
  psiholog:   { n: 'Psiholog / Psihologă', s: 'Psiholog', c: '#a386c2', d: 'Oferă sprijin emoțional și suport copiilor și tinerilor pentru a face față situațiilor dificile.', p: 'La plasarea cartelei de acțiuni „Consiliere și suport psihologic” de către oricine dintre participanți va primi un punct, iar dacă cartela este plasată de el/ea însuși va primi 2 puncte.', card: 'cs' },
  tineret:    { n: 'Lucrător / Lucrătoare de tineret', s: 'Lucrător de tineret', c: '#b9935e', d: 'Coordonează activități nonformale cu și pentru copii și tineri.', p: 'La plasarea cartelei de acțiuni „Programe de incluziune comunitară” de către oricine dintre participanți va primi un punct, iar dacă cartela este plasată de el/ea însuși va primi 2 puncte.', card: 'ic' },
  politist:   { n: 'Polițist / Polițistă', s: 'Polițist', c: '#3f569c', d: 'Menține ordinea publică și asigură siguranța cetățenilor.', p: 'Pe parcursul unei runde poate pune orice cartelă de acțiune în blocul de evaluare, chiar dacă acesta nu corespunde acțiunii solicitate.', wild: 1 },
  avocat:     { n: 'Avocat / Avocată', s: 'Avocat', c: '#7f559f', d: 'Oferă asistență juridică, reprezintă și apără drepturile copilului în instanță.', p: 'Va primi un punct dacă în coloana drepturilor respectate este plasată minimum o cartelă de acțiune ce reprezintă un drept respectat.' },
  mediator:   { n: 'Mediator / Mediatoare', s: 'Mediator', c: '#a3bd45', d: 'Ajută copiii și tinerii să rezolve problemele dintre ei, ascultând părțile implicate și găsind soluții echitabile.', p: 'Va primi un punct dacă Antilex nu pune nicio cartelă cu pedepse în timpul rundei.' },
  procuror:   { n: 'Procuror / Procuroră', s: 'Procuror', c: '#34365f', d: 'Efectuează urmărirea penală, susține acuzarea în procesele penale și asigură că legea este respectată.', p: 'Pentru plasarea cartelei de acțiuni „Pornirea urmăririi penale” de către oricine dintre participanți va primi un punct, iar dacă cartela este plasată de el/ea însuși va primi 2 puncte.', card: 'up' },
  judecator:  { n: 'Judecător / Judecătoare', s: 'Judecător', c: '#d8bf86', d: 'Înfăptuiește justiția și aplică legile bazându-se pe probe și argumente.', p: 'La plasarea cartelei de acțiuni „Luarea deciziei” de către oricine dintre participanți va primi un punct, iar dacă cartela este plasată de el/ea însuși va primi 2 puncte.', card: 'ld' },
  probatiune: { n: 'Consilier / Consilieră de probațiune', s: 'Consilier de probațiune', c: '#e39a3c', d: 'Desfășoară activități de evaluare, control și resocializare a copiilor și tinerilor în conflict cu legea penală.', p: 'La plasarea cartelei de acțiuni „Evaluarea psihosocială” de către oricine dintre participanți va primi un punct, iar dacă cartela este plasată de el/ea însuși va primi 2 puncte.', card: 'ev' }
};
LL.ANTILEX = { n: 'Antilex', d: 'Antilex va încerca să împiedice ceilalți jucători să acționeze în interesul copiilor și tinerilor.' };

LL.CATS = {
  1: { n: 'Evaluare și analiză', h: 'Adună informații și probe pentru a rezolva situația', c: '#4a5fae', l: '#7088c9' },
  2: { n: 'Intervenție', h: 'Găsește soluții pentru rezolvarea situației', c: '#7fa82a', l: '#9cc046' },
  3: { n: 'Drepturi respectate', h: 'Identifică drepturile respectate', c: '#c0503c', l: '#eaa44a' },
  4: { n: 'Prevenire', h: 'Găsește soluții pentru a preveni comiterea faptelor ilegale în viitor', c: '#7c52a3', l: '#a27cc4' }
};

/* q = numărul de exemplare din cutie (35 / 30 / 20 / 15 / 14 / 6 / 10 = 130) */
LL.CARDS = {
  ci: { n: 'Colectarea informației', cat: 1, q: 5 }, au: { n: 'Audiere', cat: 1, q: 5 }, ep: { n: 'Explicație la poliție', cat: 1, q: 5 },
  ev: { n: 'Evaluare psihosocială', cat: 1, q: 5 }, up: { n: 'Pornirea urmăririi penale', cat: 1, q: 5 }, me: { n: 'Mediere', cat: 1, q: 5 }, ld: { n: 'Luarea deciziei', cat: 1, q: 5 },
  cs: { n: 'Consiliere și suport psihologic', cat: 2, q: 5 }, pe: { n: 'Programe educaționale', cat: 2, q: 5 }, sf: { n: 'Suport pentru familie', cat: 2, q: 5 },
  is: { n: 'Programe de incluziune școlară', cat: 2, q: 5 }, ic: { n: 'Programe de incluziune comunitară', cat: 2, q: 5 }, sc: { n: 'Supraveghere continuă', cat: 2, q: 5 },
  di: { n: 'Dreptul la informare și participare', cat: 3, q: 5 }, de: { n: 'Dreptul la educație și dezvoltare', cat: 3, q: 5 }, ds: { n: 'Dreptul la un mediu sigur și sănătos', cat: 3, q: 5 }, dp: { n: 'Dreptul la protecție și justiție prietenoasă copiilor', cat: 3, q: 5 },
  ps: { n: 'Programe școlare de prevenire', cat: 4, q: 5 }, ar: { n: 'Activități educaționale și recreative', cat: 4, q: 5 }, ip: { n: 'Implicarea comunității și a părinților', cat: 4, q: 5 },
  'x-ap': { n: 'Amendă pentru părinți', kind: 'pedeapsa', q: 2 }, 'x-in': { n: 'Închisoare', kind: 'pedeapsa', q: 2 }, 'x-su': { n: 'Suspendarea condiționată a executării pedepsei', kind: 'pedeapsa', q: 2 },
  'x-am': { n: 'Amendă', kind: 'pedeapsa', q: 2 }, 'x-mu': { n: 'Muncă neremunerată în folosul comunității', kind: 'pedeapsa', q: 2 }, 'x-av': { n: 'Avertisment', kind: 'pedeapsa', q: 2 }, 'x-mc': { n: 'Măsuri de constrângere cu caracter educativ / medical', kind: 'pedeapsa', q: 2 },
  'x-co': { n: 'Corupție', kind: 'coruptie', q: 5, t: 'Antilex l-a mituit pe cel care a executat acțiunea. Cartela de acțiune este restituită celui care a plasat-o.' },
  'x-fu': { n: 'Furt', kind: 'furt', q: 5, t: 'Antilex ia orice cartelă dorește de pe tabla de joc, punând-o pe aceasta în loc.' },
  'a-re': { n: 'Antilex la reabilitare', kind: 'reabilitare', q: 1, t: 'Anulează toate eforturile lui Antilex și toate cartelele îi sunt returnate.' },
  'a-tc': { n: 'Sună la Telefonul Copilului', kind: 'anti', q: 1 }, 'a-so': { n: 'Apelează la echipa «SigurOnline»', kind: 'anti', q: 1 }, 'a-ac': { n: 'Sună la Avocatul Copilului', kind: 'anti', q: 1 },
  'a-112': { n: 'Sună la Serviciul de Urgență', kind: 'anti', q: 1 }, 'a-sb': { n: 'Află informații utile pe www.stopbullying.md', kind: 'anti', q: 1 }
};
Object.keys(LL.CARDS).forEach(function (k) {
  var c = LL.CARDS[k];
  if (c.kind === 'pedeapsa') c.t = 'Antilex primește un număr de puncte echivalent celui mai mare punctaj acumulat de oricine dintre jucători la această rundă.';
  if (c.kind === 'anti') c.t = 'Anulează una dintre cartelele lui Antilex.';
});

/* Câte cartele primește fiecare participant (regulament, pag. 10–11) */
LL.HAND = { 4: 22, 5: 18, 6: 14, 7: 12, 8: 11, 9: 10, 10: 7, 11: 6, 12: 6, 13: 7 };

/* Coordonatele căsuțelor pe tabla de punctaj originală (% din lățime / înălțime); 0 = START */
LL.TRACK = [[122,88],[279,67],[354,65],[437,65],[506,65],[573,65],[651,65],[728,123],[728,189],[728,255],[728,318],[728,389],[728,458],[731,559],[728,656],[666,731],[575,731],[485,731],[394,731],[303,731],[211,731],[131,646],[79,588],[79,510],[79,432],[79,355],[79,277],[132,222],[272,204],[355,204],[462,211],[519,269],[577,328],[580,411],[565,493],[484,493]].map(function (p) { return [p[0] / 8, p[1] / 8]; });
