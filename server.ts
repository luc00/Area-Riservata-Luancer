import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY non configurata sul server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export type AiTemplateType = 'whatsapp_followup' | 'bozza_preventivo' | 'riepilogo_brief';

interface GenerateAiBody {
  templateType: AiTemplateType;
  clientName: string;
  companyName?: string;
  packageName: string;
  priceFormatted: string;
  discountPercent?: number;
  notes?: string;
  tone?: 'formale' | 'cordiale' | 'diretto';
}

function buildItalianPrompt(body: GenerateAiBody): { systemInstruction: string; contents: string } {
  const toneDesc =
    body.tone === 'formale'
      ? 'tono professionale ed editoriale, dando del Lei'
      : body.tone === 'diretto'
      ? 'tono essenziale, concreto e orientato alla decisione rapida'
      : 'tono cordiale, curato e consulenziale, dando del Tu con garbo';

  const systemInstruction = `Sei il consulente senior di LUANCER & CO. (luancerco.it), boutique web & digital agency italiana dal profilo editoriale raffinato.
Scrivi esclusivamente in italiano corretto, naturale ed elegante.
Usa un ${toneDesc}.
Non inventare servizi non richiesti, sconti inesistenti o promesse tecniche irrealistiche.
Formatta il testo pronto per essere copiato e incollato direttamente su WhatsApp o email, senza commenti introduttivi né markdown superfluo.`;

  const discountLine =
    body.discountPercent && body.discountPercent > 0
      ? `Sconto applicato: ${body.discountPercent}% (prezzo finale riservato: ${body.priceFormatted}).`
      : `Prezzo di riferimento del pacchetto: ${body.priceFormatted}.`;

  const clientLabel = body.companyName
    ? `${body.clientName} (${body.companyName})`
    : body.clientName;

  if (body.templateType === 'whatsapp_followup') {
    return {
      systemInstruction,
      contents: `Prepara un messaggio WhatsApp di follow-up per il cliente ${clientLabel}.
Pacchetto selezionato: ${body.packageName}.
${discountLine}
Note / richiesta dal sito: ${body.notes || 'Nessuna nota aggiuntiva.'}
Obiettivo: ringraziare per la richiesta su luancerco.it, confermare i dettagli del pacchetto e proporre una breve call conoscitiva di 15 minuti con due fasce orarie.`,
    };
  }

  if (body.templateType === 'bozza_preventivo') {
    return {
      systemInstruction,
      contents: `Prepara una bozza sintetica di proposta commerciale / preventivo per il cliente ${clientLabel}.
Pacchetto: ${body.packageName}.
${discountLine}
Esigenze emerse: ${body.notes || 'Sito web su misura con design editoriale e ottimizzazione mobile.'}
Includi: oggetto chiaro, cosa comprende il pacchetto in 3-4 punti essenziali, investimento (${body.priceFormatted}), tempistiche indicative e prossimi step (approvazione e acconto).`,
    };
  }

  return {
    systemInstruction,
    contents: `Crea un riepilogo operativo sintetico del brief cliente per il team interno di LUANCER & CO.
Cliente: ${clientLabel}.
Pacchetto: ${body.packageName} (${body.priceFormatted}).
Note raccolte: ${body.notes || 'Richiesta standard dal modulo luancerco.it.'}
Struttura in: 1) Obiettivo del cliente, 2) Deliverable chiave inclusi nel pacchetto, 3) Domande critiche da fare nella call conoscitiva (massimo 3).`,
  };
}

const ALLOWED_OWNER_EMAIL = (
  process.env.ALLOWED_OWNER_EMAIL || 'luancerandco@gmail.com'
).toLowerCase();
const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL || 'https://fykrpvytavqdopunpajv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_EgeVLOsRtWwPZuxiFLVAhA_6v-JRJe6';

async function verifyOwnerAccessToken(authHeader: string | undefined): Promise<{
  ok: boolean;
  status: number;
  error?: string;
}> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      ok: false,
      status: 401,
      error: 'Autenticazione richiesta per utilizzare l’assistente AI.',
    };
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return { ok: false, status: 401, error: 'Token di sessione mancante.' };
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      return {
        ok: false,
        status: 401,
        error: 'Sessione scaduta o non valida. Effettua nuovamente l’accesso.',
      };
    }
    const user = (await res.json()) as { email?: string };
    if (user.email?.toLowerCase() !== ALLOWED_OWNER_EMAIL) {
      return {
        ok: false,
        status: 403,
        error: 'Accesso non autorizzato per questo account.',
      };
    }
    return { ok: true, status: 200 };
  } catch {
    return {
      ok: false,
      status: 503,
      error: 'Impossibile verificare la sessione di accesso.',
    };
  }
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'luancer-area-riservata' });
  });

  app.post('/api/ai/generate', async (req, res) => {
    const authCheck = await verifyOwnerAccessToken(req.headers.authorization);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ error: authCheck.error });
    }

    try {
      const body = req.body as GenerateAiBody;
      if (!body || !body.templateType || !body.clientName || !body.packageName) {
        return res.status(400).json({
          error: 'Parametri mancanti: specifica cliente, pacchetto e tipologia di modello.',
        });
      }

      const ai = getGeminiClient();
      const { systemInstruction, contents } = buildItalianPrompt(body);

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const text = (response.text ?? '').trim();
      if (!text) {
        return res.status(502).json({
          error: 'Il modello non ha restituito testo utile. Riprova tra qualche istante.',
        });
      }

      return res.json({ text });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Errore imprevisto durante la generazione AI.';
      console.error('Errore /api/ai/generate:', message);

      if (message.includes('GEMINI_API_KEY')) {
        return res.status(503).json({
          error: 'Chiave Gemini API non configurata in Settings > Secrets.',
        });
      }
      return res.status(500).json({
        error: `Impossibile generare il contenuto AI: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer, loadConfigFromFile } = await import('vite');
    const loaded = await loadConfigFromFile({ mode: 'development', command: 'serve' });
    const baseConfig = loaded?.config ?? {};

    const disableHmrWsPlugin = {
      name: 'disable-hmr-websocket',
      enforce: 'post' as const,
      transform(code: string, id: string) {
        const cleanId = id.split('?')[0].replace(/\\/g, '/');
        if (cleanId.endsWith('/vite/dist/client/client.mjs')) {
          return code.replace(
            /let wsTransport = createWebSocketModuleRunnerTransport\(\{[\s\S]*?\}\);/,
            'let wsTransport = { async connect() {}, async disconnect() {}, async send() {} };'
          );
        }
      },
    };

    const vite = await createViteServer({
      ...baseConfig,
      configFile: false,
      plugins: [...(baseConfig.plugins ?? []), disableHmrWsPlugin],
      server: {
        ...(baseConfig.server ?? {}),
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`LUANCER & CO. Area Riservata attiva su http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Errore avvio server:', err);
  process.exit(1);
});
