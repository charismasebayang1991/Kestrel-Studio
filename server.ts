import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.'),
      {statusCode: 500},
    );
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

function handleGeminiError(err: unknown, res: express.Response) {
  const e = err as {status?: number; statusCode?: number; message?: string};
  const status = e?.statusCode || e?.status || 500;
  let message = e?.message || 'Unexpected error communicating with Gemini API.';

  if (message.includes('PERMISSION_DENIED') || status === 403) {
    message = 'API key permission denied. Please verify your Gemini API key in Settings > Secrets.';
  } else if (message.includes('API_KEY_INVALID') || (status === 400 && message.toLowerCase().includes('api key'))) {
    message = 'Invalid Gemini API key. Please check your key in Settings > Secrets.';
  } else if (message.includes('RESOURCE_EXHAUSTED') || status === 429) {
    message = 'API quota reached. Please retry shortly or check your quota in Settings > Secrets.';
  }

  if (!res.headersSent) {
    res.status(status >= 400 && status < 600 ? status : 500).json({error: message});
  }
}

interface GenerateKitRequestBody {
  productName: string;
  merchant: string;
  category: string;
  network: string;
  price: number;
  commissionLabel: string;
  targetAudience: string;
  keyBenefits: string;
  painPoints: string;
  tone: string;
  channel: string;
  customDirective?: string;
}

interface StoryboardRequestBody {
  productName: string;
  merchant: string;
  targetAudience: string;
  hookLine: string;
  channel: string;
  aspectRatio: string;
  tone: string;
}

interface AuditRequestBody {
  productName: string;
  merchant: string;
  network: string;
  channel: string;
  copyText: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '2mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.post('/api/studio/generate-kit', async (req, res) => {
    try {
      const body = req.body as GenerateKitRequestBody;
      if (!body.productName?.trim()) {
        return res.status(400).json({error: 'Product name is required.'});
      }

      const ai = getGeminiClient();
      const prompt = `Produce a high-converting, studio-grade affiliate marketing production kit for the following offer:

Product: ${body.productName} (${body.merchant})
Category: ${body.category}
Affiliate Network: ${body.network} | Price: $${body.price} | Commission: ${body.commissionLabel}
Target Audience / ICP: ${body.targetAudience}
Core Differentiators & Benefits: ${body.keyBenefits}
Primary Buyer Pain Points: ${body.painPoints}
Desired Voice / Tone: ${body.tone}
Primary Production Channel: ${body.channel}
${body.customDirective ? `Additional Creative Direction: ${body.customDirective}` : ''}

Requirements:
- Ground every hook and script line in concrete product mechanics and buyer friction—zero vague hype, zero generic filler.
- Provide 4 distinct conversion angles (e.g., Problem-Agitate, Cost-of-Inaction, Workflow Comparison, Skeptic-to-Convert).
- Build a realistic, beat-by-beat production script tailored for ${body.channel} with exact timecodes, camera/visual cues, spoken lines, and crisp on-screen caption text.
- Write ready-to-publish bridge page headline, subheadline, 4 value bullets, CTA label, 3 newsletter subject lines, and a concise 150-word email feature draft.
- Include 3 real buyer objections with practical, honest response frameworks.
- Provide a clear, compliant FTC disclosure tailored to ${body.channel}.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'You are an editorial creative director and direct-response affiliate strategist. You write crisp, credible, non-hype marketing assets that maximize viewer retention and trust.',
          thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              positioningSummary: {type: Type.STRING},
              angles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: {type: Type.STRING},
                    hookLine: {type: Type.STRING},
                    targetPain: {type: Type.STRING},
                    proofMechanism: {type: Type.STRING},
                    recommendedFormat: {type: Type.STRING},
                  },
                  required: ['title', 'hookLine', 'targetPain', 'proofMechanism', 'recommendedFormat'],
                },
              },
              script: {
                type: Type.OBJECT,
                properties: {
                  title: {type: Type.STRING},
                  durationEstimate: {type: Type.STRING},
                  beats: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        timecode: {type: Type.STRING},
                        visualDirection: {type: Type.STRING},
                        spokenLine: {type: Type.STRING},
                        onScreenText: {type: Type.STRING},
                      },
                      required: ['timecode', 'visualDirection', 'spokenLine', 'onScreenText'],
                    },
                  },
                },
                required: ['title', 'durationEstimate', 'beats'],
              },
              copyAssets: {
                type: Type.OBJECT,
                properties: {
                  emailSubjectLines: {type: Type.ARRAY, items: {type: Type.STRING}},
                  newsletterBody: {type: Type.STRING},
                  bridgeHeadline: {type: Type.STRING},
                  bridgeSubheadline: {type: Type.STRING},
                  bridgeBullets: {type: Type.ARRAY, items: {type: Type.STRING}},
                  ctaButtonText: {type: Type.STRING},
                },
                required: [
                  'emailSubjectLines',
                  'newsletterBody',
                  'bridgeHeadline',
                  'bridgeSubheadline',
                  'bridgeBullets',
                  'ctaButtonText',
                ],
              },
              objections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    objection: {type: Type.STRING},
                    responseFramework: {type: Type.STRING},
                  },
                  required: ['objection', 'responseFramework'],
                },
              },
              ftcDisclosure: {type: Type.STRING},
            },
            required: ['positioningSummary', 'angles', 'script', 'copyAssets', 'objections', 'ftcDisclosure'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  app.post('/api/studio/stream-draft', async (req, res) => {
    try {
      const {productName, merchant, targetAudience, keyBenefits, format, tone, angleHook} = req.body as {
        productName: string;
        merchant: string;
        targetAudience: string;
        keyBenefits: string;
        format: string;
        tone: string;
        angleHook: string;
      };

      if (!productName?.trim()) {
        return res.status(400).json({error: 'Product name is required.'});
      }

      const ai = getGeminiClient();

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const prompt = `Write a complete, publication-ready ${format} affiliate piece for ${productName} by ${merchant}.
Target audience: ${targetAudience}
Core benefits: ${keyBenefits}
Opening hook angle: ${angleHook}
Tone: ${tone}

Format cleanly with clear section headings, concise paragraphs, exact spoken/written copy, and an explicit FTC disclosure line at the end.`;

      const stream = await ai.models.generateContentStream({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a senior affiliate copywriter and video producer. Output crisp, immediately usable copy without meta commentary.',
          thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({text})}\n\n`);
        }
      }
      res.write(`data: ${JSON.stringify({done: true})}\n\n`);
      res.end();
    } catch (err) {
      if (!res.headersSent) {
        handleGeminiError(err, res);
      } else {
        res.write(`data: ${JSON.stringify({error: (err as Error).message || 'Stream interrupted'})}\n\n`);
        res.end();
      }
    }
  });

  app.post('/api/studio/storyboard', async (req, res) => {
    try {
      const body = req.body as StoryboardRequestBody;
      if (!body.productName?.trim()) {
        return res.status(400).json({error: 'Product name is required.'});
      }

      const ai = getGeminiClient();
      const prompt = `Create a 6-scene commercial production storyboard for ${body.productName} (${body.merchant}).
Target Audience: ${body.targetAudience}
Opening Hook: ${body.hookLine}
Channel: ${body.channel} | Frame Ratio: ${body.aspectRatio} | Tone: ${body.tone}

Each scene must specify exact shot type, camera framing, lighting setup, visual action, voiceover line, concise on-screen caption (max 8 words), duration in seconds, and an AI image/video reference prompt.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a commercial director of photography specializing in high-retention creator and studio product ads.',
          thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              productionNotes: {type: Type.STRING},
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneNumber: {type: Type.INTEGER},
                    shotType: {type: Type.STRING},
                    cameraFraming: {type: Type.STRING},
                    lightingSetup: {type: Type.STRING},
                    visualAction: {type: Type.STRING},
                    audioVoiceover: {type: Type.STRING},
                    captionOverlay: {type: Type.STRING},
                    durationSeconds: {type: Type.INTEGER},
                    aiVisualPrompt: {type: Type.STRING},
                  },
                  required: [
                    'sceneNumber',
                    'shotType',
                    'cameraFraming',
                    'lightingSetup',
                    'visualAction',
                    'audioVoiceover',
                    'captionOverlay',
                    'durationSeconds',
                    'aiVisualPrompt',
                  ],
                },
              },
            },
            required: ['productionNotes', 'scenes'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  app.post('/api/studio/audit', async (req, res) => {
    try {
      const body = req.body as AuditRequestBody;
      if (!body.copyText?.trim()) {
        return res.status(400).json({error: 'Draft copy is required for compliance review.'});
      }

      const ai = getGeminiClient();
      const prompt = `Perform a strict FTC 16 CFR Part 255 endorsement compliance and paid-social ad policy audit on the following affiliate copy:

Product: ${body.productName} (${body.merchant})
Affiliate Network: ${body.network}
Target Channel: ${body.channel}

Draft Copy:
"""
${body.copyText}
"""

Evaluate:
1. Material connection / affiliate disclosure prominence & clarity (above the fold, unambiguous terms like "affiliate link" or "paid commission").
2. Unsubstantiated earnings, performance, or health/miracle claims.
3. Platform ad policy triggers (Meta, TikTok, Google Ads misleading "before/after" or absolute guarantees).
4. Provide actionable findings and a complete compliant rewrite preserving conversion strength.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a digital advertising compliance specialist and editorial counsel. Be thorough, practical, and specific.',
          thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallVerdict: {type: Type.STRING},
              summary: {type: Type.STRING},
              findings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    severity: {type: Type.STRING},
                    category: {type: Type.STRING},
                    issue: {type: Type.STRING},
                    recommendation: {type: Type.STRING},
                  },
                  required: ['severity', 'category', 'issue', 'recommendation'],
                },
              },
              compliantRewrite: {type: Type.STRING},
            },
            required: ['overallVerdict', 'summary', 'findings', 'compliantRewrite'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kestrel Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
