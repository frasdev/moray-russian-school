import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import {
  getPronunciationHealth,
  handlePronunciationRequest,
  readPronunciationJsonBody,
  shutdownPronunciationWorker,
} from './server/pronunciationProxy';
import { getTutorHealth, handleTutorRequest, readJsonBody, sendJson, type TutorEnvConfig } from './server/tutorProxy';

function localTutorPlugin(env: TutorEnvConfig): Plugin {
  return {
    name: 'moray-local-tutor',
    configureServer(server) {
      server.httpServer?.once('close', () => {
        shutdownPronunciationWorker();
      });

      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0];
        if (url === '/api/health' && req.method === 'GET') {
          sendJson(res, 200, getTutorHealth(env));
          return;
        }
        if (url === '/api/tutor' && req.method === 'POST') {
          try {
            const payload = await readJsonBody(req);
            const result = await handleTutorRequest(payload, env);
            sendJson(res, result.status, result.body);
          } catch (err) {
            const isTooLarge = err instanceof Error && err.message === 'payload_too_large';
            sendJson(res, isTooLarge ? 413 : 400, {
              ok: false,
              code: isTooLarge ? 'payload_too_large' : 'invalid_json',
              message: isTooLarge ? 'La petición excede el tamaño máximo permitido.' : 'JSON inválido.',
            });
          }
          return;
        }
        if (url === '/api/pronunciation/health' && req.method === 'GET') {
          sendJson(res, 200, getPronunciationHealth());
          return;
        }
        if (url === '/api/pronunciation' && req.method === 'POST') {
          try {
            const payload = await readPronunciationJsonBody(req);
            const result = await handlePronunciationRequest(payload);
            sendJson(res, result.status, result.body);
          } catch (err) {
            const isTooLarge = err instanceof Error && err.message === 'payload_too_large';
            sendJson(res, isTooLarge ? 413 : 400, {
              ok: false,
              code: isTooLarge ? 'payload_too_large' : 'invalid_json',
              message: isTooLarge ? 'El audio excede el tamaño máximo permitido.' : 'JSON inválido.',
            });
          }
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const loaded = loadEnv(mode, process.cwd(), '');
  const tutorEnv: TutorEnvConfig = {
    MINIMAX_API_KEY: loaded.MINIMAX_API_KEY ?? process.env.MINIMAX_API_KEY,
    MINIMAX_BASE_URL: loaded.MINIMAX_BASE_URL ?? process.env.MINIMAX_BASE_URL,
    MINIMAX_MODEL: loaded.MINIMAX_MODEL ?? process.env.MINIMAX_MODEL,
  };

  return {
    plugins: [react(), localTutorPlugin(tutorEnv)],
    test: {
      environment: 'node',
    },
  };
});
