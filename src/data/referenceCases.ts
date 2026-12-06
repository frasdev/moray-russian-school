import type { CaseReferenceRow } from '../types';

export const CASE_REFERENCE_ROWS: CaseReferenceRow[] = [
  {
    caseName: '1. Nominativo (Имени́тельный)',
    questionEs: '¿Quién / Qué? (кто? что?)',
    functionEs: 'Sujeto de la oración, identidad tras cópula cero en presente.',
    sgExampleRu: 'Э́то но́вый студе́нт / но́вая кни́га / но́вое окно́.',
    plNoteEs:
      'En plural los adjetivos comparten una sola terminación (-ые/-ие) sin distinción de género: но́вые дома́ / кни́ги / о́кна.',
  },
  {
    caseName: '2. Preposicional / Locativo (Предло́жный)',
    questionEs: '¿Dónde / Sobre qué? (где? о чём?)',
    functionEs: 'Ubicación estática con в / на, o tema del habla con о / об.',
    sgExampleRu: 'Я живу́ в Москве́. Мы говори́м о рабо́те.',
    plNoteEs: 'Plural regular en -ах / -ях (в города́х, о кни́гах). Muy estable morfológicamente.',
  },
  {
    caseName: '3. Acusativo (Вини́тельный)',
    questionEs: '¿A quién / Qué? (кого́? что?)',
    functionEs: 'Objeto directo y dirección de movimiento con в / на.',
    sgExampleRu: 'Я чита́ю кни́гу (inan.). Я ви́жу бра́та (anim. masc. = Gen.).',
    plNoteEs:
      '¡Clave DOM! En plural, TODOS los animados (masc. y fem.) copian el genitivo plural (ви́жу друзе́й), los inanimados copian el nominativo plural (ви́жу дома́).',
  },
  {
    caseName: '4. Genitivo (Роди́тельный)',
    questionEs: '¿De quién / De qué / Sin qué? (кого́? чего́?)',
    functionEs: 'Posesión/existencia negada (у меня́ нет + Gen.), origen (из), cantidades (2–4).',
    sgExampleRu: 'У меня́ нет вре́мени. Э́то кни́га бра́та.',
    plNoteEs: 'En plural alterna -ов / -ев / -ей / terminación cero (мно́го книг, пять друзе́й).',
  },
  {
    caseName: '5. Instrumental (Твори́тельный)',
    questionEs: '¿Con quién / Con qué? (кем? чем?)',
    functionEs: 'Compañía (с), instrumento, profesión en pasado/futuro (был врачо́м), colocaciones.',
    sgExampleRu: 'Я пью ко́фе с молоко́м. Она́ занима́ется му́зыкой.',
    plNoteEs: 'Terminación plural muy regular: -ами / -ями (с друзья́ми).',
  },
  {
    caseName: '6. Dativo (Да́тельный)',
    questionEs: '¿A quién / Para quién? (кому́? чему́?)',
    functionEs: 'Destinatario, edad y construcciones de experimentante (мне ну́жно, мне хо́лодно).',
    sgExampleRu: 'Мне нра́вится му́зыка. Я звоню́ дру́гу.',
    plNoteEs: 'Terminación plural muy regular: -ам / -ям (друзья́м, студе́нтам).',
  },
];

export const VERB_RULES_SUMMARY = [
  {
    title: 'Prohibición vs. advertencia en imperativo negativo',
    ruleEs:
      'Para prohibir una acción (tanto en general como aquí y ahora) usa el IMPERFECTIVO: Не открыва́й окно́! El PERFECTIVO negativo (Не забу́дь! Не упади́!) se reserva para advertir contra actos involuntarios o descuidos.',
  },
  {
    title: 'Neutralización de género en plural',
    ruleEs:
      'En singular los adjetivos y el pasado distinguen masc./fem./neutro (но́вый/но́вая/но́вое; чита́л/чита́ла/чита́ло), pero en plural todos los géneros usan una sola forma (но́вые, чита́ли).',
  },
  {
    title: 'Cópula cero solo en presente',
    ruleEs:
      'En presente no se usa "ser": Он врач. En pasado y futuro la cópula sí es obligatoria: Он был врачо́м / Он бу́дет врачо́м (con Instrumental).',
  },
];
