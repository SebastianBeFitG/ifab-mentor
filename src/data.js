export const COUNTIES = [
  'AMFB București', 'Alba', 'Arad', 'Argeș', 'Bacău', 'Bihor', 'Bistrița-Năsăud',
  'Botoșani', 'Brașov', 'Brăila', 'Buzău', 'Caraș-Severin', 'Călărași', 'Cluj',
  'Constanța', 'Covasna', 'Dâmbovița', 'Dolj', 'Galați', 'Giurgiu', 'Gorj',
  'Harghita', 'Hunedoara', 'Ialomița', 'Iași', 'Ilfov', 'Maramureș', 'Mehedinți',
  'Mureș', 'Neamț', 'Olt', 'Prahova', 'Satu Mare', 'Sălaj', 'Sibiu', 'Suceava',
  'Teleorman', 'Timiș', 'Tulcea', 'Vaslui', 'Vâlcea', 'Vrancea'
];

export const COMPETITIONS = [
  'SuperLiga / Liga 1', 'Liga 2', 'Liga 3', 'Cupa României',
  'Liga de Tineret', 'Campionatul Național U19', 'Campionatul Național U17',
  'Liga Elitelor U15', 'Liga Elitelor U14', 'Liga Elitelor U13',
  'SuperLiga Feminină / Liga 1-3 Feminin', 'Liga 4 (AJF)', 'Liga 5 (AJF)'
];

export const PLANS = [
  {
    name: 'Basic',
    price: '0 lei',
    period: 'Gratuit permanent',
    features: ['Acces la Legile jocului (PDF)', 'Acces la primele 3 module de pregătire', 'Jurnal personal de meciuri și delegări ', '3 teste de antrenament / săptămână']
  },
  {
    name: 'Standard',
    price: '29,99 lei',
    period: '/ lună',
    features: ['Acces complet la toate modulele de pregătire', 'Maxim 8 teste grilă pe săptămână', 'Jurnal de meciuri și monitorizare progres', 'Certificat digital virtual cu numele tău']
  },
  {
    name: 'Premium',
    price: '49,99 lei',
    period: '/ lună',
    features: ['Acces nelimitat la toate modulele', 'Teste grilă nelimitate (fără restricție săptămânală)', 'Certificate și rapoarte de promovare', 'Suport prioritar CCA/Mentor']
  }
];

export const SEED_LESSONS = [
  {
    id: 'l1', law_number: 11, title: 'Legea 11 — Ofsaidul (Poziție vs. Infracțiune)',
    content: 'Un jucător aflat în poziție de ofsaid în momentul în care mingea este jucată sau atinsă de un coechipier este sancționat doar dacă devine implicat în jocul activ: intervenind în joc, interferând cu un adversar sau câștigând un avantaj din acea poziție. Mâinile și brațele tuturor jucătorilor, inclusiv ale portarilor, nu sunt luate în considerare.',
    key_points: ['Momentul pasei contează, nu momentul primirii mingii', 'Nu există ofsaid din lovitură de la poartă, aruncare de la margine sau lovitură de colț']
  },
  {
    id: 'l2', law_number: 12, title: 'Legea 12 — Greșeli și comportare nesportivă (Hențul & DOGSO)',
    content: 'Este infracțiune de henț dacă un jucător atinge deliberat mingea cu mâna/brațul, își mărește nefiresc suprafața corpului sau marchează în poarta adversă direct cu mâna/brațul (chiar accidental). Oprirea unei ocazii clare de a marca (DOGSO) în suprafața de pedeapsă cu încercare de a juca mingea se sancționează cu cartonaș galben.',
    key_points: ['DOGSO în careu cu luptă pentru minge = Penalti + Cartonaș Galben', 'DOGSO prin ținere/tragere/împingere = Penalti + Cartonaș Roșu']
  },
  {
    id: 'l3', law_number: 14, title: 'Legea 14 — Lovitura de pedeapsă',
    content: 'Mingea trebuie să fie nemișcată pe punctul de pedeapsă. Portarul apărător trebuie să aibă cel puțin o parte a unui picior pe linia porții (sau în spatele acesteia) în momentul executării. Dacă executantul fentează neregulamentar după terminarea elanului, se acordă lovitură liberă indirectă și cartonaș galben.',
    key_points: ['Fentarea în timpul elanului este permisă; la finalul elanului este sancționată']
  }
];

export const SEED_QUESTIONS = [
  { id: 'q1', law_number: 11, question_text: 'Există infracțiune de ofsaid dacă un atacant primește mingea direct dintr-o aruncare de la margine?', options: ['Da, dacă este în jumătatea adversă', 'Nu, niciodată', 'Da, dacă influențează portarul', 'Doar în prelungiri'], correct_index: 1, explanation: 'Conform Legii 11, nu există infracțiune de ofsaid dacă jucătorul primește mingea direct din lovitură de la poartă, aruncare de la margine sau lovitură de colț.' },
  { id: 'q2', law_number: 12, question_text: 'Un fundaș oprește o ocazie clară de gol (DOGSO) în propriul careu printr-o alunecare prin care încearcă să joace mingea. Ce decizie ia arbitrul?', options: ['Penalti și cartonaș roșu', 'Penalti și cartonaș galben', 'Lovitură liberă indirectă și cartonaș roșu', 'Doar penalti, fără cartonaș'], correct_index: 1, explanation: 'Când infracțiunea DOGSO este comisă în suprafața de pedeapsă cu încercarea de a juca mingea, sancțiunea disciplinară se reduce de la roșu la cartonaș galben.' },
  { id: 'q3', law_number: 14, question_text: 'Ce decizie se ia dacă executantul unei lovituri de pedeapsă fentează lovirea mingii după ce și-a terminat elanul?', options: ['Repetarea loviturii de pedeapsă', 'Lovitură liberă indirectă pentru apărători și cartonaș galben', 'Gol valabil dacă mingea intră în poartă', 'Lovitură de la poartă'], correct_index: 1, explanation: 'Fentarea după terminarea elanului este comportare nesportivă: se acordă lovitură liberă indirectă și avertisment (CG), indiferent dacă mingea intră sau nu în poartă.' },
  { id: 'q4', law_number: 5, question_text: 'Poate arbitrul să revină asupra unei decizii dacă jocul a fost deja reluat?', options: ['Da, oricând înainte de pauză', 'Nu, cu excepția cazurilor de identitate greșită sau abateri grave', 'Da, la indicația observatorului', 'Doar dacă este de acord căpitanul'], correct_index: 1, explanation: 'Arbitrul nu poate schimba o decizie de reluare a jocului dacă jocul a fost reluat, cu excepția eliminărilor pentru comportare violentă/scuipat sau identificare greșită.' },
  { id: 'q5', law_number: 10, question_text: 'Mingea intră direct în poarta proprie dintr-o aruncare de la margine, fără să atingă vreun alt jucător. Ce se acordă?', options: ['Gol valabil pentru adversari', 'Lovitură de colț pentru adversari', 'Repetarea aruncării de la margine', 'Lovitură de la poartă'], correct_index: 1, explanation: 'Nu se poate marca un gol direct dintr-o aruncare de la margine. Dacă mingea intră în propria poartă, se acordă lovitură de colț.' }
];
