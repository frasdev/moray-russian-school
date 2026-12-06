import type { IncomingMessage, ServerResponse } from 'node:http';

export interface TutorContextPayload {
  lessonTitle?: string;
  russianSentence?: string;
  tokenSummary?: string;
  exercisePrompt?: string;
}

export interface TutorRequestBody {
  userInput: string;
  mode?: 'correct' | 'explain';
  context?: TutorContextPayload;
}

export interface TutorEnvConfig {
  MINIMAX_API_KEY?: string;
  MINIMAX_BASE_URL?: string;
  MINIMAX_MODEL?: string;
}

export interface TutorHttpResult {
  status: number;
  body: Record<string, unknown>;
}

const MAX_INPUT_LENGTH = 1000;

export function buildTutorSystemPrompt(context?: TutorContextPayload): string {
  const parts = [
    'Eres un tutor riguroso de ruso para un aprendiz adulto hispanohablante de nivel inicial (A0-A1).',
    'Responde siempre en español claro y conciso. Marca el acento tónico en cada palabra rusa polisílaba usando tilde aguda combinante (U+0301, p. ej. молоко́, бра́та) y conserva ё.',
    'Reglas lingüísticas verificadas que NUNCA debes violar:',
    '- ж, ш, ц son SIEMPRE duras; ч, щ, й son SIEMPRE blandas.',
    '- En plural, los adjetivos rusos NO distinguen género (краси́вые дома́/кни́ги/о́кна).',
    '- La prohibición estándar en imperativo negativo usa el aspecto imperfectivo (Не открыва́й окно́!); el perfectivo negativo solo expresa advertencia de acto involuntario (Не забу́дь!).',
    '- No inventes reglas ni etimologías. Si falta contexto, dilo en una frase.',
    'Estructura tu respuesta en 3 bloques cortos: (1) Corrección o diagnóstico directo, (2) Explicación breve forma-significado (caso, aspecto o fonética), (3) 1 ejemplo contrastivo útil.',
  ];

  if (context) {
    const ctxLines: string[] = [];
    if (context.lessonTitle) ctxLines.push(`Lección activa: ${context.lessonTitle}`);
    if (context.russianSentence) ctxLines.push(`Frase de contexto: ${context.russianSentence}`);
    if (context.tokenSummary) ctxLines.push(`Morfología verificada: ${context.tokenSummary}`);
    if (context.exercisePrompt) ctxLines.push(`Consigna: ${context.exercisePrompt}`);
    if (ctxLines.length > 0) {
      parts.push(`Contexto verificado de la lección:\n${ctxLines.join('\n')}`);
    }
  }

  return parts.join('\n\n');
}

export function validateTutorPayload(raw: unknown):
  | { ok: true; data: TutorRequestBody }
  | { ok: false; status: number; code: string; message: string } {
  if (!raw || typeof raw !== 'object') {
    return {
      ok: false,
      status: 400,
      code: 'invalid_payload',
      message: 'El cuerpo de la petición debe ser un objeto JSON.',
    };
  }

  const candidate = raw as Record<string, unknown>;
  const userInput = typeof candidate.userInput === 'string' ? candidate.userInput.trim() : '';
  if (!userInput) {
    return {
      ok: false,
      status: 400,
      code: 'empty_input',
      message: 'Escribe una frase en ruso o una duda antes de consultar al tutor.',
    };
  }
  if (userInput.length > MAX_INPUT_LENGTH) {
    return {
      ok: false,
      status: 400,
      code: 'input_too_long',
      message: `La entrada supera el límite de ${MAX_INPUT_LENGTH} caracteres.`,
    };
  }

  const mode = candidate.mode === 'explain' ? 'explain' : 'correct';
  const rawCtx = candidate.context;
  let context: TutorContextPayload | undefined;
  if (rawCtx && typeof rawCtx === 'object') {
    const c = rawCtx as Record<string, unknown>;
    context = {
      lessonTitle: typeof c.lessonTitle === 'string' ? c.lessonTitle.slice(0, 160) : undefined,
      russianSentence: typeof c.russianSentence === 'string' ? c.russianSentence.slice(0, 400) : undefined,
      tokenSummary: typeof c.tokenSummary === 'string' ? c.tokenSummary.slice(0, 400) : undefined,
      exercisePrompt: typeof c.exercisePrompt === 'string' ? c.exercisePrompt.slice(0, 300) : undefined,
    };
  }

  return { ok: true, data: { userInput, mode, context } };
}

export function getTutorHealth(env: TutorEnvConfig) {
  const model = env.MINIMAX_MODEL?.trim() || 'MiniMax-M3.1-Flash';
  const configured = Boolean(env.MINIMAX_API_KEY?.trim());
  return {
    ok: true,
    tutorConfigured: configured,
    provider: 'minimax',
    model,
  };
}

export async function handleTutorRequest(
  rawBody: unknown,
  env: TutorEnvConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<TutorHttpResult> {
  const apiKey = env.MINIMAX_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'missing_api_key',
        message:
          'Falta MINIMAX_API_KEY en .env.local. Copia .env.example a .env.local, añade tu clave y reinicia Vite.',
      },
    };
  }

  const parsed = validateTutorPayload(rawBody);
  if (!parsed.ok) {
    return {
      status: parsed.status,
      body: { ok: false, code: parsed.code, message: parsed.message },
    };
  }

  const baseUrl = (env.MINIMAX_BASE_URL?.trim() || 'https://api.minimax.io/anthropic').replace(/\/+$/, '');
  const model = env.MINIMAX_MODEL?.trim() || 'MiniMax-M3.1-Flash';
  const userMessage =
    parsed.data.mode === 'explain'
      ? `Duda del estudiante sobre el contexto activo:\n${parsed.data.userInput}`
      : `Corrige o evalúa esta producción en ruso del estudiante:\n${parsed.data.userInput}`;

  try {
    const response = await fetchImpl(`${baseUrl}/v1/messages`, {
      method: 'POST',
      signal: AbortSignal.timeout(25_000),
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 700,
        system: buildTutorSystemPrompt(parsed.data.context),
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    let json: {
      content?: unknown;
      model?: string;
    };
    try {
      json = (await response.json()) as typeof json;
    } catch {
      const errStatus = !response.ok && response.status ? response.status : 502;
      return {
        status: errStatus,
        body: {
          ok: false,
          code: 'upstream_invalid_json',
          message: `Error ${errStatus}: el servicio MiniMax devolvió una respuesta no válida.`,
        },
      };
    }

    if (!response.ok) {
      return {
        status: response.status >= 500 ? 502 : response.status,
        body: {
          ok: false,
          code: 'upstream_error',
          message: `Error ${response.status} al consultar MiniMax.`,
        },
      };
    }

    if (!json || !Array.isArray(json.content)) {
      return {
        status: 502,
        body: {
          ok: false,
          code: 'upstream_invalid_json',
          message: 'MiniMax devolvió una estructura de respuesta no válida.',
        },
      };
    }

    const replyText = json.content
      .filter(
        (block): block is { type: 'text'; text: string } =>
          Boolean(block) &&
          typeof block === 'object' &&
          (block as { type?: unknown }).type === 'text' &&
          typeof (block as { text?: unknown }).text === 'string',
      )
      .map((block) => block.text.trim())
      .filter(Boolean)
      .join('\n\n');

    if (!replyText) {
      return {
        status: 502,
        body: {
          ok: false,
          code: 'empty_upstream_reply',
          message: 'MiniMax respondió sin bloques de texto legibles.',
        },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        model: json.model || model,
        reply: replyText,
      },
    };
  } catch (err) {
    return {
      status: 502,
      body: {
        ok: false,
        code: 'network_error',
        message: err instanceof Error ? err.message : 'Error de red al conectar con MiniMax.',
      },
    };
  }
}

export async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > 32 * 1024) {
      throw new Error('payload_too_large');
    }
    chunks.push(buf);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return JSON.parse(text);
}

export function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}
