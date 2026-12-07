import type { CombinatorStem, ConversationUnit } from '../types';

export const PRONUNCIATION_GUIDE_ES: string[] = [
  "j = la letra х (suena como la jota española): хорошо́ → ja-ra-shó.",
  "sh = la letra ш (como cuando pides silencio: shhh): шокола́д → sha-ka-lát.",
  "shch = la letra щ (una sh más fuerte): щи → shchi.",
  "zh = la letra ж (como una ll/y sonora vibrante o un zumbido suave): живу́ → zhi-vú.",
  "ts = la letra ц (como la ts española) y ch = la letra ч: цена́ → tse-ná, чай → chai.",
  "v = la letra в (labio inferior tocando suavemente los dientes superiores, sin confundirla con la b bilabial) y también la г en la terminación -ого/-его (suena v): его́ → yi-vó.",
  "ɨ = la letra ы: vocal cerrada posterior (intenta decir i retrayendo la lengua o u sin redondear los labios): ты → tɨ.",
  "Las tildes á é í ó ú marcan la sílaba tónica y los guiones separan sílabas; en ruso cotidiano la o átona suena a, la e/ya átona suena i, что se dice shtó, коне́чно se dice ka-niésh-na y la primera в de -вств- en здра́вствуйте no se pronuncia: zdrás-tvui-tie."
];

export const CONVERSATION_UNITS: ConversationUnit[] = [
  {
    "id": "conv-u1",
    "order": 1,
    "titleEs": "Presentarse y saludar",
    "subtitleEs": "El primer contacto: saludar, decir tu nombre, preguntar y despedirse.",
    "goalEs": "Al terminar la unidad puedes presentarte, preguntar a alguien cómo está y de dónde es, y despedirte sin quedarte sin palabras.",
    "dialogue": [
      {
        "id": "conv-u1-d1",
        "speaker": "female_studio",
        "speakerName": "А́нна",
        "speakerNameEs": "Anna",
        "textRu": "Здра́вствуйте! Меня́ зову́т А́нна. Как ва́ши дела́?",
        "pronEs": "Zdrás-tvui-tie. Mi-niá za-vút án-na. Kak vá-shi de-lá?",
        "translationEs": "¡Hola! Me llamo Anna. ¿Cómo está (usted)?",
        "noteEs": "«Здра́вствуйте» es el saludo formal; con amigos se usa «Приве́т».",
        "audioUrl": "/audio/corpus/conv-u1-d1.mp3"
      },
      {
        "id": "conv-u1-d2",
        "speaker": "male_studio",
        "speakerName": "Макси́м",
        "speakerNameEs": "Maksim",
        "textRu": "Приве́т! Меня́ зову́т Макси́м. У меня́ всё хорошо́, а у вас?",
        "pronEs": "Pri-viét! Mi-niá za-vút mak-sím. U mi-niá fsió ja-ra-shó, a u vas?",
        "translationEs": "¡Hola! Me llamo Maksim. Yo estoy bien, ¿y usted?",
        "noteEs": "«У меня́ всё хорошо́» = «Yo estoy bien». En ruso no hace falta decir «я есть bien».",
        "audioUrl": "/audio/corpus/conv-u1-d2.mp3"
      },
      {
        "id": "conv-u1-d3",
        "speaker": "female_studio",
        "speakerName": "А́нна",
        "speakerNameEs": "Anna",
        "textRu": "Спаси́бо, хорошо́. Я живу́ в Мадри́де и немно́го говорю́ по-ру́сски. А вы отку́да?",
        "pronEs": "Spa-sí-ba, ja-ra-shó. Ya zhi-vú v ma-drí-de i nim-nó-ga ga-va-riú pa-rús-ki. A vy at-kú-da?",
        "translationEs": "Gracias, bien. Vivo en Madrid y hablo un poco de ruso. ¿Y usted de dónde es?",
        "noteEs": "«Я немно́го говорю́ по-ру́сски» es la forma natural de decir que sabes poco; «Отку́да?» = «¿de dónde?».",
        "audioUrl": "/audio/corpus/conv-u1-d3.mp3"
      },
      {
        "id": "conv-u1-d4",
        "speaker": "male_studio",
        "speakerName": "Макси́м",
        "speakerNameEs": "Maksim",
        "textRu": "Я из Петербу́рга. Вы хорошо́ говори́те по-ру́сски!",
        "pronEs": "Ya iz pi-tir-búr-ga. Vy ja-ra-shó ga-va-rí-tie pa-rús-ki!",
        "translationEs": "Soy de San Petersburgo. ¡Usted habla bien ruso!",
        "noteEs": "«Я из …» = «soy de …». Con «Вы» (formal singular) el verbo va en «-ите» («говори́те»).",
        "audioUrl": "/audio/corpus/conv-u1-d4.mp3"
      },
      {
        "id": "conv-u1-d5",
        "speaker": "female_studio",
        "speakerName": "А́нна",
        "speakerNameEs": "Anna",
        "textRu": "Отли́чно! До свида́ния, Макси́м.",
        "pronEs": "At-líchna! Da svi-dá-nia, mak-sím.",
        "translationEs": "¡Excelente! Hasta luego, Maksim.",
        "noteEs": "«До свида́ния» es el adiós formal; entre amigos, «Пока́».",
        "audioUrl": "/audio/corpus/conv-u1-d5.mp3"
      },
      {
        "id": "conv-u1-d6",
        "speaker": "male_studio",
        "speakerName": "Макси́м",
        "speakerNameEs": "Maksim",
        "textRu": "Пока́! До встре́чи.",
        "pronEs": "Pa-ká! Da fstré-chi.",
        "translationEs": "¡Adiós! Nos vemos.",
        "noteEs": "«До встре́чи» = literalmente «hasta el encuentro», o sea «nos vemos».",
        "audioUrl": "/audio/corpus/conv-u1-d6.mp3"
      }
    ],
    "chunks": [
      {
        "id": "conv-u1-c1",
        "voice": "female_studio",
        "textRu": "Здра́вствуйте!",
        "pronEs": "Zdrás-tvui-tie",
        "meaningEs": "¡Hola! (formal)",
        "usageEs": "Con gente que no conoces: en la calle, en la tienda, al entrar en un local.",
        "audioUrl": "/audio/corpus/conv-u1-c1.mp3"
      },
      {
        "id": "conv-u1-c2",
        "voice": "male_studio",
        "textRu": "Приве́т!",
        "pronEs": "Pri-viét",
        "meaningEs": "¡Hola! (informal)",
        "usageEs": "Entre amigos, familia o compañeros con los que ya tienes confianza.",
        "audioUrl": "/audio/corpus/conv-u1-c2.mp3"
      },
      {
        "id": "conv-u1-c3",
        "voice": "female_studio",
        "textRu": "Меня́ зову́т …",
        "pronEs": "Mi-niá za-vút",
        "meaningEs": "Me llamo …",
        "usageEs": "Es la forma normal de decir tu nombre. No se dice «я есть А́нна»: en ruso el verbo «ser» no aparece en presente.",
        "audioUrl": "/audio/corpus/conv-u1-c3.mp3"
      },
      {
        "id": "conv-u1-c4",
        "voice": "male_studio",
        "textRu": "Как дела́?",
        "pronEs": "Kak de-lá",
        "meaningEs": "¿Qué tal? ¿Cómo estás?",
        "usageEs": "Entre iguales. Con un desconocido se dice la forma formal «Как ва́ши дела́?» (formal, tratamiento de usted).",
        "audioUrl": "/audio/corpus/conv-u1-c4.mp3"
      },
      {
        "id": "conv-u1-c5",
        "voice": "female_studio",
        "textRu": "Я живу́ в …",
        "pronEs": "Ya zhi-vú v",
        "meaningEs": "Vivo en …",
        "usageEs": "El nombre de la ciudad va sin artículo: «я живу́ в Мадри́де». En ruso no existen los artículos.",
        "audioUrl": "/audio/corpus/conv-u1-c5.mp3"
      },
      {
        "id": "conv-u1-c6",
        "voice": "male_studio",
        "textRu": "До свида́ния! / Пока́!",
        "pronEs": "Da svi-dá-nia! / Pa-ká!",
        "meaningEs": "¡Hasta luego! / ¡Adiós!",
        "usageEs": "«До свида́ния» es formal; «Пока́» es informal y solo entre conocidos.",
        "audioUrl": "/audio/corpus/conv-u1-c6.mp3"
      }
    ],
    "builderChallenges": [
      {
        "id": "conv-u1-b1",
        "voice": "female_studio",
        "promptEs": "Preséntate a alguien a quien no conoces.",
        "targetRu": "Здра́вствуйте, меня́ зову́т А́нна.",
        "pronEs": "Zdrás-tvui-tie, mi-niá za-vút án-na.",
        "correctTiles": [
          {
            "textRu": "Здра́вствуйте,",
            "pronEs": "zdrás-tvui-tie",
            "glossEs": "Hola (formal)",
            "audioUrl": "/audio/corpus/conv-u1-c1.mp3"
          },
          {
            "textRu": "меня́",
            "pronEs": "mi-niá",
            "glossEs": "me (a mí)",
            "audioUrl": "/audio/corpus/conv-tile-01.mp3"
          },
          {
            "textRu": "зову́т",
            "pronEs": "za-vút",
            "glossEs": "llaman (a mí)",
            "audioUrl": "/audio/corpus/conv-tile-02.mp3"
          },
          {
            "textRu": "А́нна.",
            "pronEs": "án-na",
            "glossEs": "Anna",
            "audioUrl": "/audio/corpus/conv-tile-03.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Как тебя́ зову́т?",
            "pronEs": "Kak ti-biá za-vút",
            "glossEs": "¿Cómo te llamas? (informal, no formal)",
            "audioUrl": "/audio/corpus/conv-tile-04.mp3"
          },
          {
            "textRu": "Я А́нна.",
            "pronEs": "Ya án-na",
            "glossEs": "Yo Anna (calco del español: en ruso no se dice «я есть»)",
            "audioUrl": "/audio/corpus/conv-tile-05.mp3"
          },
          {
            "textRu": "До свида́ния!",
            "pronEs": "Da svi-dá-nia",
            "glossEs": "Hasta luego (no sirve para presentarse)",
            "audioUrl": "/audio/corpus/conv-tile-06.mp3"
          }
        ],
        "tipEs": "El orden «здра́вствуйте» + «меня́ зову́т» va en ese orden: saludo primero, luego el nombre.",
        "audioUrl": "/audio/corpus/conv-u1-b1.mp3"
      },
      {
        "id": "conv-u1-b2",
        "voice": "male_studio",
        "promptEs": "Saluda a un amigo y pregúntale cómo está.",
        "targetRu": "Приве́т, как дела́?",
        "pronEs": "Pri-viét, kak de-lá?",
        "correctTiles": [
          {
            "textRu": "Приве́т,",
            "pronEs": "pri-viét",
            "glossEs": "Hola (informal)",
            "audioUrl": "/audio/corpus/conv-u1-c2.mp3"
          },
          {
            "textRu": "как",
            "pronEs": "kak",
            "glossEs": "cómo",
            "audioUrl": "/audio/corpus/conv-tile-07.mp3"
          },
          {
            "textRu": "дела́?",
            "pronEs": "de-lá",
            "glossEs": "¿qué tal? (saludo estándar)",
            "audioUrl": "/audio/corpus/conv-tile-08.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Как ва́ши дела́?",
            "pronEs": "Kak vá-shi de-lá",
            "glossEs": "¿Cómo está? (formal; con «вы»)",
            "audioUrl": "/audio/corpus/conv-tile-09.mp3"
          },
          {
            "textRu": "Отку́да ты?",
            "pronEs": "At-kú-da tɨ",
            "glossEs": "¿De dónde eres? (pregunta distinta)",
            "audioUrl": "/audio/corpus/conv-tile-10.mp3"
          }
        ],
        "tipEs": "«Как дела́?» es el saludo más común entre iguales; la tilde va en la última sílaba de «дела́».",
        "audioUrl": "/audio/corpus/conv-u1-b2.mp3"
      },
      {
        "id": "conv-u1-b3",
        "voice": "female_studio",
        "promptEs": "Di de qué país eres.",
        "targetRu": "Я из Испа́нии.",
        "pronEs": "Ya iz is-pá-nii.",
        "correctTiles": [
          {
            "textRu": "Я",
            "pronEs": "ya",
            "glossEs": "yo",
            "audioUrl": "/audio/corpus/conv-tile-11.mp3"
          },
          {
            "textRu": "из",
            "pronEs": "iz",
            "glossEs": "de (origen)",
            "audioUrl": "/audio/corpus/conv-tile-12.mp3"
          },
          {
            "textRu": "Испа́нии.",
            "pronEs": "is-pá-nii",
            "glossEs": "de España",
            "audioUrl": "/audio/corpus/conv-tile-13.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Я в Испа́нии.",
            "pronEs": "Ya v is-pá-nii",
            "glossEs": "«Estoy en España», no «soy de España»",
            "audioUrl": "/audio/corpus/conv-tile-14.mp3"
          },
          {
            "textRu": "Отку́да я?",
            "pronEs": "At-kú-da ya",
            "glossEs": "¿De dónde soy? (pregunta, no respuesta)",
            "audioUrl": "/audio/corpus/conv-tile-15.mp3"
          }
        ],
        "tipEs": "«Из» + ciudad o país en genitivo («Испа́нии», «Петербу́рга») es «soy de»; «в» + preposicional es «estoy en».",
        "audioUrl": "/audio/corpus/conv-u1-b3.mp3"
      },
      {
        "id": "conv-u1-b4",
        "voice": "male_studio",
        "promptEs": "Despídete de forma informal.",
        "targetRu": "Пока́, до встре́чи!",
        "pronEs": "Pa-ká, da fstré-chi!",
        "correctTiles": [
          {
            "textRu": "Пока́,",
            "pronEs": "pa-ká",
            "glossEs": "adiós (informal)",
            "audioUrl": "/audio/corpus/conv-tile-16.mp3"
          },
          {
            "textRu": "до",
            "pronEs": "da",
            "glossEs": "hasta",
            "audioUrl": "/audio/corpus/conv-tile-17.mp3"
          },
          {
            "textRu": "встре́чи!",
            "pronEs": "fstré-chi",
            "glossEs": "el encuentro / nos vemos",
            "audioUrl": "/audio/corpus/conv-tile-18.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "До свида́ния!",
            "pronEs": "Da svi-dá-nia",
            "glossEs": "hasta luego (formal)",
            "audioUrl": "/audio/corpus/conv-tile-19.mp3"
          },
          {
            "textRu": "Счастли́во!",
            "pronEs": "Shchis-lí-va",
            "glossEs": "«¡Suerte! / ¡Que vaya bien!» (despedida informal; aquí buscamos «до встре́чи»)",
            "audioUrl": "/audio/corpus/conv-tile-20.mp3"
          }
        ],
        "tipEs": "«Пока́» es el adiós corto e informal; «до встре́чи» se usa cuando ya tenéis acordado volver a veros.",
        "audioUrl": "/audio/corpus/conv-u1-b4.mp3"
      }
    ],
    "listenRespond": [
      {
        "id": "conv-u1-lr1",
        "promptAudioId": "conv-u1-lr1-q",
        "promptSpeaker": "female_studio",
        "promptRu": "Здра́вствуйте! Меня́ зову́т Еле́на. Как ва́ши дела́?",
        "promptPronEs": "Zdrás-tvui-tie! Mi-niá za-vút ye-lé-na. Kak vá-shi de-lá?",
        "promptEs": "Escucha: una mujer se presenta y te pregunta cómo estás.",
        "promptAudioUrl": "/audio/corpus/conv-u1-lr1-q.mp3",
        "modelReplyAudioId": "conv-u1-lr1-a",
        "modelReplySpeaker": "male_studio",
        "modelReplyRu": "Здра́вствуйте, Еле́на! Меня́ зову́т Макси́м. У меня́ всё хорошо́.",
        "modelReplyPronEs": "Zdrás-tvui-tie, ye-lé-na! Mi-niá za-vút mak-sím. U mi-niá fsió ja-ra-shó.",
        "modelReplyEs": "¡Hola, Elena! Me llamo Maksim. Estoy bien.",
        "modelReplyAudioUrl": "/audio/corpus/conv-u1-lr1-a.mp3",
        "hintEs": "Contesta con el saludo formal y da tu nombre: «Здра́вствуйте! Меня́ зову́т …»."
      },
      {
        "id": "conv-u1-lr2",
        "promptAudioId": "conv-u1-lr2-q",
        "promptSpeaker": "male_studio",
        "promptRu": "Приве́т! Отку́да ты?",
        "promptPronEs": "Pri-viét! At-kú-da tɨ?",
        "promptEs": "Escucha: un amigo te pregunta de dónde eres.",
        "promptAudioUrl": "/audio/corpus/conv-u1-lr2-q.mp3",
        "modelReplyAudioId": "conv-u1-lr2-a",
        "modelReplySpeaker": "female_studio",
        "modelReplyRu": "Я из Мадри́да. А ты?",
        "modelReplyPronEs": "Ya iz ma-drí-da. A tɨ?",
        "modelReplyEs": "Soy de Madrid. ¿Y tú?",
        "modelReplyAudioUrl": "/audio/corpus/conv-u1-lr2-a.mp3",
        "hintEs": "Responde con «Я из …» y devuelve la pregunta: «А ты?»."
      },
      {
        "id": "conv-u1-lr3",
        "promptAudioId": "conv-u1-lr3-q",
        "promptSpeaker": "female_studio",
        "promptRu": "Как дела́?",
        "promptPronEs": "Kak de-lá?",
        "promptEs": "Escucha: alguien te pregunta cómo estás.",
        "promptAudioUrl": "/audio/corpus/conv-u1-lr3-q.mp3",
        "modelReplyAudioId": "conv-u1-lr3-a",
        "modelReplySpeaker": "male_studio",
        "modelReplyRu": "Хорошо́, спаси́бо. А у вас?",
        "modelReplyPronEs": "Ja-ra-shó, spa-sí-ba. A u vas?",
        "modelReplyEs": "Bien, gracias. ¿Y usted?",
        "modelReplyAudioUrl": "/audio/corpus/conv-u1-lr3-a.mp3",
        "hintEs": "Responde «Хорошо́, спаси́бо» y devuelve la pregunta."
      }
    ]
  },
  {
    "id": "conv-u2",
    "order": 2,
    "titleEs": "Hacer preguntas cotidianas",
    "subtitleEs": "Preguntar por cosas, precios, lugares y palabras; y pedir que te repitan.",
    "goalEs": "Al terminar la unidad puedes preguntar qué es algo, dónde está un lugar, cuánto cuesta, cómo se dice una palabra en ruso y pedir que te repitan más despacio.",
    "dialogue": [
      {
        "id": "conv-u2-d1",
        "speaker": "male_studio",
        "speakerName": "Ка́рлос",
        "speakerNameEs": "Carlos",
        "textRu": "Прости́те, э́то метро́?",
        "pronEs": "Pra-stí-tie, é-ta mi-tró?",
        "translationEs": "Disculpe, ¿esto es el metro?",
        "noteEs": "«Прости́те» o «Извини́те» sirven para llamar la atención con educación; «Э́то …?» pregunta directamente qué es un lugar o cosa.",
        "audioUrl": "/audio/corpus/conv-u2-d1.mp3"
      },
      {
        "id": "conv-u2-d2",
        "speaker": "female_studio",
        "speakerName": "Еле́на",
        "speakerNameEs": "Elena",
        "textRu": "Нет, э́то вокза́л. Метро́ вон там, спра́ва.",
        "pronEs": "Niet, é-ta vag-zál. Mi-tró von tam, sprá-va.",
        "translationEs": "No, esto es la estación de tren. El metro está allá, a la derecha.",
        "noteEs": "«Вокза́л» es la estación de tren (no de metro). «Вон там» = «allá», señalando con la mano.",
        "audioUrl": "/audio/corpus/conv-u2-d2.mp3"
      },
      {
        "id": "conv-u2-d3",
        "speaker": "male_studio",
        "speakerName": "Ка́рлос",
        "speakerNameEs": "Carlos",
        "textRu": "Спаси́бо! А ско́лько сто́ит биле́т?",
        "pronEs": "Spa-sí-ba! A skól-ka stó-it bi-lét?",
        "translationEs": "¡Gracias! ¿Cuánto cuesta el billete?",
        "noteEs": "«Ско́лько сто́ит?» = «¿cuánto cuesta?»; para preguntar el precio de una comida, «Ско́лько э́то сто́ит?».",
        "audioUrl": "/audio/corpus/conv-u2-d3.mp3"
      },
      {
        "id": "conv-u2-d4",
        "speaker": "female_studio",
        "speakerName": "Еле́на",
        "speakerNameEs": "Elena",
        "textRu": "Сто рубле́й. Ка́сса спра́ва, а вы́ход пря́мо.",
        "pronEs": "Sto rub-léi. Kás-sa sprá-va, a vý-jat priá-ma.",
        "translationEs": "Cien rublos. La taquilla está a la derecha y la salida recto.",
        "noteEs": "«Сто рубле́й» = «cien rublos». «Ка́сса» = «taquilla / caja»; «вы́ход» = «salida».",
        "audioUrl": "/audio/corpus/conv-u2-d4.mp3"
      },
      {
        "id": "conv-u2-d5",
        "speaker": "male_studio",
        "speakerName": "Ка́рлос",
        "speakerNameEs": "Carlos",
        "textRu": "Я не понима́ю. Повтори́те, пожа́луйста, ме́дленнее.",
        "pronEs": "Ya ni pa-ni-má-yu. Paf-ta-rí-tie, pa-zhá-lus-ta, miéd-li-ni-ye.",
        "translationEs": "No entiendo. Repita, por favor, más despacio.",
        "noteEs": "«Я не понима́ю» = «no entiendo». «Повтори́те, пожа́луйста, ме́дленнее» es la frase clave cuando hablan rápido.",
        "audioUrl": "/audio/corpus/conv-u2-d5.mp3"
      },
      {
        "id": "conv-u2-d6",
        "speaker": "female_studio",
        "speakerName": "Еле́на",
        "speakerNameEs": "Elena",
        "textRu": "Коне́чно! Ка́сса спра́ва. Биле́т сто́ит сто рубле́й.",
        "pronEs": "Ka-niésh-na! Kás-sa sprá-va. Bi-lét stó-it sto rub-léi.",
        "translationEs": "¡Claro! La taquilla está a la derecha. El billete cuesta cien rublos.",
        "noteEs": "«Коне́чно!» = «¡claro!». Cuando pides que hablen despacio, la otra persona suele repetirlo más corto.",
        "audioUrl": "/audio/corpus/conv-u2-d6.mp3"
      }
    ],
    "chunks": [
      {
        "id": "conv-u2-c1",
        "voice": "female_studio",
        "textRu": "Что э́то?",
        "pronEs": "Shtó é-ta?",
        "meaningEs": "¿Qué es esto?",
        "usageEs": "Se señala el objeto que tienes delante. En ruso la pregunta empieza por «что», igual que el español «qué».",
        "audioUrl": "/audio/corpus/conv-u2-c1.mp3"
      },
      {
        "id": "conv-u2-c2",
        "voice": "male_studio",
        "textRu": "Где вокза́л?",
        "pronEs": "Gdié vag-zál?",
        "meaningEs": "¿Dónde está la estación?",
        "usageEs": "Para lugares: «Где вы́ход?» (¿dónde está la salida?), «Где туале́т?» (¿dónde está el baño?).",
        "audioUrl": "/audio/corpus/conv-u2-c2.mp3"
      },
      {
        "id": "conv-u2-c3",
        "voice": "female_studio",
        "textRu": "Ско́лько сто́ит биле́т?",
        "pronEs": "Skól-ka stó-it bi-lét?",
        "meaningEs": "¿Cuánto cuesta el billete?",
        "usageEs": "Para precios. La forma más natural en una tienda es «Ско́лько э́то сто́ит?».",
        "audioUrl": "/audio/corpus/conv-u2-c3.mp3"
      },
      {
        "id": "conv-u2-c4",
        "voice": "male_studio",
        "textRu": "Как сказа́ть … по-ру́сски?",
        "pronEs": "Kak ska-zát … pa-rús-ki?",
        "meaningEs": "¿Cómo se dice… en ruso?",
        "usageEs": "Sirve para pedir la traducción o la pronunciación de una palabra: «Как сказа́ть «спаси́бо» по-ру́сски?».",
        "audioUrl": "/audio/corpus/conv-u2-c4.mp3"
      },
      {
        "id": "conv-u2-c5",
        "voice": "female_studio",
        "textRu": "Я не понима́ю.",
        "pronEs": "Ya ni pa-ni-má-yu",
        "meaningEs": "No entiendo.",
        "usageEs": "Frase universal. Se puede precisar: «Я не понима́ю по-ру́сски».",
        "audioUrl": "/audio/corpus/conv-u2-c5.mp3"
      },
      {
        "id": "conv-u2-c6",
        "voice": "male_studio",
        "textRu": "Повтори́те, пожа́луйста, ме́дленнее.",
        "pronEs": "Paf-ta-rí-tie, pa-zhá-lus-ta, miéd-li-ni-ye",
        "meaningEs": "Repita, por favor, más despacio.",
        "usageEs": "En la calle, en la tienda o con un taxista. A un amigo: «Повтори́, пожа́луйста» (sin la terminación «-те»).",
        "audioUrl": "/audio/corpus/conv-u2-c6.mp3"
      }
    ],
    "builderChallenges": [
      {
        "id": "conv-u2-b1",
        "voice": "female_studio",
        "promptEs": "Pides perdón y preguntas qué es algo.",
        "targetRu": "Прости́те, что э́то?",
        "pronEs": "Pra-stí-tie, shtó é-ta?",
        "correctTiles": [
          {
            "textRu": "Прости́те,",
            "pronEs": "pra-stí-tie",
            "glossEs": "Perdone (formal)",
            "audioUrl": "/audio/corpus/conv-tile-21.mp3"
          },
          {
            "textRu": "что",
            "pronEs": "shtó",
            "glossEs": "qué",
            "audioUrl": "/audio/corpus/conv-tile-22.mp3"
          },
          {
            "textRu": "э́то?",
            "pronEs": "é-ta",
            "glossEs": "esto",
            "audioUrl": "/audio/corpus/conv-tile-23.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Кто э́то?",
            "pronEs": "Kto é-ta",
            "glossEs": "¿Quién es? (solo para personas)",
            "audioUrl": "/audio/corpus/conv-tile-24.mp3"
          },
          {
            "textRu": "Где э́то?",
            "pronEs": "Gdié é-ta",
            "glossEs": "¿Dónde está? (pregunta distinta)",
            "audioUrl": "/audio/corpus/conv-tile-25.mp3"
          }
        ],
        "tipEs": "«что» se pronuncia «shtó»: en «что» (y «коне́чно»), la ⟨ч⟩ suena como «sh»; en el resto suele sonar «ch».",
        "audioUrl": "/audio/corpus/conv-u2-b1.mp3"
      },
      {
        "id": "conv-u2-b2",
        "voice": "male_studio",
        "promptEs": "Pregunta el precio de un billete.",
        "targetRu": "Ско́лько сто́ит биле́т?",
        "pronEs": "Skól-ka stó-it bi-lét?",
        "correctTiles": [
          {
            "textRu": "Ско́лько",
            "pronEs": "skól-ka",
            "glossEs": "cuánto",
            "audioUrl": "/audio/corpus/conv-tile-26.mp3"
          },
          {
            "textRu": "сто́ит",
            "pronEs": "stó-it",
            "glossEs": "cuesta",
            "audioUrl": "/audio/corpus/conv-tile-27.mp3"
          },
          {
            "textRu": "биле́т?",
            "pronEs": "bi-lét",
            "glossEs": "billete",
            "audioUrl": "/audio/corpus/conv-tile-28.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Что сто́ит биле́т?",
            "pronEs": "Shtó stó-it bi-lét",
            "glossEs": "¿Qué es el billete? (pregunta distinta)",
            "audioUrl": "/audio/corpus/conv-tile-29.mp3"
          },
          {
            "textRu": "Где биле́т?",
            "pronEs": "Gdié bi-lét",
            "glossEs": "¿Dónde está el billete?",
            "audioUrl": "/audio/corpus/conv-tile-30.mp3"
          }
        ],
        "tipEs": "«Ско́лько» lleva la tilde en la primera sílaba: SKÓL-ka. «сто́ит» la lleva en la primera también: STÓ-it.",
        "audioUrl": "/audio/corpus/conv-u2-b2.mp3"
      },
      {
        "id": "conv-u2-b3",
        "voice": "female_studio",
        "promptEs": "Pides que repitan más despacio, por favor.",
        "targetRu": "Повтори́те, пожа́луйста, ме́дленнее.",
        "pronEs": "Paf-ta-rí-tie, pa-zhá-lus-ta, miéd-li-ni-ye.",
        "correctTiles": [
          {
            "textRu": "Повтори́те,",
            "pronEs": "paf-ta-rí-tie",
            "glossEs": "Repita",
            "audioUrl": "/audio/corpus/conv-tile-31.mp3"
          },
          {
            "textRu": "пожа́луйста,",
            "pronEs": "pa-zhá-lus-ta",
            "glossEs": "por favor",
            "audioUrl": "/audio/corpus/conv-tile-32.mp3"
          },
          {
            "textRu": "ме́дленнее.",
            "pronEs": "miéd-li-ni-ye",
            "glossEs": "más despacio",
            "audioUrl": "/audio/corpus/conv-tile-33.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Говори́те ме́дленнее.",
            "pronEs": "Ga-va-rí-tie miéd-li-ni-ye",
            "glossEs": "Hable más despacio (en vez de repetir)",
            "audioUrl": "/audio/corpus/conv-tile-34.mp3"
          },
          {
            "textRu": "Повтори́те бы́стро!",
            "pronEs": "Paf-ta-rí-tie bý-stra",
            "glossEs": "¡Repita rápido! (no es lo que pides)",
            "audioUrl": "/audio/corpus/conv-tile-35.mp3"
          }
        ],
        "tipEs": "El orden es Petición → «пожа́луйста» → «ме́дленнее»: primero lo que pides, después el «por favor».",
        "audioUrl": "/audio/corpus/conv-u2-b3.mp3"
      },
      {
        "id": "conv-u2-b4",
        "voice": "male_studio",
        "promptEs": "Pregunta cómo se dice una palabra en ruso.",
        "targetRu": "Как сказа́ть «ко́фе» по-ру́сски?",
        "pronEs": "Kak ska-zát «kó-fe» pa-rús-ki?",
        "correctTiles": [
          {
            "textRu": "Как",
            "pronEs": "kak",
            "glossEs": "cómo",
            "audioUrl": "/audio/corpus/conv-tile-07.mp3"
          },
          {
            "textRu": "сказа́ть",
            "pronEs": "ska-zát",
            "glossEs": "decir",
            "audioUrl": "/audio/corpus/conv-tile-36.mp3"
          },
          {
            "textRu": "«ко́фе»",
            "pronEs": "«kó-fe»",
            "glossEs": "la palabra «café»",
            "audioUrl": "/audio/corpus/conv-tile-37.mp3"
          },
          {
            "textRu": "по-ру́сски?",
            "pronEs": "pa-rús-ki",
            "glossEs": "en ruso",
            "audioUrl": "/audio/corpus/conv-tile-38.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Что зна́чит «ко́фе»?",
            "pronEs": "Shtó zná-chit «kó-fe»",
            "glossEs": "¿Qué significa «café»? (pregunta por el significado)",
            "audioUrl": "/audio/corpus/conv-tile-39.mp3"
          },
          {
            "textRu": "Как вы говори́те по-ру́сски?",
            "pronEs": "Kak vy ga-va-rí-tie pa-rús-ki",
            "glossEs": "¿Cómo habla usted en ruso?",
            "audioUrl": "/audio/corpus/conv-tile-40.mp3"
          }
        ],
        "tipEs": "«Как сказа́ть …?» = ¿cómo se dice…? y «Что зна́чит …?» = ¿qué significa…? No son intercambiables.",
        "audioUrl": "/audio/corpus/conv-u2-b4.mp3"
      }
    ],
    "listenRespond": [
      {
        "id": "conv-u2-lr1",
        "promptAudioId": "conv-u2-lr1-q",
        "promptSpeaker": "female_studio",
        "promptRu": "Ско́лько сто́ит биле́т?",
        "promptPronEs": "Skól-ka stó-it bi-lét?",
        "promptEs": "Escucha: alguien pregunta el precio de un billete.",
        "promptAudioUrl": "/audio/corpus/conv-u2-lr1-q.mp3",
        "modelReplyAudioId": "conv-u2-lr1-a",
        "modelReplySpeaker": "male_studio",
        "modelReplyRu": "Два́дцать рубле́й.",
        "modelReplyPronEs": "Dvá-tsat rub-léi.",
        "modelReplyEs": "Veinte rublos.",
        "modelReplyAudioUrl": "/audio/corpus/conv-u2-lr1-a.mp3",
        "hintEs": "Responde con el precio: «Два́дцать рубле́й» (el sustantivo va en genitivo plural)."
      },
      {
        "id": "conv-u2-lr2",
        "promptAudioId": "conv-u2-lr2-q",
        "promptSpeaker": "male_studio",
        "promptRu": "Как сказа́ть «спаси́бо» по-ру́сски?",
        "promptPronEs": "Kak ska-zát «spa-sí-ba» pa-rús-ki?",
        "promptEs": "Escucha: un turista pregunta cómo se dice «gracias» en ruso.",
        "promptAudioUrl": "/audio/corpus/conv-u2-lr2-q.mp3",
        "modelReplyAudioId": "conv-u2-lr2-a",
        "modelReplySpeaker": "female_studio",
        "modelReplyRu": "Э́то «спаси́бо». Спаси́бо!",
        "modelReplyPronEs": "É-ta «spa-sí-ba». Spa-sí-ba!",
        "modelReplyEs": "Eso es «gracias». ¡Gracias!",
        "modelReplyAudioUrl": "/audio/corpus/conv-u2-lr2-a.mp3",
        "hintEs": "Repite la palabra en ruso y después enlázala con el equivalente: «Э́то «спаси́бо»»."
      },
      {
        "id": "conv-u2-lr3",
        "promptAudioId": "conv-u2-lr3-q",
        "promptSpeaker": "female_studio",
        "promptRu": "Где вокза́л?",
        "promptPronEs": "Gdié vag-zál?",
        "promptEs": "Escucha: una mujer te pregunta dónde está la estación.",
        "promptAudioUrl": "/audio/corpus/conv-u2-lr3-q.mp3",
        "modelReplyAudioId": "conv-u2-lr3-a",
        "modelReplySpeaker": "male_studio",
        "modelReplyRu": "Напра́во, там, на углу́.",
        "modelReplyPronEs": "Na-prá-va, tam, na ug-lú.",
        "modelReplyEs": "A la derecha, allí, en la esquina.",
        "modelReplyAudioUrl": "/audio/corpus/conv-u2-lr3-a.mp3",
        "hintEs": "Indica la dirección y el lugar: «Напра́во, там, на углу́»."
      }
    ]
  },
  {
    "id": "conv-u3",
    "order": 3,
    "titleEs": "Hablar de tu vida y rutina",
    "subtitleEs": "Dónde vives, a qué te dedicas, qué te gusta y cómo es tu día.",
    "goalEs": "Al terminar la unidad puedes decir dónde vives, dónde trabajas, de dónde eres, qué te gusta y qué haces cada día, y decir que hablas un poco de ruso.",
    "dialogue": [
      {
        "id": "conv-u3-d1",
        "speaker": "female_studio",
        "speakerName": "А́нна",
        "speakerNameEs": "Anna",
        "textRu": "Я живу́ в Мадри́де, но рабо́таю в о́фисе.",
        "pronEs": "Ya zhi-vú v ma-drí-de, no ra-bó-ta-yu v ó-fi-se.",
        "translationEs": "Vivo en Madrid, pero trabajo en una oficina.",
        "noteEs": "«Но» = «pero». «Рабо́таю» = «trabajo» (de forma regular).",
        "audioUrl": "/audio/corpus/conv-u3-d1.mp3"
      },
      {
        "id": "conv-u3-d2",
        "speaker": "male_studio",
        "speakerName": "Макси́м",
        "speakerNameEs": "Maksim",
        "textRu": "А я живу́ в Москве́. Я рабо́таю в шко́ле. Ты из Мадри́да?",
        "pronEs": "A ya zhi-vú v ma-skvé. Ya ra-bó-ta-yu v shkó-le. Tɨ iz ma-drí-da?",
        "translationEs": "Y yo vivo en Moscú. Trabajo en una escuela. ¿Eres de Madrid?",
        "noteEs": "«Ты» es «tú» (informal) y «Вы» es «usted» o el plural «usted(es)». Aquí pasan a tutearse («ты») como ya conocidos.",
        "audioUrl": "/audio/corpus/conv-u3-d2.mp3"
      },
      {
        "id": "conv-u3-d3",
        "speaker": "female_studio",
        "speakerName": "А́нна",
        "speakerNameEs": "Anna",
        "textRu": "Да, я испа́нка. Я немно́го говорю́ по-ру́сски.",
        "pronEs": "Da, ya is-pán-ka. Ya nim-nó-ga ga-va-riú pa-rús-ki.",
        "translationEs": "Sí, soy española. Hablo un poco de ruso.",
        "noteEs": "«Я немно́го говорю́ по-ру́сски» se usa al principio, cuando tu nivel es bajo.",
        "audioUrl": "/audio/corpus/conv-u3-d3.mp3"
      },
      {
        "id": "conv-u3-d4",
        "speaker": "male_studio",
        "speakerName": "Макси́м",
        "speakerNameEs": "Maksim",
        "textRu": "Отли́чно! Мне нра́вится ру́сский язы́к.",
        "pronEs": "At-líchna! Mne nrá-vi-tsa rús-ki ya-zýk.",
        "translationEs": "¡Genial! Me gusta el idioma ruso.",
        "noteEs": "«Мне нра́вится» = «me gusta». Con varios sustantivos: «Мне нра́вятся ру́сские слова́».",
        "audioUrl": "/audio/corpus/conv-u3-d4.mp3"
      },
      {
        "id": "conv-u3-d5",
        "speaker": "female_studio",
        "speakerName": "А́нна",
        "speakerNameEs": "Anna",
        "textRu": "Мне то́же нра́вится. У́тром я пью ко́фе, а ве́чером чита́ю кни́гу.",
        "pronEs": "Mne tó-zhe nrá-vi-tsa. Ú-tram ya piú kó-fe, a vé-chi-ram chi-tá-yu kní-gu.",
        "translationEs": "A mí también me gusta. Por la mañana bebo café y por la tarde leo un libro.",
        "noteEs": "«У́тром», «днём», «ве́чером», «но́чью» son adverbios de tiempo: no se declinan.",
        "audioUrl": "/audio/corpus/conv-u3-d5.mp3"
      },
      {
        "id": "conv-u3-d6",
        "speaker": "male_studio",
        "speakerName": "Макси́м",
        "speakerNameEs": "Maksim",
        "textRu": "Интере́сно! У меня́ есть биле́т в теа́тр на суббо́ту.",
        "pronEs": "In-ti-riés-na! U mi-niá yest bi-lét v ti-átr na sub-bó-tu.",
        "translationEs": "¡Interesante! Tengo una entrada de teatro para el sábado.",
        "noteEs": "«На суббо́ту» = «para el sábado»: la preposición «на» + acusativo marca el día.",
        "audioUrl": "/audio/corpus/conv-u3-d6.mp3"
      }
    ],
    "chunks": [
      {
        "id": "conv-u3-c1",
        "voice": "female_studio",
        "textRu": "Я живу́ в …",
        "pronEs": "Ya zhi-vú v",
        "meaningEs": "Vivo en …",
        "usageEs": "El nombre de la ciudad va sin artículo: «я живу́ в Мадри́де». También sirve para el barrio o el distrito.",
        "audioUrl": "/audio/corpus/conv-u3-c1.mp3"
      },
      {
        "id": "conv-u3-c2",
        "voice": "male_studio",
        "textRu": "Я рабо́таю в …",
        "pronEs": "Ya ra-bó-ta-yu v",
        "meaningEs": "Trabajo en …",
        "usageEs": "Para el lugar de trabajo. La profesión va con «я рабо́таю учи́телем» o «я рабо́таю врачо́м».",
        "audioUrl": "/audio/corpus/conv-u3-c2.mp3"
      },
      {
        "id": "conv-u3-c3",
        "voice": "female_studio",
        "textRu": "Я из …",
        "pronEs": "Ya iz",
        "meaningEs": "Soy de …",
        "usageEs": "Para el país o la ciudad de origen. Con un país: «Я из Испа́нии» (con genitivo).",
        "audioUrl": "/audio/corpus/conv-u3-c3.mp3"
      },
      {
        "id": "conv-u3-c4",
        "voice": "male_studio",
        "textRu": "Мне нра́вится …",
        "pronEs": "Mne nrá-vi-tsa",
        "meaningEs": "Me gusta …",
        "usageEs": "El sustantivo va en Nominativo singular: «Мне нра́вится э́тот го́род». Con varios: «Мне нра́вятся му́зыка и кино́».",
        "audioUrl": "/audio/corpus/conv-u3-c4.mp3"
      },
      {
        "id": "conv-u3-c5",
        "voice": "female_studio",
        "textRu": "Я немно́го говорю́ по-ру́сски",
        "pronEs": "Ya nim-nó-ga ga-va-riú pa-rús-ki",
        "meaningEs": "Hablo un poco de ruso",
        "usageEs": "Cuando tu nivel es bajo. Si eres avanzado: «Я хорошо́ говорю́ по-ру́сски».",
        "audioUrl": "/audio/corpus/conv-u3-c5.mp3"
      },
      {
        "id": "conv-u3-c6",
        "voice": "male_studio",
        "textRu": "Ка́ждый день я …",
        "pronEs": "Kázh-dɨi dien ya",
        "meaningEs": "Cada día yo …",
        "usageEs": "Marca una rutina o un hábito. El verbo va en presente: «Ка́ждый день я пью ко́фе».",
        "audioUrl": "/audio/corpus/conv-u3-c6.mp3"
      }
    ],
    "builderChallenges": [
      {
        "id": "conv-u3-b1",
        "voice": "female_studio",
        "promptEs": "Di dónde vives.",
        "targetRu": "Я живу́ в Мадри́де.",
        "pronEs": "Ya zhi-vú v ma-drí-de.",
        "correctTiles": [
          {
            "textRu": "Я",
            "pronEs": "ya",
            "glossEs": "yo",
            "audioUrl": "/audio/corpus/conv-tile-11.mp3"
          },
          {
            "textRu": "живу́",
            "pronEs": "zhi-vú",
            "glossEs": "vivo",
            "audioUrl": "/audio/corpus/conv-tile-41.mp3"
          },
          {
            "textRu": "в",
            "pronEs": "v",
            "glossEs": "en",
            "audioUrl": "/audio/corpus/conv-tile-42.mp3"
          },
          {
            "textRu": "Мадри́де.",
            "pronEs": "ma-drí-de",
            "glossEs": "Madrid",
            "audioUrl": "/audio/corpus/conv-tile-43.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Я из Мадри́да.",
            "pronEs": "Ya iz ma-drí-da",
            "glossEs": "«Yo soy de Madrid» (el origen, no dónde vives)",
            "audioUrl": "/audio/corpus/conv-tile-44.mp3"
          },
          {
            "textRu": "Я живу́ в о́фисе.",
            "pronEs": "Ya zhi-vú v ó-fi-se",
            "glossEs": "«Vivo en una oficina»",
            "audioUrl": "/audio/corpus/conv-tile-45.mp3"
          }
        ],
        "tipEs": "«Живу́» = vivo (lugar donde estás), «из» = soy de (procedencia). La ciudad tras «в» va en preposicional: Мадри́де.",
        "audioUrl": "/audio/corpus/conv-u3-b1.mp3"
      },
      {
        "id": "conv-u3-b2",
        "voice": "male_studio",
        "promptEs": "Di de qué país eres.",
        "targetRu": "Я из Испа́нии.",
        "pronEs": "Ya iz is-pá-nii.",
        "correctTiles": [
          {
            "textRu": "Я",
            "pronEs": "ya",
            "glossEs": "yo",
            "audioUrl": "/audio/corpus/conv-tile-46.mp3"
          },
          {
            "textRu": "из",
            "pronEs": "iz",
            "glossEs": "de (origen)",
            "audioUrl": "/audio/corpus/conv-tile-47.mp3"
          },
          {
            "textRu": "Испа́нии.",
            "pronEs": "is-pá-nii",
            "glossEs": "de España",
            "audioUrl": "/audio/corpus/conv-tile-48.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Я в Испа́нии.",
            "pronEs": "Ya v is-pá-nii",
            "glossEs": "«Estoy en España»",
            "audioUrl": "/audio/corpus/conv-tile-49.mp3"
          },
          {
            "textRu": "Я живу́ в Испа́нии.",
            "pronEs": "Ya zhi-vú v is-pá-nii",
            "glossEs": "«Vivo en España»",
            "audioUrl": "/audio/corpus/conv-tile-50.mp3"
          }
        ],
        "tipEs": "El país tras «из» va en genitivo y termina en «-ии»: Испа́нии.",
        "audioUrl": "/audio/corpus/conv-u3-b2.mp3"
      },
      {
        "id": "conv-u3-b3",
        "voice": "female_studio",
        "promptEs": "Di una cosa que te gusta.",
        "targetRu": "Мне нра́вится му́зыка.",
        "pronEs": "Mne nrá-vi-tsa mú-zi-ka.",
        "correctTiles": [
          {
            "textRu": "Мне",
            "pronEs": "mne",
            "glossEs": "a mí (el que siente)",
            "audioUrl": "/audio/corpus/conv-tile-51.mp3"
          },
          {
            "textRu": "нра́вится",
            "pronEs": "nrá-vi-tsa",
            "glossEs": "gusta (verbo reflexivo)",
            "audioUrl": "/audio/corpus/conv-tile-52.mp3"
          },
          {
            "textRu": "му́зыка.",
            "pronEs": "mú-zi-ka",
            "glossEs": "música",
            "audioUrl": "/audio/corpus/conv-tile-53.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Мне нра́вятся му́зыка.",
            "pronEs": "Mne nrá-viat-sa mú-zi-ka",
            "glossEs": "el verbo en plural no encaja con un solo sustantivo",
            "audioUrl": "/audio/corpus/conv-tile-54.mp3"
          },
          {
            "textRu": "Я нра́вю му́зыку.",
            "pronEs": "Ya nrá-vliu mú-zi-ku",
            "glossEs": "«Yo gusto la música» (calco del español: en ruso el verbo es reflexivo)",
            "audioUrl": "/audio/corpus/conv-tile-55.mp3"
          }
        ],
        "tipEs": "Con «мне нра́вится» el sustantivo va en Nominativo y en singular. «Me gusta el vino» = «Мне нра́вится вино́», no «Мне нра́вится ви́на».",
        "audioUrl": "/audio/corpus/conv-u3-b3.mp3"
      },
      {
        "id": "conv-u3-b4",
        "voice": "male_studio",
        "promptEs": "Di qué haces por la mañana.",
        "targetRu": "У́тром я пью ко́фе.",
        "pronEs": "Ú-tram ya piú kó-fe.",
        "correctTiles": [
          {
            "textRu": "У́тром",
            "pronEs": "ú-tram",
            "glossEs": "por la mañana",
            "audioUrl": "/audio/corpus/conv-tile-56.mp3"
          },
          {
            "textRu": "я",
            "pronEs": "ya",
            "glossEs": "yo",
            "audioUrl": "/audio/corpus/conv-tile-46.mp3"
          },
          {
            "textRu": "пью",
            "pronEs": "piú",
            "glossEs": "bebo",
            "audioUrl": "/audio/corpus/conv-tile-57.mp3"
          },
          {
            "textRu": "ко́фе.",
            "pronEs": "kó-fe",
            "glossEs": "café",
            "audioUrl": "/audio/corpus/conv-tile-37.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Ве́чером я чита́ю кни́гу.",
            "pronEs": "Vé-chi-ram ya chi-tá-yu kní-gu",
            "glossEs": "«Por la tarde leo un libro» (otra rutina)",
            "audioUrl": "/audio/corpus/conv-tile-58.mp3"
          },
          {
            "textRu": "Я пью ко́фе у́тром.",
            "pronEs": "Ya piú kó-fe ú-tram",
            "glossEs": "el mismo contenido en otro orden",
            "audioUrl": "/audio/corpus/conv-tile-59.mp3"
          }
        ],
        "tipEs": "El orden neutro (sujeto + verbo antes del adverbio) también existe: «Я пью ко́фе у́тром» se entiende, pero enfatiza menos el momento del día.",
        "audioUrl": "/audio/corpus/conv-u3-b4.mp3"
      }
    ],
    "listenRespond": [
      {
        "id": "conv-u3-lr1",
        "promptAudioId": "conv-u3-lr1-q",
        "promptSpeaker": "female_studio",
        "promptRu": "Отку́да ты?",
        "promptPronEs": "At-kú-da tɨ?",
        "promptEs": "Escucha: te preguntan de dónde eres.",
        "promptAudioUrl": "/audio/corpus/conv-u3-lr1-q.mp3",
        "modelReplyAudioId": "conv-u3-lr1-a",
        "modelReplySpeaker": "male_studio",
        "modelReplyRu": "Я из Москвы́, но живу́ в Петербу́рге.",
        "modelReplyPronEs": "Ya iz mask-vý, no zhi-vú v pi-tir-búr-ge.",
        "modelReplyEs": "Soy de Moscú, pero vivo en San Petersburgo.",
        "modelReplyAudioUrl": "/audio/corpus/conv-u3-lr1-a.mp3",
        "hintEs": "Distingue «Я из …» (soy de) de «Я живу́ в …» (vivo en): son dos respuestas distintas."
      },
      {
        "id": "conv-u3-lr2",
        "promptAudioId": "conv-u3-lr2-q",
        "promptSpeaker": "male_studio",
        "promptRu": "Что ты де́лаешь по вечера́м?",
        "promptPronEs": "Shtó tɨ dé-la-yesh pa vi-chi-rám?",
        "promptEs": "Escucha: te preguntan qué haces por las tardes.",
        "promptAudioUrl": "/audio/corpus/conv-u3-lr2-q.mp3",
        "modelReplyAudioId": "conv-u3-lr2-a",
        "modelReplySpeaker": "female_studio",
        "modelReplyRu": "Я чита́ю кни́гу и слу́шаю му́зыку.",
        "modelReplyPronEs": "Ya chi-tá-yu kní-gu i slú-sha-yu mú-zi-ku.",
        "modelReplyEs": "Leo un libro y escucho música.",
        "modelReplyAudioUrl": "/audio/corpus/conv-u3-lr2-a.mp3",
        "hintEs": "Contesta con dos actividades en presente: «Я чита́ю … и слу́шаю …»."
      },
      {
        "id": "conv-u3-lr3",
        "promptAudioId": "conv-u3-lr3-q",
        "promptSpeaker": "female_studio",
        "promptRu": "Ты говори́шь по-ру́сски?",
        "promptPronEs": "Tɨ ga-va-rísh pa-rús-ki?",
        "promptEs": "Escucha: te preguntan si hablas ruso.",
        "promptAudioUrl": "/audio/corpus/conv-u3-lr3-q.mp3",
        "modelReplyAudioId": "conv-u3-lr3-a",
        "modelReplySpeaker": "male_studio",
        "modelReplyRu": "Да, немно́го. Я говорю́ по-ру́сски ка́ждый день.",
        "modelReplyPronEs": "Da, nim-nó-ga. Ya ga-va-riú pa-rús-ki kázh-dɨi dien.",
        "modelReplyEs": "Sí, un poco. Hablo ruso todos los días.",
        "modelReplyAudioUrl": "/audio/corpus/conv-u3-lr3-a.mp3",
        "hintEs": "Empieza con «Да, немно́го» y añade lo que haces todos los días."
      }
    ]
  },
  {
    "id": "conv-u4",
    "order": 4,
    "titleEs": "Pedir cosas y reaccionar",
    "subtitleEs": "Pedir en un café o en una tienda, agradecer y responder con naturalidad.",
    "goalEs": "Al terminar la unidad puedes pedir un café o un té con educación, agradecer, decir que no quieres nada más y reaccionar con «коне́чно», «отли́чно», «пра́вда», «жаль» o «договори́лись».",
    "dialogue": [
      {
        "id": "conv-u4-d1",
        "speaker": "female_studio",
        "speakerName": "А́нна",
        "speakerNameEs": "Anna",
        "textRu": "Прости́те, мо́жно ко́фе, пожа́луйста?",
        "pronEs": "Pra-stí-tie, mó-zhna kó-fe, pa-zhá-lus-ta?",
        "translationEs": "Perdone, ¿me da un café, por favor?",
        "noteEs": "«Мо́жно …, пожа́луйста?» es la forma más educada de pedir en un café.",
        "audioUrl": "/audio/corpus/conv-u4-d1.mp3"
      },
      {
        "id": "conv-u4-d2",
        "speaker": "male_studio",
        "speakerName": "Макси́м",
        "speakerNameEs": "Maksim",
        "textRu": "Коне́чно! С молоко́м и́ли без?",
        "pronEs": "Ka-niésh-na! S ma-la-kóm í-li bes?",
        "translationEs": "¡Claro! ¿Con leche o solo?",
        "noteEs": "«С молоко́м» = «con leche»: la preposición «с» + instrumental; «и́ли без» = «o sin (leche)».",
        "audioUrl": "/audio/corpus/conv-u4-d2.mp3"
      },
      {
        "id": "conv-u4-d3",
        "speaker": "female_studio",
        "speakerName": "А́нна",
        "speakerNameEs": "Anna",
        "textRu": "С молоко́м, пожа́луйста. Спаси́бо!",
        "pronEs": "S ma-la-kóm, pa-zhá-lus-ta. Spa-sí-ba!",
        "translationEs": "Con leche, por favor. ¡Gracias!",
        "noteEs": "«С молоко́м, пожа́луйста» = «con leche, por favor». «Спаси́бо» = «gracias».",
        "audioUrl": "/audio/corpus/conv-u4-d3.mp3"
      },
      {
        "id": "conv-u4-d4",
        "speaker": "male_studio",
        "speakerName": "Макси́м",
        "speakerNameEs": "Maksim",
        "textRu": "Пожа́луйста. Вам ещё что́-нибудь?",
        "pronEs": "Pa-zhá-lus-ta. Vam yish-chó shtó-ni-bud?",
        "translationEs": "De nada (aquí tiene). ¿Algo más?",
        "noteEs": "«Вам ещё что́-нибудь?» = «¿algo más?» (formal).",
        "audioUrl": "/audio/corpus/conv-u4-d4.mp3"
      },
      {
        "id": "conv-u4-d5",
        "speaker": "female_studio",
        "speakerName": "А́нна",
        "speakerNameEs": "Anna",
        "textRu": "Нет, спаси́бо, э́то всё. Мне пора́ идти́.",
        "pronEs": "Net, spa-sí-ba, é-ta fsió. Mni pa-rá i-tí.",
        "translationEs": "No, gracias, eso es todo. Me tengo que ir.",
        "noteEs": "«Мне пора́ (идти́)» = «es hora de irme / me tengo que ir». «Э́то всё» = «eso es todo».",
        "audioUrl": "/audio/corpus/conv-u4-d5.mp3"
      },
      {
        "id": "conv-u4-d6",
        "speaker": "male_studio",
        "speakerName": "Макси́м",
        "speakerNameEs": "Maksim",
        "textRu": "Не́ за что! Отли́чно, до встре́чи!",
        "pronEs": "Nié-za-shta! At-líchna, da fstré-chi!",
        "translationEs": "¡De nada! ¡Genial, nos vemos!",
        "noteEs": "«Не́ за что» = «de nada», la respuesta al «спаси́бо».",
        "audioUrl": "/audio/corpus/conv-u4-d6.mp3"
      }
    ],
    "chunks": [
      {
        "id": "conv-u4-c1",
        "voice": "female_studio",
        "textRu": "Мо́жно …, пожа́луйста?",
        "pronEs": "Mó-zhna …, pa-zhá-lus-ta?",
        "meaningEs": "¿Me permite…?, por favor",
        "usageEs": "En cafés, tiendas y restaurantes: «Мо́жно меню́, пожа́луйста?» (¿me trae la carta, por favor?).",
        "audioUrl": "/audio/corpus/conv-u4-c1.mp3"
      },
      {
        "id": "conv-u4-c2",
        "voice": "male_studio",
        "textRu": "Я хочу́ …",
        "pronEs": "Ya ja-chú …",
        "meaningEs": "Quiero …",
        "usageEs": "Para pedir algo: «Я хочу́ чай». El sustantivo va en acusativo: «Я хочу́ ко́фе».",
        "audioUrl": "/audio/corpus/conv-u4-c2.mp3"
      },
      {
        "id": "conv-u4-c3",
        "voice": "female_studio",
        "textRu": "Спаси́бо! / Пожа́луйста!",
        "pronEs": "Spa-sí-ba! / Pa-zhá-lus-ta!",
        "meaningEs": "¡Gracias! / ¡De nada! (o «por favor»)",
        "usageEs": "«Спаси́бо» agradece; «пожа́луйста» significa «por favor» y también «de nada» cuando respondes a «спаси́бо».",
        "audioUrl": "/audio/corpus/conv-u4-c3.mp3"
      },
      {
        "id": "conv-u4-c4",
        "voice": "male_studio",
        "textRu": "Коне́чно! / Отли́чно!",
        "pronEs": "Ka-niésh-na! / At-líchna!",
        "meaningEs": "¡Claro! / ¡Genial!",
        "usageEs": "Respuestas naturales para aceptar: «Коне́чно, коне́чно!». «Отли́чно» es más entusiasta.",
        "audioUrl": "/audio/corpus/conv-u4-c4.mp3"
      },
      {
        "id": "conv-u4-c5",
        "voice": "female_studio",
        "textRu": "Пра́вда?",
        "pronEs": "Práv-da?",
        "meaningEs": "¿De verdad? ¿En serio?",
        "usageEs": "Para mostrar sorpresa o para pedir que te repitan: «Пра́вда?»",
        "audioUrl": "/audio/corpus/conv-u4-c5.mp3"
      },
      {
        "id": "conv-u4-c6",
        "voice": "male_studio",
        "textRu": "Договори́лись! / Жаль, что …",
        "pronEs": "Da-ga-va-rí-lis! / Zhal, shtó …",
        "meaningEs": "¡Acordado! / ¡Qué lástima que…!",
        "usageEs": "«Договори́лись» = «¡hecho!», se cierra un acuerdo. «Жаль, что …» se usa para lamentar: «Жаль, что нет вре́мени».",
        "audioUrl": "/audio/corpus/conv-u4-c6.mp3"
      }
    ],
    "builderChallenges": [
      {
        "id": "conv-u4-b1",
        "voice": "female_studio",
        "promptEs": "Pide un café con educación en un bar.",
        "targetRu": "Мо́жно ко́фе, пожа́луйста?",
        "pronEs": "Mó-zhna kó-fe, pa-zhá-lus-ta?",
        "correctTiles": [
          {
            "textRu": "Мо́жно",
            "pronEs": "mó-zhna",
            "glossEs": "¿se puede / me permite?",
            "audioUrl": "/audio/corpus/conv-tile-60.mp3"
          },
          {
            "textRu": "ко́фе,",
            "pronEs": "kó-fe",
            "glossEs": "café",
            "audioUrl": "/audio/corpus/conv-tile-61.mp3"
          },
          {
            "textRu": "пожа́луйста?",
            "pronEs": "pa-zhá-lus-ta",
            "glossEs": "por favor",
            "audioUrl": "/audio/corpus/conv-tile-32.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Я хочу́ ко́фе.",
            "pronEs": "Ya ja-chú kó-fe",
            "glossEs": "«Quiero café» (más directo; la forma más educada lleva «мо́жно»)",
            "audioUrl": "/audio/corpus/conv-comb-01.mp3"
          },
          {
            "textRu": "Ко́фе, пожа́луйста!",
            "pronEs": "Kó-fe, pa-zhá-lus-ta",
            "glossEs": "sin «мо́жно» suena a orden en algunos contextos",
            "audioUrl": "/audio/corpus/conv-tile-62.mp3"
          }
        ],
        "tipEs": "«Мо́жно …, пожа́луйста?» es la forma más educada; «Я хочу́ …» es directa y también correcta.",
        "audioUrl": "/audio/corpus/conv-u4-b1.mp3"
      },
      {
        "id": "conv-u4-b2",
        "voice": "male_studio",
        "promptEs": "Di que quieres té.",
        "targetRu": "Я хочу́ чай.",
        "pronEs": "Ya ja-chú chai.",
        "correctTiles": [
          {
            "textRu": "Я",
            "pronEs": "ya",
            "glossEs": "yo",
            "audioUrl": "/audio/corpus/conv-tile-46.mp3"
          },
          {
            "textRu": "хочу́",
            "pronEs": "ja-chú",
            "glossEs": "quiero",
            "audioUrl": "/audio/corpus/conv-tile-63.mp3"
          },
          {
            "textRu": "чай.",
            "pronEs": "chai",
            "glossEs": "té",
            "audioUrl": "/audio/corpus/conv-tile-64.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Я хочу́ ча́ем.",
            "pronEs": "Ya ja-chú chá-yem",
            "glossEs": "error de caso: «ча́ем» es instrumental («con té»), aquí hace falta acusativo",
            "audioUrl": "/audio/corpus/conv-tile-65.mp3"
          },
          {
            "textRu": "Мо́жно чай?",
            "pronEs": "Mó-zhna chai",
            "glossEs": "«¿se puede un té?» (pregunta, no petición)",
            "audioUrl": "/audio/corpus/conv-tile-66.mp3"
          }
        ],
        "tipEs": "Con «хочу́» usamos acusativo («чай»); el partitivo «ча́ю» también existe en ruso coloquial («algo de té»).",
        "audioUrl": "/audio/corpus/conv-u4-b2.mp3"
      },
      {
        "id": "conv-u4-b3",
        "voice": "female_studio",
        "promptEs": "Agradece y di que no quieres nada más.",
        "targetRu": "Спаси́бо, э́то всё.",
        "pronEs": "Spa-sí-ba, é-ta fsió.",
        "correctTiles": [
          {
            "textRu": "Спаси́бо,",
            "pronEs": "spa-sí-ba",
            "glossEs": "gracias",
            "audioUrl": "/audio/corpus/conv-tile-67.mp3"
          },
          {
            "textRu": "э́то",
            "pronEs": "é-ta",
            "glossEs": "eso",
            "audioUrl": "/audio/corpus/conv-tile-23.mp3"
          },
          {
            "textRu": "всё.",
            "pronEs": "fsió",
            "glossEs": "todo",
            "audioUrl": "/audio/corpus/conv-tile-68.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Пожа́луйста, спаси́бо!",
            "pronEs": "Pa-zhá-lus-ta, spa-sí-ba",
            "glossEs": "orden invertido: en ruso se agradece primero",
            "audioUrl": "/audio/corpus/conv-tile-69.mp3"
          },
          {
            "textRu": "Не́ за что, спаси́бо.",
            "pronEs": "Nié-za-shta, spa-sí-ba",
            "glossEs": "«de nada» responde a un agradecimiento, no se combina así.",
            "audioUrl": "/audio/corpus/conv-tile-70.mp3"
          }
        ],
        "tipEs": "En ruso el orden es «gracias» y después «eso es todo», no al revés.",
        "audioUrl": "/audio/corpus/conv-u4-b3.mp3"
      },
      {
        "id": "conv-u4-b4",
        "voice": "male_studio",
        "promptEs": "Acepta con entusiasmo y confirma el acuerdo.",
        "targetRu": "Отли́чно, договори́лись, до свида́ния!",
        "pronEs": "At-líchna, da-ga-va-rí-lis, da svi-dá-nia!",
        "correctTiles": [
          {
            "textRu": "Отли́чно,",
            "pronEs": "at-líchna",
            "glossEs": "¡genial!",
            "audioUrl": "/audio/corpus/conv-tile-71.mp3"
          },
          {
            "textRu": "договори́лись,",
            "pronEs": "da-ga-va-rí-lis",
            "glossEs": "¡acordado!",
            "audioUrl": "/audio/corpus/conv-tile-72.mp3"
          },
          {
            "textRu": "до свида́ния!",
            "pronEs": "da svi-dá-nia",
            "glossEs": "hasta luego",
            "audioUrl": "/audio/corpus/conv-tile-19.mp3"
          }
        ],
        "distractorTiles": [
          {
            "textRu": "Коне́чно, договори́лись!",
            "pronEs": "Ka-niésh-na, da-ga-va-rí-lis",
            "glossEs": "«claro» también vale, pero no expresa el entusiasmo de «отли́чно»",
            "audioUrl": "/audio/corpus/conv-tile-73.mp3"
          },
          {
            "textRu": "Жаль, до свида́ния!",
            "pronEs": "Zhal, da svi-dá-nia",
            "glossEs": "«¡Qué lástima!» no encaja al aceptar algo",
            "audioUrl": "/audio/corpus/conv-tile-74.mp3"
          }
        ],
        "tipEs": "«Договори́лись» va en pasado plural reflexivo: da-ga-va-rí-lis («quedamos en ello»).",
        "audioUrl": "/audio/corpus/conv-u4-b4.mp3"
      }
    ],
    "listenRespond": [
      {
        "id": "conv-u4-lr1",
        "promptAudioId": "conv-u4-lr1-q",
        "promptSpeaker": "female_studio",
        "promptRu": "Прости́те, мо́жно чай, пожа́луйста?",
        "promptPronEs": "Pra-stí-tie, mó-zhna chai, pa-zhá-lus-ta?",
        "promptEs": "Escucha: alguien pide un té en un bar.",
        "promptAudioUrl": "/audio/corpus/conv-u4-lr1-q.mp3",
        "modelReplyAudioId": "conv-u4-lr1-a",
        "modelReplySpeaker": "male_studio",
        "modelReplyRu": "Коне́чно! С лимо́ном и́ли без?",
        "modelReplyPronEs": "Ka-niésh-na! S li-mó-nam í-li bes?",
        "modelReplyEs": "¡Claro! ¿Con limón o solo?",
        "modelReplyAudioUrl": "/audio/corpus/conv-u4-lr1-a.mp3",
        "hintEs": "Responde con «Коне́чно!» y pregunta: «С лимо́ном и́ли без?»"
      },
      {
        "id": "conv-u4-lr2",
        "promptAudioId": "conv-u4-lr2-q",
        "promptSpeaker": "male_studio",
        "promptRu": "Вам ещё что́-нибудь?",
        "promptPronEs": "Vam yish-chó shtó-ni-bud?",
        "promptEs": "Escucha: el camarero te pregunta si quieres algo más.",
        "promptAudioUrl": "/audio/corpus/conv-u4-lr2-q.mp3",
        "modelReplyAudioId": "conv-u4-lr2-a",
        "modelReplySpeaker": "female_studio",
        "modelReplyRu": "Нет, спаси́бо, э́то всё.",
        "modelReplyPronEs": "Net, spa-sí-ba, é-ta fsió.",
        "modelReplyEs": "No, gracias, eso es todo.",
        "modelReplyAudioUrl": "/audio/corpus/conv-u4-lr2-a.mp3",
        "hintEs": "Di que no quieres nada más: «Нет, спаси́бо, э́то всё»."
      },
      {
        "id": "conv-u4-lr3",
        "promptAudioId": "conv-u4-lr3-q",
        "promptSpeaker": "female_studio",
        "promptRu": "Спаси́бо! Бы́ло о́чень вку́сно.",
        "promptPronEs": "Spa-sí-ba! Bý-la ó-chin fkús-na.",
        "promptEs": "Escucha: alguien te agradece y dice que estaba muy bueno.",
        "promptAudioUrl": "/audio/corpus/conv-u4-lr3-q.mp3",
        "modelReplyAudioId": "conv-u4-lr3-a",
        "modelReplySpeaker": "male_studio",
        "modelReplyRu": "Не́ за что! Приходи́те ещё!",
        "modelReplyPronEs": "Nié-za-shta! Pri-ja-dí-tie yish-chó!",
        "modelReplyEs": "¡De nada! ¡Venga otra vez!",
        "modelReplyAudioUrl": "/audio/corpus/conv-u4-lr3-a.mp3",
        "hintEs": "Responde «Не́ за что!» e invita a volver: «Приходи́те ещё!»"
      }
    ]
  }
];

export const CONVERSATION_COMBINATOR: CombinatorStem[] = [
  {
    "id": "comb-want",
    "textRu": "Я хочу́ …",
    "pronEs": "Ya ja-chú …",
    "meaningEs": "Quiero …",
    "endings": [
      {
        "id": "comb-want-e1",
        "endingRu": "ко́фе",
        "endingPronEs": "kó-fe",
        "endingEs": "café",
        "fullId": "conv-comb-01",
        "voice": "female_studio",
        "fullTextRu": "Я хочу́ ко́фе.",
        "fullPronEs": "Ya ja-chú kó-fe",
        "fullTranslationEs": "Quiero café.",
        "audioUrl": "/audio/corpus/conv-comb-01.mp3"
      },
      {
        "id": "comb-want-e2",
        "endingRu": "чай",
        "endingPronEs": "chai",
        "endingEs": "té",
        "fullId": "conv-comb-02",
        "voice": "male_studio",
        "fullTextRu": "Я хочу́ чай.",
        "fullPronEs": "Ya ja-chú chai",
        "fullTranslationEs": "Quiero té.",
        "audioUrl": "/audio/corpus/conv-comb-02.mp3"
      },
      {
        "id": "comb-want-e3",
        "endingRu": "во́ду",
        "endingPronEs": "vó-du",
        "endingEs": "agua",
        "fullId": "conv-comb-03",
        "voice": "female_studio",
        "fullTextRu": "Я хочу́ во́ду.",
        "fullPronEs": "Ya ja-chú vó-du",
        "fullTranslationEs": "Quiero agua.",
        "audioUrl": "/audio/corpus/conv-comb-03.mp3"
      },
      {
        "id": "comb-want-e4",
        "endingRu": "говори́ть по-ру́сски",
        "endingPronEs": "ga-va-rít pa-rús-ki",
        "endingEs": "hablar ruso",
        "fullId": "conv-comb-04",
        "voice": "male_studio",
        "fullTextRu": "Я хочу́ говори́ть по-ру́сски.",
        "fullPronEs": "Ya ja-chú ga-va-rít pa-rús-ki",
        "fullTranslationEs": "Quiero hablar ruso.",
        "audioUrl": "/audio/corpus/conv-comb-04.mp3"
      }
    ]
  },
  {
    "id": "comb-like",
    "textRu": "Мне нра́вится …",
    "pronEs": "Mne nrá-vi-tsa …",
    "meaningEs": "Me gusta …",
    "endings": [
      {
        "id": "comb-like-e1",
        "endingRu": "э́тот го́род",
        "endingPronEs": "é-tat gó-rat",
        "endingEs": "esta ciudad",
        "fullId": "conv-comb-05",
        "voice": "female_studio",
        "fullTextRu": "Мне нра́вится э́тот го́род.",
        "fullPronEs": "Mne nrá-vi-tsa é-tat gó-rat",
        "fullTranslationEs": "Me gusta esta ciudad.",
        "audioUrl": "/audio/corpus/conv-comb-05.mp3"
      },
      {
        "id": "comb-like-e2",
        "endingRu": "му́зыка",
        "endingPronEs": "mú-zi-ka",
        "endingEs": "la música",
        "fullId": "conv-comb-06",
        "voice": "male_studio",
        "fullTextRu": "Мне нра́вится му́зыка.",
        "fullPronEs": "Mne nrá-vi-tsa mú-zi-ka",
        "fullTranslationEs": "Me gusta la música.",
        "audioUrl": "/audio/corpus/conv-comb-06.mp3"
      },
      {
        "id": "comb-like-e3",
        "endingRu": "ру́сский язы́к",
        "endingPronEs": "rús-ki ya-zýk",
        "endingEs": "el idioma ruso",
        "fullId": "conv-comb-07",
        "voice": "female_studio",
        "fullTextRu": "Мне нра́вится ру́сский язы́к.",
        "fullPronEs": "Mne nrá-vi-tsa rús-ki ya-zýk",
        "fullTranslationEs": "Me gusta el idioma ruso.",
        "audioUrl": "/audio/corpus/conv-comb-07.mp3"
      },
      {
        "id": "comb-like-e4",
        "endingRu": "ко́фе",
        "endingPronEs": "kó-fe",
        "endingEs": "el café",
        "fullId": "conv-comb-08",
        "voice": "male_studio",
        "fullTextRu": "Мне нра́вится ко́фе.",
        "fullPronEs": "Mne nrá-vi-tsa kó-fe",
        "fullTranslationEs": "Me gusta el café.",
        "audioUrl": "/audio/corpus/conv-comb-08.mp3"
      }
    ]
  },
  {
    "id": "comb-have",
    "textRu": "У меня́ есть …",
    "pronEs": "U mi-niá yest …",
    "meaningEs": "Tengo …",
    "endings": [
      {
        "id": "comb-have-e1",
        "endingRu": "вре́мя",
        "endingPronEs": "vré-mia",
        "endingEs": "tiempo",
        "fullId": "conv-comb-09",
        "voice": "female_studio",
        "fullTextRu": "У меня́ есть вре́мя.",
        "fullPronEs": "U mi-niá yest vré-mia",
        "fullTranslationEs": "Tengo tiempo.",
        "audioUrl": "/audio/corpus/conv-comb-09.mp3"
      },
      {
        "id": "comb-have-e2",
        "endingRu": "вопро́с",
        "endingPronEs": "va-prós",
        "endingEs": "una pregunta",
        "fullId": "conv-comb-10",
        "voice": "male_studio",
        "fullTextRu": "У меня́ есть вопро́с.",
        "fullPronEs": "U mi-niá yest va-prós",
        "fullTranslationEs": "Tengo una pregunta.",
        "audioUrl": "/audio/corpus/conv-comb-10.mp3"
      },
      {
        "id": "comb-have-e3",
        "endingRu": "друг",
        "endingPronEs": "druk",
        "endingEs": "un amigo",
        "fullId": "conv-comb-11",
        "voice": "female_studio",
        "fullTextRu": "У меня́ есть друг.",
        "fullPronEs": "U mi-niá yest druk",
        "fullTranslationEs": "Tengo un amigo.",
        "audioUrl": "/audio/corpus/conv-comb-11.mp3"
      },
      {
        "id": "comb-have-e4",
        "endingRu": "биле́т",
        "endingPronEs": "bi-lét",
        "endingEs": "un billete",
        "fullId": "conv-comb-12",
        "voice": "male_studio",
        "fullTextRu": "У меня́ есть биле́т.",
        "fullPronEs": "U mi-niá yest bi-lét",
        "fullTranslationEs": "Tengo un billete.",
        "audioUrl": "/audio/corpus/conv-comb-12.mp3"
      }
    ]
  },
  {
    "id": "comb-where",
    "textRu": "Где …?",
    "pronEs": "Gdié …?",
    "meaningEs": "¿Dónde está …?",
    "endings": [
      {
        "id": "comb-where-e1",
        "endingRu": "метро́",
        "endingPronEs": "mi-tró",
        "endingEs": "el metro",
        "fullId": "conv-comb-13",
        "voice": "female_studio",
        "fullTextRu": "Где метро́?",
        "fullPronEs": "Gdié mi-tró",
        "fullTranslationEs": "¿Dónde está el metro?",
        "audioUrl": "/audio/corpus/conv-comb-13.mp3"
      },
      {
        "id": "comb-where-e2",
        "endingRu": "туале́т",
        "endingPronEs": "tua-lét",
        "endingEs": "el baño",
        "fullId": "conv-comb-14",
        "voice": "male_studio",
        "fullTextRu": "Где туале́т?",
        "fullPronEs": "Gdié tua-lét",
        "fullTranslationEs": "¿Dónde está el baño?",
        "audioUrl": "/audio/corpus/conv-comb-14.mp3"
      },
      {
        "id": "comb-where-e3",
        "endingRu": "ка́сса",
        "endingPronEs": "kás-sa",
        "endingEs": "la caja",
        "fullId": "conv-comb-15",
        "voice": "female_studio",
        "fullTextRu": "Где ка́сса?",
        "fullPronEs": "Gdié kás-sa",
        "fullTranslationEs": "¿Dónde está la caja?",
        "audioUrl": "/audio/corpus/conv-comb-15.mp3"
      },
      {
        "id": "comb-where-e4",
        "endingRu": "вокза́л",
        "endingPronEs": "vag-zál",
        "endingEs": "la estación",
        "fullId": "conv-comb-16",
        "voice": "male_studio",
        "fullTextRu": "Где вокза́л?",
        "fullPronEs": "Gdié vag-zál",
        "fullTranslationEs": "¿Dónde está la estación?",
        "audioUrl": "/audio/corpus/conv-comb-16.mp3"
      }
    ]
  },
  {
    "id": "comb-can",
    "textRu": "Мо́жно …?",
    "pronEs": "Mó-zhna …?",
    "meaningEs": "¿Se puede …?",
    "endings": [
      {
        "id": "comb-can-e1",
        "endingRu": "ко́фе, пожа́луйста?",
        "endingPronEs": "kó-fe, pa-zhá-lus-ta?",
        "endingEs": "¿me da un café, por favor?",
        "fullId": "conv-comb-17",
        "voice": "female_studio",
        "fullTextRu": "Мо́жно ко́фе, пожа́луйста?",
        "fullPronEs": "Mó-zhna kó-fe, pa-zhá-lus-ta",
        "fullTranslationEs": "¿Me da un café, por favor?",
        "audioUrl": "/audio/corpus/conv-comb-17.mp3"
      },
      {
        "id": "comb-can-e2",
        "endingRu": "меню́, пожа́луйста?",
        "endingPronEs": "me-niú, pa-zhá-lus-ta?",
        "endingEs": "¿me trae la carta, por favor?",
        "fullId": "conv-comb-18",
        "voice": "male_studio",
        "fullTextRu": "Мо́жно меню́, пожа́луйста?",
        "fullPronEs": "Mó-zhna me-niú, pa-zhá-lus-ta",
        "fullTranslationEs": "¿Me trae la carta, por favor?",
        "audioUrl": "/audio/corpus/conv-comb-18.mp3"
      },
      {
        "id": "comb-can-e3",
        "endingRu": "счёт, пожа́луйста?",
        "endingPronEs": "shchót, pa-zhá-lus-ta?",
        "endingEs": "¿me trae la cuenta, por favor?",
        "fullId": "conv-comb-19",
        "voice": "female_studio",
        "fullTextRu": "Мо́жно счёт, пожа́луйста?",
        "fullPronEs": "Mó-zhna shchót, pa-zhá-lus-ta",
        "fullTranslationEs": "¿Me trae la cuenta, por favor?",
        "audioUrl": "/audio/corpus/conv-comb-19.mp3"
      },
      {
        "id": "comb-can-e4",
        "endingRu": "спроси́ть?",
        "endingPronEs": "spro-sít?",
        "endingEs": "¿se puede preguntar?",
        "fullId": "conv-comb-20",
        "voice": "male_studio",
        "fullTextRu": "Мо́жно спроси́ть?",
        "fullPronEs": "Mó-zhna spro-sít",
        "fullTranslationEs": "¿Se puede preguntar?",
        "audioUrl": "/audio/corpus/conv-comb-20.mp3"
      }
    ]
  }
];
