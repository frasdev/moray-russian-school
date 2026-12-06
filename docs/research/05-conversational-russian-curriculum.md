# 05 — Currículo de ruso conversacional: 4 unidades + Combinador libre de frases

**Documento de contenido · Proyecto "moray"**
**Rol:** Investigador / Heavy-Token Content Generation (Pi · MiniMax xhigh)
**Público objetivo:** hispanohablante nativo que empieza de cero en ruso.
**Fuente de verdad lingüística:** `docs/research/03-gemini-analysis-and-blueprint.md` (`03`). No se usa ninguna regla de `02`.
**Idiomas de la interfaz:** todo el texto explicativo, glosas, consejos y alertas de falsos amigos está **solo en español**.

### Convenciones técnicas

| Campo visible | Regla de acento | Campo F5 | Regla F5 |
|---|---|---|---|
| `textRu`, `targetRu`, `promptRu`, `modelReplyRu`, `fullTextRu`, `endingRu` | `U+0301` **después** de la vocal tónica en toda palabra de 2+ sílabas | `f5Text`, `promptF5`, `modelReplyF5`, `fullF5Text` | `+` **antes** de la vocal tónica; la `ё` nunca lleva `+` ni `U+0301` |
| `ё` / `Ё` | siempre tónica, **nunca** con `U+0301` | | sin `+` |
| Compuestos con guion (`что́-нибудь`) | el acento va en el elemento tónico y la parte átona se deja sin marca | | la parte átona queda sin `+` |

**Convenciones del audio (108 clips):** cada diálogo, chunk y reto produce un clip con el id del propio elemento (`conv-u1-d1`, `conv-u1-c3`, `conv-u1-b2`); cada `listenRespond` produce dos (`…-lr1-q` = pregunta, `…-lr1-a` = respuesta del modelo); cada combinación produce uno (`conv-comb-01` … `conv-comb-20`). Voces: `female_studio` (А́нна) y `male_studio` (Макси́м).

## Guía rápida de lectura fácil (2 minutos)

1. `j` = la letra **х** (suena como la jota española): `хорошо́` → `ja-ra-shó`.
2. `sh` = la letra **ш** (como cuando pides silencio: *shhh*): `шокола́д` → `sha-ka-lát`.
3. `shch` = la letra **щ** (una *sh* más fuerte): `щи` → `shchi`.
4. `zh` = la letra **ж** (como una *ll/y* sonora vibrante o un zumbido suave): `живу́` → `zhi-vú`.
5. `ts` = la letra **ц** (como la *ts* española) y `ch` = la letra **ч**: `цена́` → `tse-ná`, `чай` → `chai`.
6. `v` = la letra **в** (labio inferior tocando suavemente los dientes superiores, sin confundirla con la *b* bilabial) y también la **г** en la terminación `-ого/-его` (suena *v*): `его́` → `yi-vó`.
7. `ɨ` = la letra **ы**: vocal cerrada posterior (intenta decir *i* retrayendo la lengua o *u* sin redondear los labios): `ты` → `tɨ`.
8. Las tildes `á é í ó ú` marcan la sílaba **tónica** y los guiones separan sílabas: `хорошо́` → `ja-ra-shó`.

Además: en ruso cotidiano las vocales átonas se relajan (**аканье**: la `o` átona suena `a`; **иканье**: la `e` y la `ya` átonas suenan `i`), la `ч` de `что` se dice `shtó`, `коне́чно` se dice `ka-niésh-na` y la primera `в` de `-вств-` en `здра́вствуйте` no se pronuncia: `zdrás-tvui-tie`.

---

# PARTE 1 — Las 4 unidades conversacionales

## Unidad 1 · Presentarse y saludar

**«Здра́вствуйте» / «Приве́т», «Меня́ зову́т …», «Как дела́?» y las dos despedidas.**

**Objetivo:** Al terminar la unidad puedes presentarte, preguntar a alguien cómo está y de dónde es, y despedirte sin quedarte sin palabras.

### Diálogo (6 turnos)

| id | hablante | texto ruso | lectura fácil | traducción | consejo |
|---|---|---|---|---|---|
| `conv-u1-d1` | А́нна (female_studio) | Здра́вствуйте! Меня́ зову́т А́нна. Как ва́ши дела́? | `Zdrás-tvui-tie. Mi-niá za-vút án-na. Kak vá-shi de-lá?` | ¡Hola! Me llamo Anna. ¿Cómo está (usted)? | «Здра́вствуйте» es el saludo formal; con amigos se usa «Приве́т». |
| `conv-u1-d2` | Макси́м (male_studio) | Приве́т! Меня́ зову́т Макси́м. У меня́ всё хорошо́, а у вас? | `Pri-viét! Mi-niá za-vút mak-sím. U mi-niá fsió ja-ra-shó, a u vas?` | ¡Hola! Me llamo Maksim. Yo estoy bien, ¿y usted? | «У меня́ всё хорошо́» = «Yo estoy bien». En ruso no hace falta decir «я есть bien». |
| `conv-u1-d3` | А́нна (female_studio) | Спаси́бо, хорошо́. Я живу́ в Мадри́де и немно́го говорю́ по-ру́сски. А вы отку́да? | `Spa-sí-ba, ja-ra-shó. Ya zhi-vú v ma-drí-de i nim-nó-ga ga-va-riú pa-rús-ki. A vy at-kú-da?` | Gracias, bien. Vivo en Madrid y hablo un poco de ruso. ¿Y usted de dónde es? | «Я немно́го говорю́ по-ру́сски» es la forma natural de decir que sabes poco; «Отку́да?» = «¿de dónde?». |
| `conv-u1-d4` | Макси́м (male_studio) | Я из Петербу́рга. Вы хорошо́ говори́те по-ру́сски! | `Ya iz pi-tir-búr-ga. Vy ja-ra-shó ga-va-rí-tie pa-rús-ki!` | Soy de San Petersburgo. ¡Usted habla bien ruso! | «Я из …» = «soy de …». Con «Вы» (formal singular) el verbo va en «-ите» («говори́те»). |
| `conv-u1-d5` | А́нна (female_studio) | Отли́чно! До свида́ния, Макси́м. | `At-líchna! Da svi-dá-nia, mak-sím.` | ¡Excelente! Hasta luego, Maksim. | «До свида́ния» es el adiós formal; entre amigos, «Пока́». |
| `conv-u1-d6` | Макси́м (male_studio) | Пока́! До встре́чи. | `Pa-ká! Da fstré-chi.` | ¡Adiós! Nos vemos. | «До встре́чи» = literalmente «hasta el encuentro», o sea «nos vemos». |

### Chunks reutilizables (6)

| id | voz | texto ruso | lectura fácil | significado | cuándo se usa |
|---|---|---|---|---|---|
| `conv-u1-c1` | female_studio | Здра́вствуйте! | `Zdrás-tvui-tie` | ¡Hola! (formal) | Con gente que no conoces: en la calle, en la tienda, al entrar en un local. |
| `conv-u1-c2` | male_studio | Приве́т! | `Pri-viét` | ¡Hola! (informal) | Entre amigos, familia o compañeros con los que ya tienes confianza. |
| `conv-u1-c3` | female_studio | Меня́ зову́т … | `Mi-niá za-vút` | Me llamo … | Es la forma normal de decir tu nombre. No se dice «я есть А́нна»: en ruso el verbo «ser» no aparece en presente. |
| `conv-u1-c4` | male_studio | Как дела́? | `Kak de-lá` | ¿Qué tal? ¿Cómo estás? | Entre iguales. Con un desconocido se dice la forma formal «Как ва́ши дела́?» (formal, tratamiento de usted). |
| `conv-u1-c5` | female_studio | Я живу́ в … | `Ya zhi-vú v` | Vivo en … | El nombre de la ciudad va sin artículo: «я живу́ в Мадри́де». En ruso no existen los artículos. |
| `conv-u1-c6` | male_studio | До свида́ния! / Пока́! | `Da svi-dá-nia! / Pa-ká!` | ¡Hasta luego! / ¡Adiós! | «До свида́ния» es formal; «Пока́» es informal y solo entre conocidos. |

### Constructor de oraciones (4 retos)

**`conv-u1-b1`** (voz: female_studio) — Preséntate a alguien a quien no conoces.

* Objetivo: **Здра́вствуйте, меня́ зову́т А́нна.** · lectura: `Zdrás-tvui-tie, mi-niá za-vút án-na.`
* Piezas correctas: `Здра́вствуйте,`, `меня́`, `зову́т`, `А́нна.`
* Distractores: `Как тебя́ зову́т?`, `Я А́нна.`, `До свида́ния!`
* Consejo: El orden «здра́вствуйте» + «меня́ зову́т» va en ese orden: saludo primero, luego el nombre.

**`conv-u1-b2`** (voz: male_studio) — Saluda a un amigo y pregúntale cómo está.

* Objetivo: **Приве́т, как дела́?** · lectura: `Pri-viét, kak de-lá?`
* Piezas correctas: `Приве́т,`, `как`, `дела́?`
* Distractores: `Как ва́ши дела́?`, `Отку́да ты?`
* Consejo: «Как дела́?» es el saludo más común entre iguales; la tilde va en la última sílaba de «дела́».

**`conv-u1-b3`** (voz: female_studio) — Di de qué país eres.

* Objetivo: **Я из Испа́нии.** · lectura: `Ya iz is-pá-nii.`
* Piezas correctas: `Я`, `из`, `Испа́нии.`
* Distractores: `Я в Испа́нии.`, `Отку́да я?`
* Consejo: «Из» + ciudad o país en genitivo («Испа́нии», «Петербу́рга») es «soy de»; «в» + preposicional es «estoy en».

**`conv-u1-b4`** (voz: male_studio) — Despídete de forma informal.

* Objetivo: **Пока́, до встре́чи!** · lectura: `Pa-ká, da fstré-chi!`
* Piezas correctas: `Пока́,`, `до`, `встре́чи!`
* Distractores: `До свида́ния!`, `Счастли́во!`
* Consejo: «Пока́» es el adiós corto e informal; «до встре́чи» se usa cuando ya tenéis acordado volver a veros.

### Escucha → Responde (3)

| id | audio pregunta | pregunta (texto / lectura / meaning) | audio respuesta | respuesta (texto / lectura / meaning) | pista |
|---|---|---|---|---|---|
| `conv-u1-lr1` | `conv-u1-lr1-q` | Здра́вствуйте! Меня́ зову́т Еле́на. Как ва́ши дела́? · `Zdrás-tvui-tie! Mi-niá za-vút ye-lé-na. Kak vá-shi de-lá?` · Escucha: una mujer se presenta y te pregunta cómo estás. | `conv-u1-lr1-a` | Здра́вствуйте, Еле́на! Меня́ зову́т Макси́м. У меня́ всё хорошо́. · `Zdrás-tvui-tie, ye-lé-na! Mi-niá za-vút mak-sím. U mi-niá fsió ja-ra-shó.` · ¡Hola, Elena! Me llamo Maksim. Estoy bien. | Contesta con el saludo formal y da tu nombre: «Здра́вствуйте! Меня́ зову́т …». |
| `conv-u1-lr2` | `conv-u1-lr2-q` | Приве́т! Отку́да ты? · `Pri-viét! At-kú-da tɨ?` · Escucha: un amigo te pregunta de dónde eres. | `conv-u1-lr2-a` | Я из Мадри́да. А ты? · `Ya iz ma-drí-da. A tɨ?` · Soy de Madrid. ¿Y tú? | Responde con «Я из …» y devuelve la pregunta: «А ты?». |
| `conv-u1-lr3` | `conv-u1-lr3-q` | Как дела́? · `Kak de-lá?` · Escucha: alguien te pregunta cómo estás. | `conv-u1-lr3-a` | Хорошо́, спаси́бо. А у вас? · `Ja-ra-shó, spa-sí-ba. A u vas?` · Bien, gracias. ¿Y usted? | Responde «Хорошо́, спаси́бо» y devuelve la pregunta. |

### JSON de la unidad

```json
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
      "textRu": "Здра́вствуйте! Меня́ зову́т А́нна. Как ва́ши дела́?",
      "pronEs": "Zdrás-tvui-tie. Mi-niá za-vút án-na. Kak vá-shi de-lá?",
      "translationEs": "¡Hola! Me llamo Anna. ¿Cómo está (usted)?",
      "noteEs": "«Здра́вствуйте» es el saludo formal; con amigos se usa «Приве́т».",
      "f5Text": "Здр+авствуйте! Мен+я зов+ут +Анна. Как в+аши дел+а?"
    },
    {
      "id": "conv-u1-d2",
      "speaker": "male_studio",
      "speakerName": "Макси́м",
      "textRu": "Приве́т! Меня́ зову́т Макси́м. У меня́ всё хорошо́, а у вас?",
      "pronEs": "Pri-viét! Mi-niá za-vút mak-sím. U mi-niá fsió ja-ra-shó, a u vas?",
      "translationEs": "¡Hola! Me llamo Maksim. Yo estoy bien, ¿y usted?",
      "noteEs": "«У меня́ всё хорошо́» = «Yo estoy bien». En ruso no hace falta decir «я есть bien».",
      "f5Text": "Прив+ет! Мен+я зов+ут Макс+им. У мен+я всё хорош+о, а у вас?"
    },
    {
      "id": "conv-u1-d3",
      "speaker": "female_studio",
      "speakerName": "А́нна",
      "textRu": "Спаси́бо, хорошо́. Я живу́ в Мадри́де и немно́го говорю́ по-ру́сски. А вы отку́да?",
      "pronEs": "Spa-sí-ba, ja-ra-shó. Ya zhi-vú v ma-drí-de i nim-nó-ga ga-va-riú pa-rús-ki. A vy at-kú-da?",
      "translationEs": "Gracias, bien. Vivo en Madrid y hablo un poco de ruso. ¿Y usted de dónde es?",
      "noteEs": "«Я немно́го говорю́ по-ру́сски» es la forma natural de decir que sabes poco; «Отку́да?» = «¿de dónde?».",
      "f5Text": "Спас+ибо, хорош+о. Я жив+у в Мадр+иде и немн+ого говор+ю по-р+усски. А вы отк+уда?"
    },
    {
      "id": "conv-u1-d4",
      "speaker": "male_studio",
      "speakerName": "Макси́м",
      "textRu": "Я из Петербу́рга. Вы хорошо́ говори́те по-ру́сски!",
      "pronEs": "Ya iz pi-tir-búr-ga. Vy ja-ra-shó ga-va-rí-tie pa-rús-ki!",
      "translationEs": "Soy de San Petersburgo. ¡Usted habla bien ruso!",
      "noteEs": "«Я из …» = «soy de …». Con «Вы» (formal singular) el verbo va en «-ите» («говори́те»).",
      "f5Text": "Я из Петерб+урга. Вы хорош+о говор+ите по-р+усски!"
    },
    {
      "id": "conv-u1-d5",
      "speaker": "female_studio",
      "speakerName": "А́нна",
      "textRu": "Отли́чно! До свида́ния, Макси́м.",
      "pronEs": "At-líchna! Da svi-dá-nia, mak-sím.",
      "translationEs": "¡Excelente! Hasta luego, Maksim.",
      "noteEs": "«До свида́ния» es el adiós formal; entre amigos, «Пока́».",
      "f5Text": "Отл+ично! До свид+ания, Макс+им."
    },
    {
      "id": "conv-u1-d6",
      "speaker": "male_studio",
      "speakerName": "Макси́м",
      "textRu": "Пока́! До встре́чи.",
      "pronEs": "Pa-ká! Da fstré-chi.",
      "translationEs": "¡Adiós! Nos vemos.",
      "noteEs": "«До встре́чи» = literalmente «hasta el encuentro», o sea «nos vemos».",
      "f5Text": "Пок+а! До встр+ечи."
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
      "f5Text": "Здр+авствуйте!"
    },
    {
      "id": "conv-u1-c2",
      "voice": "male_studio",
      "textRu": "Приве́т!",
      "pronEs": "Pri-viét",
      "meaningEs": "¡Hola! (informal)",
      "usageEs": "Entre amigos, familia o compañeros con los que ya tienes confianza.",
      "f5Text": "Прив+ет!"
    },
    {
      "id": "conv-u1-c3",
      "voice": "female_studio",
      "textRu": "Меня́ зову́т …",
      "pronEs": "Mi-niá za-vút",
      "meaningEs": "Me llamo …",
      "usageEs": "Es la forma normal de decir tu nombre. No se dice «я есть А́нна»: en ruso el verbo «ser» no aparece en presente.",
      "f5Text": "Мен+я зов+ут …"
    },
    {
      "id": "conv-u1-c4",
      "voice": "male_studio",
      "textRu": "Как дела́?",
      "pronEs": "Kak de-lá",
      "meaningEs": "¿Qué tal? ¿Cómo estás?",
      "usageEs": "Entre iguales. Con un desconocido se dice la forma formal «Как ва́ши дела́?» (formal, tratamiento de usted).",
      "f5Text": "Как дел+а?"
    },
    {
      "id": "conv-u1-c5",
      "voice": "female_studio",
      "textRu": "Я живу́ в …",
      "pronEs": "Ya zhi-vú v",
      "meaningEs": "Vivo en …",
      "usageEs": "El nombre de la ciudad va sin artículo: «я живу́ в Мадри́де». En ruso no existen los artículos.",
      "f5Text": "Я жив+у в …"
    },
    {
      "id": "conv-u1-c6",
      "voice": "male_studio",
      "textRu": "До свида́ния! / Пока́!",
      "pronEs": "Da svi-dá-nia! / Pa-ká!",
      "meaningEs": "¡Hasta luego! / ¡Adiós!",
      "usageEs": "«До свида́ния» es formal; «Пока́» es informal y solo entre conocidos.",
      "f5Text": "До свид+ания! / Пок+а!"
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
          "glossEs": "Hola (formal)"
        },
        {
          "textRu": "меня́",
          "pronEs": "mi-niá",
          "glossEs": "me (a mí)"
        },
        {
          "textRu": "зову́т",
          "pronEs": "za-vút",
          "glossEs": "llaman (a mí)"
        },
        {
          "textRu": "А́нна.",
          "pronEs": "án-na",
          "glossEs": "Anna"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Как тебя́ зову́т?",
          "pronEs": "Kak ti-biá za-vút",
          "glossEs": "¿Cómo te llamas? (informal, no formal)"
        },
        {
          "textRu": "Я А́нна.",
          "pronEs": "Ya án-na",
          "glossEs": "Yo Anna (calco del español: en ruso no se dice «я есть»)"
        },
        {
          "textRu": "До свида́ния!",
          "pronEs": "Da svi-dá-nia",
          "glossEs": "Hasta luego (no sirve para presentarse)"
        }
      ],
      "tipEs": "El orden «здра́вствуйте» + «меня́ зову́т» va en ese orden: saludo primero, luego el nombre.",
      "f5Text": "Здр+авствуйте, мен+я зов+ут +Анна."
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
          "glossEs": "Hola (informal)"
        },
        {
          "textRu": "как",
          "pronEs": "kak",
          "glossEs": "cómo"
        },
        {
          "textRu": "дела́?",
          "pronEs": "de-lá",
          "glossEs": "¿qué tal? (saludo estándar)"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Как ва́ши дела́?",
          "pronEs": "Kak vá-shi de-lá",
          "glossEs": "¿Cómo está? (formal; con «вы»)"
        },
        {
          "textRu": "Отку́да ты?",
          "pronEs": "At-kú-da tɨ",
          "glossEs": "¿De dónde eres? (pregunta distinta)"
        }
      ],
      "tipEs": "«Как дела́?» es el saludo más común entre iguales; la tilde va en la última sílaba de «дела́».",
      "f5Text": "Прив+ет, как дел+а?"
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
          "glossEs": "yo"
        },
        {
          "textRu": "из",
          "pronEs": "iz",
          "glossEs": "de (origen)"
        },
        {
          "textRu": "Испа́нии.",
          "pronEs": "is-pá-nii",
          "glossEs": "de España"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Я в Испа́нии.",
          "pronEs": "Ya v is-pá-nii",
          "glossEs": "«Estoy en España», no «soy de España»"
        },
        {
          "textRu": "Отку́да я?",
          "pronEs": "At-kú-da ya",
          "glossEs": "¿De dónde soy? (pregunta, no respuesta)"
        }
      ],
      "tipEs": "«Из» + ciudad o país en genitivo («Испа́нии», «Петербу́рга») es «soy de»; «в» + preposicional es «estoy en».",
      "f5Text": "Я из Исп+ании."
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
          "glossEs": "adiós (informal)"
        },
        {
          "textRu": "до",
          "pronEs": "da",
          "glossEs": "hasta"
        },
        {
          "textRu": "встре́чи!",
          "pronEs": "fstré-chi",
          "glossEs": "el encuentro / nos vemos"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "До свида́ния!",
          "pronEs": "Da svi-dá-nia",
          "glossEs": "hasta luego (formal)"
        },
        {
          "textRu": "Счастли́во!",
          "pronEs": "Shchis-lí-va",
          "glossEs": "«¡Suerte! / ¡Que vaya bien!» (despedida informal; aquí buscamos «до встре́чи»)"
        }
      ],
      "tipEs": "«Пока́» es el adiós corto e informal; «до встре́чи» se usa cuando ya tenéis acordado volver a veros.",
      "f5Text": "Пок+а, до встр+ечи!"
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
      "modelReplyAudioId": "conv-u1-lr1-a",
      "modelReplySpeaker": "male_studio",
      "modelReplyRu": "Здра́вствуйте, Еле́на! Меня́ зову́т Макси́м. У меня́ всё хорошо́.",
      "modelReplyPronEs": "Zdrás-tvui-tie, ye-lé-na! Mi-niá za-vút mak-sím. U mi-niá fsió ja-ra-shó.",
      "modelReplyEs": "¡Hola, Elena! Me llamo Maksim. Estoy bien.",
      "hintEs": "Contesta con el saludo formal y da tu nombre: «Здра́вствуйте! Меня́ зову́т …».",
      "promptF5": "Здр+авствуйте! Мен+я зов+ут Ел+ена. Как в+аши дел+а?",
      "modelReplyF5": "Здр+авствуйте, Ел+ена! Мен+я зов+ут Макс+им. У мен+я всё хорош+о."
    },
    {
      "id": "conv-u1-lr2",
      "promptAudioId": "conv-u1-lr2-q",
      "promptSpeaker": "male_studio",
      "promptRu": "Приве́т! Отку́да ты?",
      "promptPronEs": "Pri-viét! At-kú-da tɨ?",
      "promptEs": "Escucha: un amigo te pregunta de dónde eres.",
      "modelReplyAudioId": "conv-u1-lr2-a",
      "modelReplySpeaker": "female_studio",
      "modelReplyRu": "Я из Мадри́да. А ты?",
      "modelReplyPronEs": "Ya iz ma-drí-da. A tɨ?",
      "modelReplyEs": "Soy de Madrid. ¿Y tú?",
      "hintEs": "Responde con «Я из …» y devuelve la pregunta: «А ты?».",
      "promptF5": "Прив+ет! Отк+уда ты?",
      "modelReplyF5": "Я из Мадр+ида. А ты?"
    },
    {
      "id": "conv-u1-lr3",
      "promptAudioId": "conv-u1-lr3-q",
      "promptSpeaker": "female_studio",
      "promptRu": "Как дела́?",
      "promptPronEs": "Kak de-lá?",
      "promptEs": "Escucha: alguien te pregunta cómo estás.",
      "modelReplyAudioId": "conv-u1-lr3-a",
      "modelReplySpeaker": "male_studio",
      "modelReplyRu": "Хорошо́, спаси́бо. А у вас?",
      "modelReplyPronEs": "Ja-ra-shó, spa-sí-ba. A u vas?",
      "modelReplyEs": "Bien, gracias. ¿Y usted?",
      "hintEs": "Responde «Хорошо́, спаси́бо» y devuelve la pregunta.",
      "promptF5": "Как дел+а?",
      "modelReplyF5": "Хорош+о, спас+ибо. А у вас?"
    }
  ]
}
```

---

## Unidad 2 · Hacer preguntas cotidianas

**«Что э́то?», «Где …?», «Ско́лько сто́ит?», «Как сказа́ть … по-ру́сски?» y las frases para no entender.**

**Objetivo:** Al terminar la unidad puedes preguntar qué es algo, dónde está un lugar, cuánto cuesta, cómo se dice una palabra en ruso y pedir que te repitan más despacio.

### Diálogo (6 turnos)

| id | hablante | texto ruso | lectura fácil | traducción | consejo |
|---|---|---|---|---|---|
| `conv-u2-d1` | Ка́рлос (male_studio) | Прости́те, что э́то? Я ищу́ метро́. | `Pra-stí-tie, shtó é-ta? Ya ish-chú mi-tró.` | Perdone, ¿qué es esto? Busco el metro. | «Прости́те» o «Извини́те» sirven para llamar la atención con educación. |
| `conv-u2-d2` | Еле́на (female_studio) | Э́то вокза́л. Метро́ вон там, спра́ва. | `É-ta vag-zál. Mi-tró von tam, sprá-va.` | Esto es la estación. El metro está allí, a la derecha. | «Вон там» = «allí», señalando con la mano. |
| `conv-u2-d3` | Ка́рлос (male_studio) | Спаси́бо! А ско́лько сто́ит биле́т? | `Spa-sí-ba! A skól-ka stó-it bi-lét?` | ¡Gracias! ¿Cuánto cuesta el billete? | «Ско́лько сто́ит?» = «¿cuánto cuesta?»; para preguntar el precio de una comida, «Ско́лько э́то сто́ит?». |
| `conv-u2-d4` | Еле́на (female_studio) | Сто рубле́й. Ка́сса спра́ва, а вы́ход пря́мо. | `Sto rub-léi. Kás-sa sprá-va, a vý-jat priá-ma.` | Cien rublos. La taquilla está a la derecha y la salida recto. | «Сто рубле́й» = «cien rublos». «Ка́сса» = «taquilla / caja»; «вы́ход» = «salida». |
| `conv-u2-d5` | Ка́рлос (male_studio) | Я не понима́ю. Повтори́те, пожа́луйста, ме́дленнее. | `Ya ni pa-ni-má-yu. Paf-ta-rí-tie, pa-zhá-lus-ta, miéd-li-ni-ye.` | No entiendo. Repita, por favor, más despacio. | «Я не понима́ю» = «no entiendo». «Повтори́те, пожа́луйста, ме́дленнее» es la frase clave cuando hablan rápido. |
| `conv-u2-d6` | Еле́на (female_studio) | Коне́чно! Ка́сса спра́ва. Биле́т сто́ит сто рубле́й. | `Ka-niésh-na! Kás-sa sprá-va. Bi-lét stó-it sto rub-léi.` | ¡Claro! La taquilla está a la derecha. El billete cuesta cien rublos. | «Коне́чно!» = «¡claro!». Cuando pides que hablen despacio, la otra persona suele repetirlo más corto. |

### Chunks reutilizables (6)

| id | voz | texto ruso | lectura fácil | significado | cuándo se usa |
|---|---|---|---|---|---|
| `conv-u2-c1` | female_studio | Что э́то? | `Shtó é-ta?` | ¿Qué es esto? | Se señala el objeto que tienes delante. En ruso la pregunta empieza por «что», igual que el español «qué». |
| `conv-u2-c2` | male_studio | Где вокза́л? | `Gdié vag-zál?` | ¿Dónde está la estación? | Para lugares: «Где вы́ход?» (¿dónde está la salida?), «Где туале́т?» (¿dónde está el baño?). |
| `conv-u2-c3` | female_studio | Ско́лько сто́ит биле́т? | `Skól-ka stó-it bi-lét?` | ¿Cuánto cuesta el billete? | Para precios. La forma más natural en una tienda es «Ско́лько э́то сто́ит?». |
| `conv-u2-c4` | male_studio | Как сказа́ть … по-ру́сски? | `Kak ska-zát … pa-rús-ki?` | ¿Cómo se dice… en ruso? | Sirve para pedir la traducción o la pronunciación de una palabra: «Как сказа́ть «спаси́бо» по-ру́сски?». |
| `conv-u2-c5` | female_studio | Я не понима́ю. | `Ya ni pa-ni-má-yu` | No entiendo. | Frase universal. Se puede precisar: «Я не понима́ю по-ру́сски». |
| `conv-u2-c6` | male_studio | Повтори́те, пожа́луйста, ме́дленнее. | `Paf-ta-rí-tie, pa-zhá-lus-ta, miéd-li-ni-ye` | Repita, por favor, más despacio. | En la calle, en la tienda o con un taxista. A un amigo: «Повтори́, пожа́луйста» (sin la terminación «-те»). |

### Constructor de oraciones (4 retos)

**`conv-u2-b1`** (voz: female_studio) — Pides perdón y preguntas qué es algo.

* Objetivo: **Прости́те, что э́то?** · lectura: `Pra-stí-tie, shtó é-ta?`
* Piezas correctas: `Прости́те,`, `что`, `э́то?`
* Distractores: `Кто э́то?`, `Где э́то?`
* Consejo: «что» se pronuncia «shtó»: en «что» (y «коне́чно»), la ⟨ч⟩ suena como «sh»; en el resto suele sonar «ch».

**`conv-u2-b2`** (voz: male_studio) — Pregunta el precio de un billete.

* Objetivo: **Ско́лько сто́ит биле́т?** · lectura: `Skól-ka stó-it bi-lét?`
* Piezas correctas: `Ско́лько`, `сто́ит`, `биле́т?`
* Distractores: `Что сто́ит биле́т?`, `Где биле́т?`
* Consejo: «Ско́лько» lleva la tilde en la primera sílaba: SKÓL-ka. «сто́ит» la lleva en la primera también: STÓ-it.

**`conv-u2-b3`** (voz: female_studio) — Pides que repitan más despacio, por favor.

* Objetivo: **Повтори́те, пожа́луйста, ме́дленнее.** · lectura: `Paf-ta-rí-tie, pa-zhá-lus-ta, miéd-li-ni-ye.`
* Piezas correctas: `Повтори́те,`, `пожа́луйста,`, `ме́дленнее.`
* Distractores: `Говори́те ме́дленнее.`, `Повтори́те бы́стро!`
* Consejo: El orden es Petición → «пожа́луйста» → «ме́дленнее»: primero lo que pides, después el «por favor».

**`conv-u2-b4`** (voz: male_studio) — Pregunta cómo se dice una palabra en ruso.

* Objetivo: **Как сказа́ть «ко́фе» по-ру́сски?** · lectura: `Kak ska-zát «kó-fe» pa-rús-ki?`
* Piezas correctas: `Как`, `сказа́ть`, `«ко́фе»`, `по-ру́сски?`
* Distractores: `Что зна́чит «ко́фе»?`, `Как вы говори́те по-ру́сски?`
* Consejo: «Как сказа́ть …?» = ¿cómo se dice…? y «Что зна́чит …?» = ¿qué significa…? No son intercambiables.

### Escucha → Responde (3)

| id | audio pregunta | pregunta (texto / lectura / meaning) | audio respuesta | respuesta (texto / lectura / meaning) | pista |
|---|---|---|---|---|---|
| `conv-u2-lr1` | `conv-u2-lr1-q` | Ско́лько сто́ит биле́т? · `Skól-ka stó-it bi-lét?` · Escucha: alguien pregunta el precio de un billete. | `conv-u2-lr1-a` | Два́дцать рубле́й. · `Dvá-tsat rub-léi.` · Veinte rublos. | Responde con el precio: «Два́дцать рубле́й» (el sustantivo va en genitivo plural). |
| `conv-u2-lr2` | `conv-u2-lr2-q` | Как сказа́ть «спаси́бо» по-ру́сски? · `Kak ska-zát «spa-sí-ba» pa-rús-ki?` · Escucha: un turista pregunta cómo se dice «gracias» en ruso. | `conv-u2-lr2-a` | Э́то «спаси́бо». Спаси́бо! · `É-ta «spa-sí-ba». Spa-sí-ba!` · Eso es «gracias». ¡Gracias! | Repite la palabra en ruso y después enlázala con el equivalente: «Э́то «спаси́бо»». |
| `conv-u2-lr3` | `conv-u2-lr3-q` | Где вокза́л? · `Gdié vag-zál?` · Escucha: una mujer te pregunta dónde está la estación. | `conv-u2-lr3-a` | Напра́во, там, на углу́. · `Na-prá-va, tam, na ug-lú.` · A la derecha, allí, en la esquina. | Indica la dirección y el lugar: «Напра́во, там, на углу́». |

### JSON de la unidad

```json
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
      "textRu": "Прости́те, что э́то? Я ищу́ метро́.",
      "pronEs": "Pra-stí-tie, shtó é-ta? Ya ish-chú mi-tró.",
      "translationEs": "Perdone, ¿qué es esto? Busco el metro.",
      "noteEs": "«Прости́те» o «Извини́те» sirven para llamar la atención con educación.",
      "f5Text": "Прост+ите, что +это? Я ищ+у метр+о."
    },
    {
      "id": "conv-u2-d2",
      "speaker": "female_studio",
      "speakerName": "Еле́на",
      "textRu": "Э́то вокза́л. Метро́ вон там, спра́ва.",
      "pronEs": "É-ta vag-zál. Mi-tró von tam, sprá-va.",
      "translationEs": "Esto es la estación. El metro está allí, a la derecha.",
      "noteEs": "«Вон там» = «allí», señalando con la mano.",
      "f5Text": "+Это вокз+ал. Метр+о вон там, спр+ава."
    },
    {
      "id": "conv-u2-d3",
      "speaker": "male_studio",
      "speakerName": "Ка́рлос",
      "textRu": "Спаси́бо! А ско́лько сто́ит биле́т?",
      "pronEs": "Spa-sí-ba! A skól-ka stó-it bi-lét?",
      "translationEs": "¡Gracias! ¿Cuánto cuesta el billete?",
      "noteEs": "«Ско́лько сто́ит?» = «¿cuánto cuesta?»; para preguntar el precio de una comida, «Ско́лько э́то сто́ит?».",
      "f5Text": "Спас+ибо! А ск+олько ст+оит бил+ет?"
    },
    {
      "id": "conv-u2-d4",
      "speaker": "female_studio",
      "speakerName": "Еле́на",
      "textRu": "Сто рубле́й. Ка́сса спра́ва, а вы́ход пря́мо.",
      "pronEs": "Sto rub-léi. Kás-sa sprá-va, a vý-jat priá-ma.",
      "translationEs": "Cien rublos. La taquilla está a la derecha y la salida recto.",
      "noteEs": "«Сто рубле́й» = «cien rublos». «Ка́сса» = «taquilla / caja»; «вы́ход» = «salida».",
      "f5Text": "Сто рубл+ей. К+асса спр+ава, а в+ыход пр+ямо."
    },
    {
      "id": "conv-u2-d5",
      "speaker": "male_studio",
      "speakerName": "Ка́рлос",
      "textRu": "Я не понима́ю. Повтори́те, пожа́луйста, ме́дленнее.",
      "pronEs": "Ya ni pa-ni-má-yu. Paf-ta-rí-tie, pa-zhá-lus-ta, miéd-li-ni-ye.",
      "translationEs": "No entiendo. Repita, por favor, más despacio.",
      "noteEs": "«Я не понима́ю» = «no entiendo». «Повтори́те, пожа́луйста, ме́дленнее» es la frase clave cuando hablan rápido.",
      "f5Text": "Я не поним+аю. Повтор+ите, пож+алуйста, м+едленнее."
    },
    {
      "id": "conv-u2-d6",
      "speaker": "female_studio",
      "speakerName": "Еле́на",
      "textRu": "Коне́чно! Ка́сса спра́ва. Биле́т сто́ит сто рубле́й.",
      "pronEs": "Ka-niésh-na! Kás-sa sprá-va. Bi-lét stó-it sto rub-léi.",
      "translationEs": "¡Claro! La taquilla está a la derecha. El billete cuesta cien rublos.",
      "noteEs": "«Коне́чно!» = «¡claro!». Cuando pides que hablen despacio, la otra persona suele repetirlo más corto.",
      "f5Text": "Кон+ечно! К+асса спр+ава. Бил+ет ст+оит сто рубл+ей."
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
      "f5Text": "Что +это?"
    },
    {
      "id": "conv-u2-c2",
      "voice": "male_studio",
      "textRu": "Где вокза́л?",
      "pronEs": "Gdié vag-zál?",
      "meaningEs": "¿Dónde está la estación?",
      "usageEs": "Para lugares: «Где вы́ход?» (¿dónde está la salida?), «Где туале́т?» (¿dónde está el baño?).",
      "f5Text": "Где вокз+ал?"
    },
    {
      "id": "conv-u2-c3",
      "voice": "female_studio",
      "textRu": "Ско́лько сто́ит биле́т?",
      "pronEs": "Skól-ka stó-it bi-lét?",
      "meaningEs": "¿Cuánto cuesta el billete?",
      "usageEs": "Para precios. La forma más natural en una tienda es «Ско́лько э́то сто́ит?».",
      "f5Text": "Ск+олько ст+оит бил+ет?"
    },
    {
      "id": "conv-u2-c4",
      "voice": "male_studio",
      "textRu": "Как сказа́ть … по-ру́сски?",
      "pronEs": "Kak ska-zát … pa-rús-ki?",
      "meaningEs": "¿Cómo se dice… en ruso?",
      "usageEs": "Sirve para pedir la traducción o la pronunciación de una palabra: «Как сказа́ть «спаси́бо» по-ру́сски?».",
      "f5Text": "Как сказ+ать … по-р+усски?"
    },
    {
      "id": "conv-u2-c5",
      "voice": "female_studio",
      "textRu": "Я не понима́ю.",
      "pronEs": "Ya ni pa-ni-má-yu",
      "meaningEs": "No entiendo.",
      "usageEs": "Frase universal. Se puede precisar: «Я не понима́ю по-ру́сски».",
      "f5Text": "Я не поним+аю."
    },
    {
      "id": "conv-u2-c6",
      "voice": "male_studio",
      "textRu": "Повтори́те, пожа́луйста, ме́дленнее.",
      "pronEs": "Paf-ta-rí-tie, pa-zhá-lus-ta, miéd-li-ni-ye",
      "meaningEs": "Repita, por favor, más despacio.",
      "usageEs": "En la calle, en la tienda o con un taxista. A un amigo: «Повтори́, пожа́луйста» (sin la terminación «-те»).",
      "f5Text": "Повтор+ите, пож+алуйста, м+едленнее."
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
          "glossEs": "Perdone (formal)"
        },
        {
          "textRu": "что",
          "pronEs": "shtó",
          "glossEs": "qué"
        },
        {
          "textRu": "э́то?",
          "pronEs": "é-ta",
          "glossEs": "esto"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Кто э́то?",
          "pronEs": "Kto é-ta",
          "glossEs": "¿Quién es? (solo para personas)"
        },
        {
          "textRu": "Где э́то?",
          "pronEs": "Gdié é-ta",
          "glossEs": "¿Dónde está? (pregunta distinta)"
        }
      ],
      "tipEs": "«что» se pronuncia «shtó»: en «что» (y «коне́чно»), la ⟨ч⟩ suena como «sh»; en el resto suele sonar «ch».",
      "f5Text": "Прост+ите, что +это?"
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
          "glossEs": "cuánto"
        },
        {
          "textRu": "сто́ит",
          "pronEs": "stó-it",
          "glossEs": "cuesta"
        },
        {
          "textRu": "биле́т?",
          "pronEs": "bi-lét",
          "glossEs": "billete"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Что сто́ит биле́т?",
          "pronEs": "Shtó stó-it bi-lét",
          "glossEs": "¿Qué es el billete? (pregunta distinta)"
        },
        {
          "textRu": "Где биле́т?",
          "pronEs": "Gdié bi-lét",
          "glossEs": "¿Dónde está el billete?"
        }
      ],
      "tipEs": "«Ско́лько» lleva la tilde en la primera sílaba: SKÓL-ka. «сто́ит» la lleva en la primera también: STÓ-it.",
      "f5Text": "Ск+олько ст+оит бил+ет?"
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
          "glossEs": "Repita"
        },
        {
          "textRu": "пожа́луйста,",
          "pronEs": "pa-zhá-lus-ta",
          "glossEs": "por favor"
        },
        {
          "textRu": "ме́дленнее.",
          "pronEs": "miéd-li-ni-ye",
          "glossEs": "más despacio"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Говори́те ме́дленнее.",
          "pronEs": "Ga-va-rí-tie miéd-li-ni-ye",
          "glossEs": "Hable más despacio (en vez de repetir)"
        },
        {
          "textRu": "Повтори́те бы́стро!",
          "pronEs": "Paf-ta-rí-tie bý-stra",
          "glossEs": "¡Repita rápido! (no es lo que pides)"
        }
      ],
      "tipEs": "El orden es Petición → «пожа́луйста» → «ме́дленнее»: primero lo que pides, después el «por favor».",
      "f5Text": "Повтор+ите, пож+алуйста, м+едленнее."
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
          "glossEs": "cómo"
        },
        {
          "textRu": "сказа́ть",
          "pronEs": "ska-zát",
          "glossEs": "decir"
        },
        {
          "textRu": "«ко́фе»",
          "pronEs": "«kó-fe»",
          "glossEs": "la palabra «café»"
        },
        {
          "textRu": "по-ру́сски?",
          "pronEs": "pa-rús-ki",
          "glossEs": "en ruso"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Что зна́чит «ко́фе»?",
          "pronEs": "Shtó zná-chit «kó-fe»",
          "glossEs": "¿Qué significa «café»? (pregunta por el significado)"
        },
        {
          "textRu": "Как вы говори́те по-ру́сски?",
          "pronEs": "Kak vy ga-va-rí-tie pa-rús-ki",
          "glossEs": "¿Cómo habla usted en ruso?"
        }
      ],
      "tipEs": "«Как сказа́ть …?» = ¿cómo se dice…? y «Что зна́чит …?» = ¿qué significa…? No son intercambiables.",
      "f5Text": "Как сказ+ать «к+офе» по-р+усски?"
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
      "modelReplyAudioId": "conv-u2-lr1-a",
      "modelReplySpeaker": "male_studio",
      "modelReplyRu": "Два́дцать рубле́й.",
      "modelReplyPronEs": "Dvá-tsat rub-léi.",
      "modelReplyEs": "Veinte rublos.",
      "hintEs": "Responde con el precio: «Два́дцать рубле́й» (el sustantivo va en genitivo plural).",
      "promptF5": "Ск+олько ст+оит бил+ет?",
      "modelReplyF5": "Дв+адцать рубл+ей."
    },
    {
      "id": "conv-u2-lr2",
      "promptAudioId": "conv-u2-lr2-q",
      "promptSpeaker": "male_studio",
      "promptRu": "Как сказа́ть «спаси́бо» по-ру́сски?",
      "promptPronEs": "Kak ska-zát «spa-sí-ba» pa-rús-ki?",
      "promptEs": "Escucha: un turista pregunta cómo se dice «gracias» en ruso.",
      "modelReplyAudioId": "conv-u2-lr2-a",
      "modelReplySpeaker": "female_studio",
      "modelReplyRu": "Э́то «спаси́бо». Спаси́бо!",
      "modelReplyPronEs": "É-ta «spa-sí-ba». Spa-sí-ba!",
      "modelReplyEs": "Eso es «gracias». ¡Gracias!",
      "hintEs": "Repite la palabra en ruso y después enlázala con el equivalente: «Э́то «спаси́бо»».",
      "promptF5": "Как сказ+ать «спас+ибо» по-р+усски?",
      "modelReplyF5": "+Это «спас+ибо». Спас+ибо!"
    },
    {
      "id": "conv-u2-lr3",
      "promptAudioId": "conv-u2-lr3-q",
      "promptSpeaker": "female_studio",
      "promptRu": "Где вокза́л?",
      "promptPronEs": "Gdié vag-zál?",
      "promptEs": "Escucha: una mujer te pregunta dónde está la estación.",
      "modelReplyAudioId": "conv-u2-lr3-a",
      "modelReplySpeaker": "male_studio",
      "modelReplyRu": "Напра́во, там, на углу́.",
      "modelReplyPronEs": "Na-prá-va, tam, na ug-lú.",
      "modelReplyEs": "A la derecha, allí, en la esquina.",
      "hintEs": "Indica la dirección y el lugar: «Напра́во, там, на углу́».",
      "promptF5": "Где вокз+ал?",
      "modelReplyF5": "Напр+аво, там, на угл+у."
    }
  ]
}
```

---

## Unidad 3 · Hablar de tu vida y rutina

**«Я живу́ в …», «Я рабо́таю в …», «Мне нра́вится …» y las rutinas.**

**Objetivo:** Al terminar la unidad puedes decir dónde vives, dónde trabajas, de dónde eres, qué te gusta y qué haces cada día, y decir que hablas un poco de ruso.

### Diálogo (6 turnos)

| id | hablante | texto ruso | lectura fácil | traducción | consejo |
|---|---|---|---|---|---|
| `conv-u3-d1` | А́нна (female_studio) | Я живу́ в Мадри́де, но рабо́таю в о́фисе. | `Ya zhi-vú v ma-drí-de, no ra-bó-ta-yu v ó-fi-se.` | Vivo en Madrid, pero trabajo en una oficina. | «Но» = «pero». «Рабо́таю» = «trabajo» (de forma regular). |
| `conv-u3-d2` | Макси́м (male_studio) | А я живу́ в Москве́. Я рабо́таю в шко́ле. Ты из Мадри́да? | `A ya zhi-vú v ma-skvé. Ya ra-bó-ta-yu v shkó-le. Tɨ iz ma-drí-da?` | Y yo vivo en Moscú. Trabajo en una escuela. ¿Eres de Madrid? | «Ты» es «tú» (informal) y «Вы» es «usted» o el plural «usted(es)». Aquí pasan a tutearse («ты») como ya conocidos. |
| `conv-u3-d3` | А́нна (female_studio) | Да, я испа́нка. Я немно́го говорю́ по-ру́сски. | `Da, ya is-pán-ka. Ya nim-nó-ga ga-va-riú pa-rús-ki.` | Sí, soy española. Hablo un poco de ruso. | «Я немно́го говорю́ по-ру́сски» se usa al principio, cuando tu nivel es bajo. |
| `conv-u3-d4` | Макси́м (male_studio) | Отли́чно! Мне нра́вится ру́сский язы́к. | `At-líchna! Mne nrá-vi-tsa rús-ki ya-zýk.` | ¡Genial! Me gusta el idioma ruso. | «Мне нра́вится» = «me gusta». Con varios sustantivos: «Мне нра́вятся ру́сские слова́». |
| `conv-u3-d5` | А́нна (female_studio) | Мне то́же нра́вится. У́тром я пью ко́фе, а ве́чером чита́ю кни́гу. | `Mne tó-zhe nrá-vi-tsa. Ú-tram ya piú kó-fe, a vé-chi-ram chi-tá-yu kní-gu.` | A mí también me gusta. Por la mañana bebo café y por la tarde leo un libro. | «У́тром», «днём», «ве́чером», «но́чью» son adverbios de tiempo: no se declinan. |
| `conv-u3-d6` | Макси́м (male_studio) | Интере́сно! У меня́ есть биле́т в теа́тр на суббо́ту. | `In-ti-riés-na! U mi-niá yest bi-lét v ti-átr na sub-bó-tu.` | ¡Interesante! Tengo una entrada de teatro para el sábado. | «На суббо́ту» = «para el sábado»: la preposición «на» + acusativo marca el día. |

### Chunks reutilizables (6)

| id | voz | texto ruso | lectura fácil | significado | cuándo se usa |
|---|---|---|---|---|---|
| `conv-u3-c1` | female_studio | Я живу́ в … | `Ya zhi-vú v` | Vivo en … | El nombre de la ciudad va sin artículo: «я живу́ в Мадри́де». También sirve para el barrio o el distrito. |
| `conv-u3-c2` | male_studio | Я рабо́таю в … | `Ya ra-bó-ta-yu v` | Trabajo en … | Para el lugar de trabajo. La profesión va con «я рабо́таю учи́телем» o «я рабо́таю врачо́м». |
| `conv-u3-c3` | female_studio | Я из … | `Ya iz` | Soy de … | Para el país o la ciudad de origen. Con un país: «Я из Испа́нии» (con genitivo). |
| `conv-u3-c4` | male_studio | Мне нра́вится … | `Mne nrá-vi-tsa` | Me gusta … | El sustantivo va en Nominativo singular: «Мне нра́вится э́тот го́род». Con varios: «Мне нра́вятся му́зыка и кино́». |
| `conv-u3-c5` | female_studio | Я немно́го говорю́ по-ру́сски | `Ya nim-nó-ga ga-va-riú pa-rús-ki` | Hablo un poco de ruso | Cuando tu nivel es bajo. Si eres avanzado: «Я хорошо́ говорю́ по-ру́сски». |
| `conv-u3-c6` | male_studio | Ка́ждый день я … | `Kázh-dɨi dien ya` | Cada día yo … | Marca una rutina o un hábito. El verbo va en presente: «Ка́ждый день я пью ко́фе». |

### Constructor de oraciones (4 retos)

**`conv-u3-b1`** (voz: female_studio) — Di dónde vives.

* Objetivo: **Я живу́ в Мадри́де.** · lectura: `Ya zhi-vú v ma-drí-de.`
* Piezas correctas: `Я`, `живу́`, `в`, `Мадри́де.`
* Distractores: `Я из Мадри́да.`, `Я живу́ в о́фисе.`
* Consejo: «Живу́» = vivo (lugar donde estás), «из» = soy de (procedencia). La ciudad tras «в» va en preposicional: Мадри́де.

**`conv-u3-b2`** (voz: male_studio) — Di de qué país eres.

* Objetivo: **Я из Испа́нии.** · lectura: `Ya iz is-pá-nii.`
* Piezas correctas: `Я`, `из`, `Испа́нии.`
* Distractores: `Я в Испа́нии.`, `Я живу́ в Испа́нии.`
* Consejo: El país tras «из» va en genitivo y termina en «-ии»: Испа́нии.

**`conv-u3-b3`** (voz: female_studio) — Di una cosa que te gusta.

* Objetivo: **Мне нра́вится му́зыка.** · lectura: `Mne nrá-vi-tsa mú-zi-ka.`
* Piezas correctas: `Мне`, `нра́вится`, `му́зыка.`
* Distractores: `Мне нра́вятся му́зыка.`, `Я нра́вю му́зыку.`
* Consejo: Con «мне нра́вится» el sustantivo va en Nominativo y en singular. «Me gusta el vino» = «Мне нра́вится вино́», no «Мне нра́вится ви́на».

**`conv-u3-b4`** (voz: male_studio) — Di qué haces por la mañana.

* Objetivo: **У́тром я пью ко́фе.** · lectura: `Ú-tram ya piú kó-fe.`
* Piezas correctas: `У́тром`, `я`, `пью`, `ко́фе.`
* Distractores: `Ве́чером я чита́ю кни́гу.`, `Я пью ко́фе у́тром.`
* Consejo: El orden neutro (sujeto + verbo antes del adverbio) también existe: «Я пью ко́фе у́тром» se entiende, pero enfatiza menos el momento del día.

### Escucha → Responde (3)

| id | audio pregunta | pregunta (texto / lectura / meaning) | audio respuesta | respuesta (texto / lectura / meaning) | pista |
|---|---|---|---|---|---|
| `conv-u3-lr1` | `conv-u3-lr1-q` | Отку́да ты? · `At-kú-da tɨ?` · Escucha: te preguntan de dónde eres. | `conv-u3-lr1-a` | Я из Москвы́, но живу́ в Петербу́рге. · `Ya iz mask-vý, no zhi-vú v pi-tir-búr-ge.` · Soy de Moscú, pero vivo en San Petersburgo. | Distingue «Я из …» (soy de) de «Я живу́ в …» (vivo en): son dos respuestas distintas. |
| `conv-u3-lr2` | `conv-u3-lr2-q` | Что ты де́лаешь по вечера́м? · `Shtó tɨ dé-la-yesh pa vi-chi-rám?` · Escucha: te preguntan qué haces por las tardes. | `conv-u3-lr2-a` | Я чита́ю кни́гу и слу́шаю му́зыку. · `Ya chi-tá-yu kní-gu i slú-sha-yu mú-zi-ku.` · Leo un libro y escucho música. | Contesta con dos actividades en presente: «Я чита́ю … и слу́шаю …». |
| `conv-u3-lr3` | `conv-u3-lr3-q` | Ты говори́шь по-ру́сски? · `Tɨ ga-va-rísh pa-rús-ki?` · Escucha: te preguntan si hablas ruso. | `conv-u3-lr3-a` | Да, немно́го. Я говорю́ по-ру́сски ка́ждый день. · `Da, nim-nó-ga. Ya ga-va-riú pa-rús-ki kázh-dɨi dien.` · Sí, un poco. Hablo ruso todos los días. | Empieza con «Да, немно́го» y añade lo que haces todos los días. |

### JSON de la unidad

```json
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
      "textRu": "Я живу́ в Мадри́де, но рабо́таю в о́фисе.",
      "pronEs": "Ya zhi-vú v ma-drí-de, no ra-bó-ta-yu v ó-fi-se.",
      "translationEs": "Vivo en Madrid, pero trabajo en una oficina.",
      "noteEs": "«Но» = «pero». «Рабо́таю» = «trabajo» (de forma regular).",
      "f5Text": "Я жив+у в Мадр+иде, но раб+отаю в +офисе."
    },
    {
      "id": "conv-u3-d2",
      "speaker": "male_studio",
      "speakerName": "Макси́м",
      "textRu": "А я живу́ в Москве́. Я рабо́таю в шко́ле. Ты из Мадри́да?",
      "pronEs": "A ya zhi-vú v ma-skvé. Ya ra-bó-ta-yu v shkó-le. Tɨ iz ma-drí-da?",
      "translationEs": "Y yo vivo en Moscú. Trabajo en una escuela. ¿Eres de Madrid?",
      "noteEs": "«Ты» es «tú» (informal) y «Вы» es «usted» o el plural «usted(es)». Aquí pasan a tutearse («ты») como ya conocidos.",
      "f5Text": "А я жив+у в Москв+е. Я раб+отаю в шк+оле. Ты из Мадр+ида?"
    },
    {
      "id": "conv-u3-d3",
      "speaker": "female_studio",
      "speakerName": "А́нна",
      "textRu": "Да, я испа́нка. Я немно́го говорю́ по-ру́сски.",
      "pronEs": "Da, ya is-pán-ka. Ya nim-nó-ga ga-va-riú pa-rús-ki.",
      "translationEs": "Sí, soy española. Hablo un poco de ruso.",
      "noteEs": "«Я немно́го говорю́ по-ру́сски» se usa al principio, cuando tu nivel es bajo.",
      "f5Text": "Да, я исп+анка. Я немн+ого говор+ю по-р+усски."
    },
    {
      "id": "conv-u3-d4",
      "speaker": "male_studio",
      "speakerName": "Макси́м",
      "textRu": "Отли́чно! Мне нра́вится ру́сский язы́к.",
      "pronEs": "At-líchna! Mne nrá-vi-tsa rús-ki ya-zýk.",
      "translationEs": "¡Genial! Me gusta el idioma ruso.",
      "noteEs": "«Мне нра́вится» = «me gusta». Con varios sustantivos: «Мне нра́вятся ру́сские слова́».",
      "f5Text": "Отл+ично! Мне нр+авится р+усский яз+ык."
    },
    {
      "id": "conv-u3-d5",
      "speaker": "female_studio",
      "speakerName": "А́нна",
      "textRu": "Мне то́же нра́вится. У́тром я пью ко́фе, а ве́чером чита́ю кни́гу.",
      "pronEs": "Mne tó-zhe nrá-vi-tsa. Ú-tram ya piú kó-fe, a vé-chi-ram chi-tá-yu kní-gu.",
      "translationEs": "A mí también me gusta. Por la mañana bebo café y por la tarde leo un libro.",
      "noteEs": "«У́тром», «днём», «ве́чером», «но́чью» son adverbios de tiempo: no se declinan.",
      "f5Text": "Мне т+оже нр+авится. +Утром я пью к+офе, а в+ечером чит+аю кн+игу."
    },
    {
      "id": "conv-u3-d6",
      "speaker": "male_studio",
      "speakerName": "Макси́м",
      "textRu": "Интере́сно! У меня́ есть биле́т в теа́тр на суббо́ту.",
      "pronEs": "In-ti-riés-na! U mi-niá yest bi-lét v ti-átr na sub-bó-tu.",
      "translationEs": "¡Interesante! Tengo una entrada de teatro para el sábado.",
      "noteEs": "«На суббо́ту» = «para el sábado»: la preposición «на» + acusativo marca el día.",
      "f5Text": "Интер+есно! У мен+я есть бил+ет в те+атр на субб+оту."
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
      "f5Text": "Я жив+у в …"
    },
    {
      "id": "conv-u3-c2",
      "voice": "male_studio",
      "textRu": "Я рабо́таю в …",
      "pronEs": "Ya ra-bó-ta-yu v",
      "meaningEs": "Trabajo en …",
      "usageEs": "Para el lugar de trabajo. La profesión va con «я рабо́таю учи́телем» o «я рабо́таю врачо́м».",
      "f5Text": "Я раб+отаю в …"
    },
    {
      "id": "conv-u3-c3",
      "voice": "female_studio",
      "textRu": "Я из …",
      "pronEs": "Ya iz",
      "meaningEs": "Soy de …",
      "usageEs": "Para el país o la ciudad de origen. Con un país: «Я из Испа́нии» (con genitivo).",
      "f5Text": "Я из …"
    },
    {
      "id": "conv-u3-c4",
      "voice": "male_studio",
      "textRu": "Мне нра́вится …",
      "pronEs": "Mne nrá-vi-tsa",
      "meaningEs": "Me gusta …",
      "usageEs": "El sustantivo va en Nominativo singular: «Мне нра́вится э́тот го́род». Con varios: «Мне нра́вятся му́зыка и кино́».",
      "f5Text": "Мне нр+авится …"
    },
    {
      "id": "conv-u3-c5",
      "voice": "female_studio",
      "textRu": "Я немно́го говорю́ по-ру́сски",
      "pronEs": "Ya nim-nó-ga ga-va-riú pa-rús-ki",
      "meaningEs": "Hablo un poco de ruso",
      "usageEs": "Cuando tu nivel es bajo. Si eres avanzado: «Я хорошо́ говорю́ по-ру́сски».",
      "f5Text": "Я немн+ого говор+ю по-р+усски"
    },
    {
      "id": "conv-u3-c6",
      "voice": "male_studio",
      "textRu": "Ка́ждый день я …",
      "pronEs": "Kázh-dɨi dien ya",
      "meaningEs": "Cada día yo …",
      "usageEs": "Marca una rutina o un hábito. El verbo va en presente: «Ка́ждый день я пью ко́фе».",
      "f5Text": "К+аждый день я …"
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
          "glossEs": "yo"
        },
        {
          "textRu": "живу́",
          "pronEs": "zhi-vú",
          "glossEs": "vivo"
        },
        {
          "textRu": "в",
          "pronEs": "v",
          "glossEs": "en"
        },
        {
          "textRu": "Мадри́де.",
          "pronEs": "ma-drí-de",
          "glossEs": "Madrid"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Я из Мадри́да.",
          "pronEs": "Ya iz ma-drí-da",
          "glossEs": "«Yo soy de Madrid» (el origen, no dónde vives)"
        },
        {
          "textRu": "Я живу́ в о́фисе.",
          "pronEs": "Ya zhi-vú v ó-fi-se",
          "glossEs": "«Vivo en una oficina»"
        }
      ],
      "tipEs": "«Живу́» = vivo (lugar donde estás), «из» = soy de (procedencia). La ciudad tras «в» va en preposicional: Мадри́де.",
      "f5Text": "Я жив+у в Мадр+иде."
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
          "glossEs": "yo"
        },
        {
          "textRu": "из",
          "pronEs": "iz",
          "glossEs": "de (origen)"
        },
        {
          "textRu": "Испа́нии.",
          "pronEs": "is-pá-nii",
          "glossEs": "de España"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Я в Испа́нии.",
          "pronEs": "Ya v is-pá-nii",
          "glossEs": "«Estoy en España»"
        },
        {
          "textRu": "Я живу́ в Испа́нии.",
          "pronEs": "Ya zhi-vú v is-pá-nii",
          "glossEs": "«Vivo en España»"
        }
      ],
      "tipEs": "El país tras «из» va en genitivo y termina en «-ии»: Испа́нии.",
      "f5Text": "Я из Исп+ании."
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
          "glossEs": "a mí (el que siente)"
        },
        {
          "textRu": "нра́вится",
          "pronEs": "nrá-vi-tsa",
          "glossEs": "gusta (verbo reflexivo)"
        },
        {
          "textRu": "му́зыка.",
          "pronEs": "mú-zi-ka",
          "glossEs": "música"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Мне нра́вятся му́зыка.",
          "pronEs": "Mne nrá-viat-sa mú-zi-ka",
          "glossEs": "el verbo en plural no encaja con un solo sustantivo"
        },
        {
          "textRu": "Я нра́вю му́зыку.",
          "pronEs": "Ya nrá-vliu mú-zi-ku",
          "glossEs": "«Yo gusto la música» (calco del español: en ruso el verbo es reflexivo)"
        }
      ],
      "tipEs": "Con «мне нра́вится» el sustantivo va en Nominativo y en singular. «Me gusta el vino» = «Мне нра́вится вино́», no «Мне нра́вится ви́на».",
      "f5Text": "Мне нр+авится м+узыка."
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
          "glossEs": "por la mañana"
        },
        {
          "textRu": "я",
          "pronEs": "ya",
          "glossEs": "yo"
        },
        {
          "textRu": "пью",
          "pronEs": "piú",
          "glossEs": "bebo"
        },
        {
          "textRu": "ко́фе.",
          "pronEs": "kó-fe",
          "glossEs": "café"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Ве́чером я чита́ю кни́гу.",
          "pronEs": "Vé-chi-ram ya chi-tá-yu kní-gu",
          "glossEs": "«Por la tarde leo un libro» (otra rutina)"
        },
        {
          "textRu": "Я пью ко́фе у́тром.",
          "pronEs": "Ya piú kó-fe ú-tram",
          "glossEs": "el mismo contenido en otro orden"
        }
      ],
      "tipEs": "El orden neutro (sujeto + verbo antes del adverbio) también existe: «Я пью ко́фе у́тром» se entiende, pero enfatiza menos el momento del día.",
      "f5Text": "+Утром я пью к+офе."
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
      "modelReplyAudioId": "conv-u3-lr1-a",
      "modelReplySpeaker": "male_studio",
      "modelReplyRu": "Я из Москвы́, но живу́ в Петербу́рге.",
      "modelReplyPronEs": "Ya iz mask-vý, no zhi-vú v pi-tir-búr-ge.",
      "modelReplyEs": "Soy de Moscú, pero vivo en San Petersburgo.",
      "hintEs": "Distingue «Я из …» (soy de) de «Я живу́ в …» (vivo en): son dos respuestas distintas.",
      "promptF5": "Отк+уда ты?",
      "modelReplyF5": "Я из Москв+ы, но жив+у в Петерб+урге."
    },
    {
      "id": "conv-u3-lr2",
      "promptAudioId": "conv-u3-lr2-q",
      "promptSpeaker": "male_studio",
      "promptRu": "Что ты де́лаешь по вечера́м?",
      "promptPronEs": "Shtó tɨ dé-la-yesh pa vi-chi-rám?",
      "promptEs": "Escucha: te preguntan qué haces por las tardes.",
      "modelReplyAudioId": "conv-u3-lr2-a",
      "modelReplySpeaker": "female_studio",
      "modelReplyRu": "Я чита́ю кни́гу и слу́шаю му́зыку.",
      "modelReplyPronEs": "Ya chi-tá-yu kní-gu i slú-sha-yu mú-zi-ku.",
      "modelReplyEs": "Leo un libro y escucho música.",
      "hintEs": "Contesta con dos actividades en presente: «Я чита́ю … и слу́шаю …».",
      "promptF5": "Что ты д+елаешь по вечер+ам?",
      "modelReplyF5": "Я чит+аю кн+игу и сл+ушаю м+узыку."
    },
    {
      "id": "conv-u3-lr3",
      "promptAudioId": "conv-u3-lr3-q",
      "promptSpeaker": "female_studio",
      "promptRu": "Ты говори́шь по-ру́сски?",
      "promptPronEs": "Tɨ ga-va-rísh pa-rús-ki?",
      "promptEs": "Escucha: te preguntan si hablas ruso.",
      "modelReplyAudioId": "conv-u3-lr3-a",
      "modelReplySpeaker": "male_studio",
      "modelReplyRu": "Да, немно́го. Я говорю́ по-ру́сски ка́ждый день.",
      "modelReplyPronEs": "Da, nim-nó-ga. Ya ga-va-riú pa-rús-ki kázh-dɨi dien.",
      "modelReplyEs": "Sí, un poco. Hablo ruso todos los días.",
      "hintEs": "Empieza con «Да, немно́го» y añade lo que haces todos los días.",
      "promptF5": "Ты говор+ишь по-р+усски?",
      "modelReplyF5": "Да, немн+ого. Я говор+ю по-р+усски к+аждый день."
    }
  ]
}
```

---

## Unidad 4 · Pedir cosas y reaccionar

**«Мо́жно …, пожа́луйста?», «Я хочу́ …», «Спаси́бо» y las reacciones naturales.**

**Objetivo:** Al terminar la unidad puedes pedir un café o un té con educación, agradecer, decir que no quieres nada más y reaccionar con «коне́чно», «отли́чно», «пра́вда», «жаль» o «договори́лись».

### Diálogo (6 turnos)

| id | hablante | texto ruso | lectura fácil | traducción | consejo |
|---|---|---|---|---|---|
| `conv-u4-d1` | А́нна (female_studio) | Прости́те, мо́жно ко́фе, пожа́луйста? | `Pra-stí-tie, mó-zhna kó-fe, pa-zhá-lus-ta?` | Perdone, ¿me da un café, por favor? | «Мо́жно …, пожа́луйста?» es la forma más educada de pedir en un café. |
| `conv-u4-d2` | Макси́м (male_studio) | Коне́чно! С молоко́м и́ли без? | `Ka-niésh-na! S ma-la-kóm í-li bes?` | ¡Claro! ¿Con leche o solo? | «С молоко́м» = «con leche»: la preposición «с» + instrumental; «и́ли без» = «o sin (leche)». |
| `conv-u4-d3` | А́нна (female_studio) | С молоко́м, пожа́луйста. Спаси́бо! | `S ma-la-kóm, pa-zhá-lus-ta. Spa-sí-ba!` | Con leche, por favor. ¡Gracias! | «С молоко́м, пожа́луйста» = «con leche, por favor». «Спаси́бо» = «gracias». |
| `conv-u4-d4` | Макси́м (male_studio) | Пожа́луйста. Вам ещё что́-нибудь? | `Pa-zhá-lus-ta. Vam yish-chó shtó-ni-bud?` | Por favor. ¿Algo más? | «Вам ещё что́-нибудь?» = «¿algo más?» (formal). |
| `conv-u4-d5` | А́нна (female_studio) | Нет, спаси́бо, э́то всё. Мне пора́ идти́. | `Net, spa-sí-ba, é-ta fsió. Mni pa-rá i-tí.` | No, gracias, eso es todo. Me tengo que ir. | «Мне пора́ (идти́)» = «es hora de irme / me tengo que ir». «Э́то всё» = «eso es todo». |
| `conv-u4-d6` | Макси́м (male_studio) | Не́ за что! Отли́чно, до встре́чи! | `Nié-za-shta! At-líchna, da fstré-chi!` | ¡De nada! ¡Genial, nos vemos! | «Не́ за что» = «de nada», la respuesta al «спаси́бо». |

### Chunks reutilizables (6)

| id | voz | texto ruso | lectura fácil | significado | cuándo se usa |
|---|---|---|---|---|---|
| `conv-u4-c1` | female_studio | Мо́жно …, пожа́луйста? | `Mó-zhna …, pa-zhá-lus-ta?` | ¿Me permite…?, por favor | En cafés, tiendas y restaurantes: «Мо́жно меню́, пожа́луйста?» (¿me trae la carta, por favor?). |
| `conv-u4-c2` | male_studio | Я хочу́ … | `Ya ja-chú …` | Quiero … | Para pedir algo: «Я хочу́ чай». El sustantivo va en acusativo: «Я хочу́ ко́фе». |
| `conv-u4-c3` | female_studio | Спаси́бо! / Пожа́луйста! | `Spa-sí-ba! / Pa-zhá-lus-ta!` | ¡Gracias! / ¡De nada! (o «por favor») | «Спаси́бо» agradece; «пожа́луйста» significa «por favor» y también «de nada» cuando respondes a «спаси́бо». |
| `conv-u4-c4` | male_studio | Коне́чно! / Отли́чно! | `Ka-niésh-na! / At-líchna!` | ¡Claro! / ¡Genial! | Respuestas naturales para aceptar: «Коне́чно, коне́чно!». «Отли́чно» es más entusiasta. |
| `conv-u4-c5` | female_studio | Пра́вда? | `Práv-da?` | ¿De verdad? ¿En serio? | Para mostrar sorpresa o para pedir que te repitan: «Пра́вда?» |
| `conv-u4-c6` | male_studio | Договори́лись! / Жаль, что … | `Da-ga-va-rí-lis! / Zhal, shtó …` | ¡Acordado! / ¡Qué lástima que…! | «Договори́лись» = «¡hecho!», se cierra un acuerdo. «Жаль, что …» se usa para lamentar: «Жаль, что нет вре́мени». |

### Constructor de oraciones (4 retos)

**`conv-u4-b1`** (voz: female_studio) — Pide un café con educación en un bar.

* Objetivo: **Мо́жно ко́фе, пожа́луйста?** · lectura: `Mó-zhna kó-fe, pa-zhá-lus-ta?`
* Piezas correctas: `Мо́жно`, `ко́фе,`, `пожа́луйста?`
* Distractores: `Я хочу́ ко́фе.`, `Ко́фе, пожа́луйста!`
* Consejo: «Мо́жно …, пожа́луйста?» es la forma más educada; «Я хочу́ …» es directa y también correcta.

**`conv-u4-b2`** (voz: male_studio) — Di que quieres té.

* Objetivo: **Я хочу́ чай.** · lectura: `Ya ja-chú chai.`
* Piezas correctas: `Я`, `хочу́`, `чай.`
* Distractores: `Я хочу́ ча́ем.`, `Мо́жно чай?`
* Consejo: Con «хочу́» usamos acusativo («чай»); el partitivo «ча́ю» también existe en ruso coloquial («algo de té»).

**`conv-u4-b3`** (voz: female_studio) — Agradece y di que no quieres nada más.

* Objetivo: **Спаси́бо, э́то всё.** · lectura: `Spa-sí-ba, é-ta fsió.`
* Piezas correctas: `Спаси́бо,`, `э́то`, `всё.`
* Distractores: `Пожа́луйста, спаси́бо!`, `Не́ за что, спаси́бо.`
* Consejo: En ruso el orden es «gracias» y después «eso es todo», no al revés.

**`conv-u4-b4`** (voz: male_studio) — Acepta con entusiasmo y confirma el acuerdo.

* Objetivo: **Отли́чно, договори́лись, до свида́ния!** · lectura: `At-líchna, da-ga-va-rí-lis, da svi-dá-nia!`
* Piezas correctas: `Отли́чно,`, `договори́лись,`, `до свида́ния!`
* Distractores: `Коне́чно, договори́лись!`, `Жаль, до свида́ния!`
* Consejo: «Договори́лись» va en pasado plural reflexivo: da-ga-va-rí-lis («quedamos en ello»).

### Escucha → Responde (3)

| id | audio pregunta | pregunta (texto / lectura / meaning) | audio respuesta | respuesta (texto / lectura / meaning) | pista |
|---|---|---|---|---|---|
| `conv-u4-lr1` | `conv-u4-lr1-q` | Прости́те, мо́жно чай, пожа́луйста? · `Pra-stí-tie, mó-zhna chai, pa-zhá-lus-ta?` · Escucha: alguien pide un té en un bar. | `conv-u4-lr1-a` | Коне́чно! С лимо́ном и́ли без? · `Ka-niésh-na! S li-mó-nam í-li bes?` · ¡Claro! ¿Con limón o solo? | Responde con «Коне́чно!» y pregunta: «С лимо́ном и́ли без?» |
| `conv-u4-lr2` | `conv-u4-lr2-q` | Вам ещё что́-нибудь? · `Vam yish-chó shtó-ni-bud?` · Escucha: el camarero te pregunta si quieres algo más. | `conv-u4-lr2-a` | Нет, спаси́бо, э́то всё. · `Net, spa-sí-ba, é-ta fsió.` · No, gracias, eso es todo. | Di que no quieres nada más: «Нет, спаси́бо, э́то всё». |
| `conv-u4-lr3` | `conv-u4-lr3-q` | Спаси́бо! Бы́ло о́чень вку́сно. · `Spa-sí-ba! Bý-la ó-chin fkús-na.` · Escucha: alguien te agradece y dice que estaba muy bueno. | `conv-u4-lr3-a` | Не́ за что! Приходи́те ещё! · `Nié-za-shta! Pri-ja-dí-tie yish-chó!` · ¡De nada! ¡Venga otra vez! | Responde «Не́ за что!» e invita a volver: «Приходи́те ещё!» |

### JSON de la unidad

```json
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
      "textRu": "Прости́те, мо́жно ко́фе, пожа́луйста?",
      "pronEs": "Pra-stí-tie, mó-zhna kó-fe, pa-zhá-lus-ta?",
      "translationEs": "Perdone, ¿me da un café, por favor?",
      "noteEs": "«Мо́жно …, пожа́луйста?» es la forma más educada de pedir en un café.",
      "f5Text": "Прост+ите, м+ожно к+офе, пож+алуйста?"
    },
    {
      "id": "conv-u4-d2",
      "speaker": "male_studio",
      "speakerName": "Макси́м",
      "textRu": "Коне́чно! С молоко́м и́ли без?",
      "pronEs": "Ka-niésh-na! S ma-la-kóm í-li bes?",
      "translationEs": "¡Claro! ¿Con leche o solo?",
      "noteEs": "«С молоко́м» = «con leche»: la preposición «с» + instrumental; «и́ли без» = «o sin (leche)».",
      "f5Text": "Кон+ечно! С молок+ом +или без?"
    },
    {
      "id": "conv-u4-d3",
      "speaker": "female_studio",
      "speakerName": "А́нна",
      "textRu": "С молоко́м, пожа́луйста. Спаси́бо!",
      "pronEs": "S ma-la-kóm, pa-zhá-lus-ta. Spa-sí-ba!",
      "translationEs": "Con leche, por favor. ¡Gracias!",
      "noteEs": "«С молоко́м, пожа́луйста» = «con leche, por favor». «Спаси́бо» = «gracias».",
      "f5Text": "С молок+ом, пож+алуйста. Спас+ибо!"
    },
    {
      "id": "conv-u4-d4",
      "speaker": "male_studio",
      "speakerName": "Макси́м",
      "textRu": "Пожа́луйста. Вам ещё что́-нибудь?",
      "pronEs": "Pa-zhá-lus-ta. Vam yish-chó shtó-ni-bud?",
      "translationEs": "Por favor. ¿Algo más?",
      "noteEs": "«Вам ещё что́-нибудь?» = «¿algo más?» (formal).",
      "f5Text": "Пож+алуйста. Вам ещё чт+о-нибудь?"
    },
    {
      "id": "conv-u4-d5",
      "speaker": "female_studio",
      "speakerName": "А́нна",
      "textRu": "Нет, спаси́бо, э́то всё. Мне пора́ идти́.",
      "pronEs": "Net, spa-sí-ba, é-ta fsió. Mni pa-rá i-tí.",
      "translationEs": "No, gracias, eso es todo. Me tengo que ir.",
      "noteEs": "«Мне пора́ (идти́)» = «es hora de irme / me tengo que ir». «Э́то всё» = «eso es todo».",
      "f5Text": "Нет, спас+ибо, +это всё. Мне пор+а идт+и."
    },
    {
      "id": "conv-u4-d6",
      "speaker": "male_studio",
      "speakerName": "Макси́м",
      "textRu": "Не́ за что! Отли́чно, до встре́чи!",
      "pronEs": "Nié-za-shta! At-líchna, da fstré-chi!",
      "translationEs": "¡De nada! ¡Genial, nos vemos!",
      "noteEs": "«Не́ за что» = «de nada», la respuesta al «спаси́бо».",
      "f5Text": "Н+е за что! Отл+ично, до встр+ечи!"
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
      "f5Text": "М+ожно …, пож+алуйста?"
    },
    {
      "id": "conv-u4-c2",
      "voice": "male_studio",
      "textRu": "Я хочу́ …",
      "pronEs": "Ya ja-chú …",
      "meaningEs": "Quiero …",
      "usageEs": "Para pedir algo: «Я хочу́ чай». El sustantivo va en acusativo: «Я хочу́ ко́фе».",
      "f5Text": "Я хоч+у …"
    },
    {
      "id": "conv-u4-c3",
      "voice": "female_studio",
      "textRu": "Спаси́бо! / Пожа́луйста!",
      "pronEs": "Spa-sí-ba! / Pa-zhá-lus-ta!",
      "meaningEs": "¡Gracias! / ¡De nada! (o «por favor»)",
      "usageEs": "«Спаси́бо» agradece; «пожа́луйста» significa «por favor» y también «de nada» cuando respondes a «спаси́бо».",
      "f5Text": "Спас+ибо! / Пож+алуйста!"
    },
    {
      "id": "conv-u4-c4",
      "voice": "male_studio",
      "textRu": "Коне́чно! / Отли́чно!",
      "pronEs": "Ka-niésh-na! / At-líchna!",
      "meaningEs": "¡Claro! / ¡Genial!",
      "usageEs": "Respuestas naturales para aceptar: «Коне́чно, коне́чно!». «Отли́чно» es más entusiasta.",
      "f5Text": "Кон+ечно! / Отл+ично!"
    },
    {
      "id": "conv-u4-c5",
      "voice": "female_studio",
      "textRu": "Пра́вда?",
      "pronEs": "Práv-da?",
      "meaningEs": "¿De verdad? ¿En serio?",
      "usageEs": "Para mostrar sorpresa o para pedir que te repitan: «Пра́вда?»",
      "f5Text": "Пр+авда?"
    },
    {
      "id": "conv-u4-c6",
      "voice": "male_studio",
      "textRu": "Договори́лись! / Жаль, что …",
      "pronEs": "Da-ga-va-rí-lis! / Zhal, shtó …",
      "meaningEs": "¡Acordado! / ¡Qué lástima que…!",
      "usageEs": "«Договори́лись» = «¡hecho!», se cierra un acuerdo. «Жаль, что …» se usa para lamentar: «Жаль, что нет вре́мени».",
      "f5Text": "Договор+ились! / Жаль, что …"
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
          "glossEs": "¿se puede / me permite?"
        },
        {
          "textRu": "ко́фе,",
          "pronEs": "kó-fe",
          "glossEs": "café"
        },
        {
          "textRu": "пожа́луйста?",
          "pronEs": "pa-zhá-lus-ta",
          "glossEs": "por favor"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Я хочу́ ко́фе.",
          "pronEs": "Ya ja-chú kó-fe",
          "glossEs": "«Quiero café» (más directo; la forma más educada lleva «мо́жно»)"
        },
        {
          "textRu": "Ко́фе, пожа́луйста!",
          "pronEs": "Kó-fe, pa-zhá-lus-ta",
          "glossEs": "sin «мо́жно» suena a orden en algunos contextos"
        }
      ],
      "tipEs": "«Мо́жно …, пожа́луйста?» es la forma más educada; «Я хочу́ …» es directa y también correcta.",
      "f5Text": "М+ожно к+офе, пож+алуйста?"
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
          "glossEs": "yo"
        },
        {
          "textRu": "хочу́",
          "pronEs": "ja-chú",
          "glossEs": "quiero"
        },
        {
          "textRu": "чай.",
          "pronEs": "chai",
          "glossEs": "té"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Я хочу́ ча́ем.",
          "pronEs": "Ya ja-chú chá-yem",
          "glossEs": "error de caso: «ча́ем» es instrumental («con té»), aquí hace falta acusativo"
        },
        {
          "textRu": "Мо́жно чай?",
          "pronEs": "Mó-zhna chai",
          "glossEs": "«¿se puede un té?» (pregunta, no petición)"
        }
      ],
      "tipEs": "Con «хочу́» usamos acusativo («чай»); el partitivo «ча́ю» también existe en ruso coloquial («algo de té»).",
      "f5Text": "Я хоч+у чай."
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
          "glossEs": "gracias"
        },
        {
          "textRu": "э́то",
          "pronEs": "é-ta",
          "glossEs": "eso"
        },
        {
          "textRu": "всё.",
          "pronEs": "fsió",
          "glossEs": "todo"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Пожа́луйста, спаси́бо!",
          "pronEs": "Pa-zhá-lus-ta, spa-sí-ba",
          "glossEs": "orden invertido: en ruso se agradece primero"
        },
        {
          "textRu": "Не́ за что, спаси́бо.",
          "pronEs": "Nié-za-shta, spa-sí-ba",
          "glossEs": "«de nada» responde a un agradecimiento, no se combina así."
        }
      ],
      "tipEs": "En ruso el orden es «gracias» y después «eso es todo», no al revés.",
      "f5Text": "Спас+ибо, +это всё."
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
          "glossEs": "¡genial!"
        },
        {
          "textRu": "договори́лись,",
          "pronEs": "da-ga-va-rí-lis",
          "glossEs": "¡acordado!"
        },
        {
          "textRu": "до свида́ния!",
          "pronEs": "da svi-dá-nia",
          "glossEs": "hasta luego"
        }
      ],
      "distractorTiles": [
        {
          "textRu": "Коне́чно, договори́лись!",
          "pronEs": "Ka-niésh-na, da-ga-va-rí-lis",
          "glossEs": "«claro» también vale, pero no expresa el entusiasmo de «отли́чно»"
        },
        {
          "textRu": "Жаль, до свида́ния!",
          "pronEs": "Zhal, da svi-dá-nia",
          "glossEs": "«¡Qué lástima!» no encaja al aceptar algo"
        }
      ],
      "tipEs": "«Договори́лись» va en pasado plural reflexivo: da-ga-va-rí-lis («quedamos en ello»).",
      "f5Text": "Отл+ично, договор+ились, до свид+ания!"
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
      "modelReplyAudioId": "conv-u4-lr1-a",
      "modelReplySpeaker": "male_studio",
      "modelReplyRu": "Коне́чно! С лимо́ном и́ли без?",
      "modelReplyPronEs": "Ka-niésh-na! S li-mó-nam í-li bes?",
      "modelReplyEs": "¡Claro! ¿Con limón o solo?",
      "hintEs": "Responde con «Коне́чно!» y pregunta: «С лимо́ном и́ли без?»",
      "promptF5": "Прост+ите, м+ожно чай, пож+алуйста?",
      "modelReplyF5": "Кон+ечно! С лим+оном +или без?"
    },
    {
      "id": "conv-u4-lr2",
      "promptAudioId": "conv-u4-lr2-q",
      "promptSpeaker": "male_studio",
      "promptRu": "Вам ещё что́-нибудь?",
      "promptPronEs": "Vam yish-chó shtó-ni-bud?",
      "promptEs": "Escucha: el camarero te pregunta si quieres algo más.",
      "modelReplyAudioId": "conv-u4-lr2-a",
      "modelReplySpeaker": "female_studio",
      "modelReplyRu": "Нет, спаси́бо, э́то всё.",
      "modelReplyPronEs": "Net, spa-sí-ba, é-ta fsió.",
      "modelReplyEs": "No, gracias, eso es todo.",
      "hintEs": "Di que no quieres nada más: «Нет, спаси́бо, э́то всё».",
      "promptF5": "Вам ещё чт+о-нибудь?",
      "modelReplyF5": "Нет, спас+ибо, +это всё."
    },
    {
      "id": "conv-u4-lr3",
      "promptAudioId": "conv-u4-lr3-q",
      "promptSpeaker": "female_studio",
      "promptRu": "Спаси́бо! Бы́ло о́чень вку́сно.",
      "promptPronEs": "Spa-sí-ba! Bý-la ó-chin fkús-na.",
      "promptEs": "Escucha: alguien te agradece y dice que estaba muy bueno.",
      "modelReplyAudioId": "conv-u4-lr3-a",
      "modelReplySpeaker": "male_studio",
      "modelReplyRu": "Не́ за что! Приходи́те ещё!",
      "modelReplyPronEs": "Nié-za-shta! Pri-ja-dí-tie yish-chó!",
      "modelReplyEs": "¡De nada! ¡Venga otra vez!",
      "hintEs": "Responde «Не́ за что!» e invita a volver: «Приходи́те ещё!»",
      "promptF5": "Спас+ибо! Б+ыло +очень вк+усно.",
      "modelReplyF5": "Н+е за что! Приход+ите ещё!"
    }
  ]
}
```

---

# PARTE 2 — Combinador libre de frases

Cinco comienzos que se combinan con cuatro terminaciones: **20 frases** (ids `conv-comb-01` … `conv-comb-20`), con voz alternando `female_studio` / `male_studio`.

**Regla gramatical aplicada a las 20 combinaciones:**

| stem | caso que pide | terminaciones usadas | ejemplo resultante |
|---|---|---|---|
| `comb-want` (`Я хочу́…`) | Acusativo de objeto o infinitivo | `ко́фе`, `чай`, `во́ду`, `говори́ть по-ру́сски` | `Я хочу́ ко́фе.` |
| `comb-like` (`Мне нра́вится…`) | **Nominativo singular** (con varios: `нра́вятся`) | `э́тот го́род`, `му́зыка`, `ру́сский язы́к`, `ко́фе` | `Мне нра́вится му́зыка.` |
| `comb-have` (`У меня́ есть…`) | Nominativo | `вре́мя`, `вопро́с`, `друг` (monosílaba, sin `U+0301`), `биле́т` | `У меня́ есть вре́мя.` |
| `comb-where` (`Где…?`) | Nominativo | `метро́`, `туале́т`, `ка́сса`, `вокза́л` | `Где вокза́л?` |
| `comb-can` (`Мо́жно…?`) | Acusativo o infinitivo | `ко́фе, пожа́луйста?`, `меню́, пожа́луйста?`, `счёт, пожа́луйста?`, `спроси́ть?` | `Мо́жно ко́фе, пожа́луйста?` |

## JSON del combinador

```json
{
  "stems": [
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
          "fullF5Text": "Я хоч+у к+офе.",
          "fullPronEs": "Ya ja-chú kó-fe",
          "fullTranslationEs": "Quiero café."
        },
        {
          "id": "comb-want-e2",
          "endingRu": "чай",
          "endingPronEs": "chai",
          "endingEs": "té",
          "fullId": "conv-comb-02",
          "voice": "male_studio",
          "fullTextRu": "Я хочу́ чай.",
          "fullF5Text": "Я хоч+у чай.",
          "fullPronEs": "Ya ja-chú chai",
          "fullTranslationEs": "Quiero té."
        },
        {
          "id": "comb-want-e3",
          "endingRu": "во́ду",
          "endingPronEs": "vó-du",
          "endingEs": "agua",
          "fullId": "conv-comb-03",
          "voice": "female_studio",
          "fullTextRu": "Я хочу́ во́ду.",
          "fullF5Text": "Я хоч+у в+оду.",
          "fullPronEs": "Ya ja-chú vó-du",
          "fullTranslationEs": "Quiero agua."
        },
        {
          "id": "comb-want-e4",
          "endingRu": "говори́ть по-ру́сски",
          "endingPronEs": "ga-va-rít pa-rús-ki",
          "endingEs": "hablar ruso",
          "fullId": "conv-comb-04",
          "voice": "male_studio",
          "fullTextRu": "Я хочу́ говори́ть по-ру́сски.",
          "fullF5Text": "Я хоч+у говор+ить по-р+усски.",
          "fullPronEs": "Ya ja-chú ga-va-rít pa-rús-ki",
          "fullTranslationEs": "Quiero hablar ruso."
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
          "fullF5Text": "Мне нр+авится +этот г+ород.",
          "fullPronEs": "Mne nrá-vi-tsa é-tat gó-rat",
          "fullTranslationEs": "Me gusta esta ciudad."
        },
        {
          "id": "comb-like-e2",
          "endingRu": "му́зыка",
          "endingPronEs": "mú-zi-ka",
          "endingEs": "la música",
          "fullId": "conv-comb-06",
          "voice": "male_studio",
          "fullTextRu": "Мне нра́вится му́зыка.",
          "fullF5Text": "Мне нр+авится м+узыка.",
          "fullPronEs": "Mne nrá-vi-tsa mú-zi-ka",
          "fullTranslationEs": "Me gusta la música."
        },
        {
          "id": "comb-like-e3",
          "endingRu": "ру́сский язы́к",
          "endingPronEs": "rús-ki ya-zýk",
          "endingEs": "el idioma ruso",
          "fullId": "conv-comb-07",
          "voice": "female_studio",
          "fullTextRu": "Мне нра́вится ру́сский язы́к.",
          "fullF5Text": "Мне нр+авится р+усский яз+ык.",
          "fullPronEs": "Mne nrá-vi-tsa rús-ki ya-zýk",
          "fullTranslationEs": "Me gusta el idioma ruso."
        },
        {
          "id": "comb-like-e4",
          "endingRu": "ко́фе",
          "endingPronEs": "kó-fe",
          "endingEs": "el café",
          "fullId": "conv-comb-08",
          "voice": "male_studio",
          "fullTextRu": "Мне нра́вится ко́фе.",
          "fullF5Text": "Мне нр+авится к+офе.",
          "fullPronEs": "Mne nrá-vi-tsa kó-fe",
          "fullTranslationEs": "Me gusta el café."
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
          "fullF5Text": "У мен+я есть вр+емя.",
          "fullPronEs": "U mi-niá yest vré-mia",
          "fullTranslationEs": "Tengo tiempo."
        },
        {
          "id": "comb-have-e2",
          "endingRu": "вопро́с",
          "endingPronEs": "va-prós",
          "endingEs": "una pregunta",
          "fullId": "conv-comb-10",
          "voice": "male_studio",
          "fullTextRu": "У меня́ есть вопро́с.",
          "fullF5Text": "У мен+я есть вопр+ос.",
          "fullPronEs": "U mi-niá yest va-prós",
          "fullTranslationEs": "Tengo una pregunta."
        },
        {
          "id": "comb-have-e3",
          "endingRu": "друг",
          "endingPronEs": "druk",
          "endingEs": "un amigo",
          "fullId": "conv-comb-11",
          "voice": "female_studio",
          "fullTextRu": "У меня́ есть друг.",
          "fullF5Text": "У мен+я есть друг.",
          "fullPronEs": "U mi-niá yest druk",
          "fullTranslationEs": "Tengo un amigo."
        },
        {
          "id": "comb-have-e4",
          "endingRu": "биле́т",
          "endingPronEs": "bi-lét",
          "endingEs": "un billete",
          "fullId": "conv-comb-12",
          "voice": "male_studio",
          "fullTextRu": "У меня́ есть биле́т.",
          "fullF5Text": "У мен+я есть бил+ет.",
          "fullPronEs": "U mi-niá yest bi-lét",
          "fullTranslationEs": "Tengo un billete."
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
          "fullF5Text": "Где метр+о?",
          "fullPronEs": "Gdié mi-tró",
          "fullTranslationEs": "¿Dónde está el metro?"
        },
        {
          "id": "comb-where-e2",
          "endingRu": "туале́т",
          "endingPronEs": "tua-lét",
          "endingEs": "el baño",
          "fullId": "conv-comb-14",
          "voice": "male_studio",
          "fullTextRu": "Где туале́т?",
          "fullF5Text": "Где туал+ет?",
          "fullPronEs": "Gdié tua-lét",
          "fullTranslationEs": "¿Dónde está el baño?"
        },
        {
          "id": "comb-where-e3",
          "endingRu": "ка́сса",
          "endingPronEs": "kás-sa",
          "endingEs": "la caja",
          "fullId": "conv-comb-15",
          "voice": "female_studio",
          "fullTextRu": "Где ка́сса?",
          "fullF5Text": "Где к+асса?",
          "fullPronEs": "Gdié kás-sa",
          "fullTranslationEs": "¿Dónde está la caja?"
        },
        {
          "id": "comb-where-e4",
          "endingRu": "вокза́л",
          "endingPronEs": "vag-zál",
          "endingEs": "la estación",
          "fullId": "conv-comb-16",
          "voice": "male_studio",
          "fullTextRu": "Где вокза́л?",
          "fullF5Text": "Где вокз+ал?",
          "fullPronEs": "Gdié vag-zál",
          "fullTranslationEs": "¿Dónde está la estación?"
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
          "fullF5Text": "М+ожно к+офе, пож+алуйста?",
          "fullPronEs": "Mó-zhna kó-fe, pa-zhá-lus-ta",
          "fullTranslationEs": "¿Me da un café, por favor?"
        },
        {
          "id": "comb-can-e2",
          "endingRu": "меню́, пожа́луйста?",
          "endingPronEs": "me-niú, pa-zhá-lus-ta?",
          "endingEs": "¿me trae la carta, por favor?",
          "fullId": "conv-comb-18",
          "voice": "male_studio",
          "fullTextRu": "Мо́жно меню́, пожа́луйста?",
          "fullF5Text": "М+ожно мен+ю, пож+алуйста?",
          "fullPronEs": "Mó-zhna me-niú, pa-zhá-lus-ta",
          "fullTranslationEs": "¿Me trae la carta, por favor?"
        },
        {
          "id": "comb-can-e3",
          "endingRu": "счёт, пожа́луйста?",
          "endingPronEs": "shchót, pa-zhá-lus-ta?",
          "endingEs": "¿me trae la cuenta, por favor?",
          "fullId": "conv-comb-19",
          "voice": "female_studio",
          "fullTextRu": "Мо́жно счёт, пожа́луйста?",
          "fullF5Text": "М+ожно счёт, пож+алуйста?",
          "fullPronEs": "Mó-zhna shchót, pa-zhá-lus-ta",
          "fullTranslationEs": "¿Me trae la cuenta, por favor?"
        },
        {
          "id": "comb-can-e4",
          "endingRu": "спроси́ть?",
          "endingPronEs": "spro-sít?",
          "endingEs": "¿se puede preguntar?",
          "fullId": "conv-comb-20",
          "voice": "male_studio",
          "fullTextRu": "Мо́жно спроси́ть?",
          "fullF5Text": "М+ожно спрос+ить?",
          "fullPronEs": "Mó-zhna spro-sít",
          "fullTranslationEs": "¿Se puede preguntar?"
        }
      ]
    }
  ]
}
```

---

# PARTE 3 — Clips de audio, integración y control de calidad

## Clips de audio generables (108)

| Origen | Clips por unidad | Total |
|---|---|---|
| Diálogos (6) | 6 | 24 |
| Chunks (6) | 6 | 24 |
| Retos de Constructor (4) | 4 | 16 |
| Escucha → Responde (3 × 2 clips: `-q` + `-a`) | 6 | 24 |
| Combinador (20 combinaciones) | — | 20 |
| **Total** | **22** | **108** |

## Importación (para el Ejecutor)

* `src/data/conversations.ts`: un array por unidad con `id`, `order`, `titleEs`, `subtitleEs`, `goalEs`, `dialogue`, `chunks`, `builderChallenges`, `listenRespond`; y un export `COMBINATOR` con `stems`.
* `scripts/tts/corpus_manifest.json`: una entrada por clip con `id` (= id del elemento, `…-lrN-q` / `…-lrN-a` para Escucha → Responde), `text_ru` (el campo visible) y `f5_text` (el campo F5 de la misma línea). Los 108 clips salen de los 5 bloques JSON de este documento sin reescribir nada.
* No se ha tocado ningún archivo de código: este documento es contenido y especificación.

## Declared Limits

1. **El ruso se escribió a mano y no pasó por `pymorphy3` + `ruaccent`.** El acento y el género gramatical se corrigieron a mano siguiendo `03`, pero hay que ejecutar el validador del corpus (0 % de error de acento) antes de publicar estas 108 frases.
2. **`pronEs` es una lectura didáctica, no una transcripción fonética estándar.** No modela la oposición dura/blanda completa (se marca solo con las letras `sh`, `shch`, `zh`, `ch`, `ts`), ni la palatalización de las vocales.
3. **`ɨ` (la letra `ы`) no existe en el alfabeto español.** Es la vocal que más cuesta: hay que pronunciarla como una `i` muy cerrada, con los labios algo cerrados y la lengua detrás. Aparece en `ты` y en `бу́дет`.
4. **`приве́т` se marca como `pri-viét` siguiendo la fonética estándar `[prʲɪˈvʲet]`**, donde `при` se reduce a `[ɪ]` y la sílaba tónica es `[e]` (no `[i]`, y sin ensordecer la `в`).
5. **La `г → [v]` solo se marca donde es sistemático en genitivo/pronombres** (`его́` → `yi-vó`, `сего́дня` → `si-vód-nia`), mientras `го́род` lleva `g` sonora inicial (`gó-rat`, con ensordecimiento final `д → t`). Hay contextos con `g` sonora dentro de palabra que no se han marcado.
6. **El diálogo mezcla niveles de formalidad a propósito** (la unidad 1 contrasta `ва́ши дела́` con `как дела́?`, y `до свида́ния` con `пока́`). Es intencionado, pero un principiante puede usar `ты` con un desconocido: se avisa en los `noteEs` de cada turno.
7. **Las voces son personajes ficticios** (`А́нна`, `Макси́м`, `Ка́рлос`, `Еле́на`), no hablantes reales; `female_studio` y `male_studio` son nombres de voz TTS.
8. **Los clips de audio están diseñados para una lectura lenta y limpia**, sin música de fondo ni solapamiento de voces. No se ha medido la inteligibilidad real de esas locuciones.
9. **El combinador está limitado a 5×4 = 20 combinaciones.** Es un generador didáctico, no un motor completo: no cubre plurales, Instrumental ni oraciones con verbo transitivo.
10. **Los distractores de los retos de Constructor incluyen errores de forma** (por ejemplo `Я нра́вю му́зыку`), no solo errores de significado. Se marcan como tales en la glosa, pero un alumno puede memorizar la pieza equivocada si la app no la muestra con la etiqueta de distractor.
11. **No se ha medido la dificultad real de estas frases** con ningún modelo MCER/FSRS ni con ninguna escala de frecuencia; el orden de las unidades sigue el plan de `03` (§2.2, Fase 1).
12. **Las unidades no cubren todavía** el acusativo animado frente a inanimado, el orden OVS ni el aspecto verbal: esos objetivos ya existen en `stories.ts` / `piDrills.ts` y no se duplican aquí.
13. **El bloque JSON de cada unidad es un contrato de importación, no un archivo `.ts`**: los tipos concretos (`ConversationUnit`, `Chunk`, `BuilderChallenge`, `ListenRespond`, `CombinatorStem`) tendrán que declararse en `src/types.ts` antes de importar.
14. **No se ha generado ningún WAV ni MP3.** Las 108 entradas del manifiesto salen de los campos `textRu`/`f5Text` de este documento, pero la generación y la comprobación de duración quedan para el Ejecutor.
