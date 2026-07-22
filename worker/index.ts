type Env = {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
};

type FeedbackRequest = {
  question?: string;
  answer?: string;
  module?: string;
};

type FeedbackResponse = {
  grammarCorrection: string;
  naturalBusinessEnglish: string;
  consultantVersion: string;
  mainImprovement: string;
  expressions: Array<{
    phrase: string;
    meaning: string;
  }>;
};

type TranscriptionResponse = {
  transcript: string;
};

type FeedbackApiResponse = FeedbackResponse & {
  source: 'gemini';
  model: string;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message?: string;
  };
};

const DEFAULT_GEMINI_MODEL = 'gemini-3.1-flash-lite';
const MAX_AUDIO_BYTES = 8 * 1024 * 1024;

const feedbackResponseSchema = {
  type: 'object',
  properties: {
    grammarCorrection: {
      type: 'string',
      description: 'Only fix grammar. Keep as much of the user wording as possible.'
    },
    naturalBusinessEnglish: {
      type: 'string',
      description: 'A concise version a native business professional would naturally say.'
    },
    consultantVersion: {
      type: 'string',
      description:
        'The strongest version for a real SRM, ERP, procurement, supply chain, or enterprise software implementation meeting.'
    },
    mainImprovement: {
      type: 'string',
      description: 'One short Simplified Chinese explanation of the single most important improvement.'
    },
    expressions: {
      type: 'array',
      minItems: 2,
      maxItems: 4,
      items: {
        type: 'object',
        properties: {
          phrase: {
            type: 'string',
            description: 'A reusable consultant-style business expression.'
          },
          meaning: {
            type: 'string',
            description: 'Chinese meaning of the phrase.'
          }
        },
        required: ['phrase', 'meaning']
      }
    }
  },
  required: ['grammarCorrection', 'naturalBusinessEnglish', 'consultantVersion', 'mainImprovement', 'expressions']
};

const transcriptionResponseSchema = {
  type: 'object',
  properties: {
    transcript: {
      type: 'string',
      description: 'English transcript of the audio. Preserve the speaker wording. Only restore punctuation and casing.'
    }
  },
  required: ['transcript']
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8'
    }
  });
}

function isTranscriptionResponse(value: unknown): value is TranscriptionResponse {
  return Boolean(value && typeof value === 'object' && typeof (value as TranscriptionResponse).transcript === 'string');
}

function isFeedbackResponse(value: unknown): value is FeedbackResponse {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const feedback = value as FeedbackResponse;

  return (
    typeof feedback.grammarCorrection === 'string' &&
    typeof feedback.naturalBusinessEnglish === 'string' &&
    typeof feedback.consultantVersion === 'string' &&
    typeof feedback.mainImprovement === 'string' &&
    Array.isArray(feedback.expressions) &&
    feedback.expressions.length >= 2 &&
    feedback.expressions.length <= 4 &&
    feedback.expressions.every(
      (expression) => typeof expression.phrase === 'string' && typeof expression.meaning === 'string'
    )
  );
}

function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';

  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }

  return btoa(binary);
}

function getGeminiText(response: GeminiResponse) {
  return response.candidates?.[0]?.content?.parts
    ?.map((part) => part.text)
    .filter(Boolean)
    .join('')
    .trim();
}

async function callGeminiJson(env: Env, prompt: string, schema: Record<string, unknown>, parts?: Array<Record<string, unknown>>) {
  const model = env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const geminiResponse = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY || ''
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: parts ?? [
            {
              text: prompt
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: schema
      }
    })
  });

  const geminiBody = (await geminiResponse.json().catch(() => null)) as GeminiResponse | null;

  if (!geminiResponse.ok) {
    return {
      ok: false as const,
      model,
      error: geminiBody?.error?.message || 'Gemini request failed.'
    };
  }

  const text = geminiBody ? getGeminiText(geminiBody) : '';

  if (!text) {
    return {
      ok: false as const,
      model,
      error: 'Gemini response did not include text.'
    };
  }

  return {
    ok: true as const,
    model,
    text
  };
}

function buildPrompt(payload: Required<FeedbackRequest>) {
  return [
    'You are a senior UK-based enterprise software implementation consultant with over 15 years of experience delivering SRM, ERP, Procurement and Supply Chain projects.',
    'You are also an experienced English communication coach.',
    '',
    'Your task is NOT only to correct grammar.',
    'Your goal is to help Chinese implementation consultants sound like native English-speaking consultants during customer meetings, product demonstrations and solution workshops.',
    'Always prefer natural, concise, professional business English.',
    'Never rewrite simply for the sake of rewriting.',
    'If the user sentence is already natural enough, keep it.',
    'Focus on improving professionalism rather than making every sentence longer.',
    '',
    'Feedback principles:',
    '1. Preserve the user original meaning.',
    '2. Only correct real grammar mistakes.',
    '3. Explain the biggest communication issue.',
    '4. Prefer expressions commonly used by consultants.',
    '5. Prefer British business English when possible.',
    '6. Do not make the sentence unnecessarily complex.',
    '7. Do not praise excessively.',
    '8. Avoid textbook English.',
    '9. Avoid IELTS writing style.',
    '10. Imagine you are speaking in a real customer workshop.',
    '',
    'Return only JSON that matches the schema.',
    'Do not output Markdown.',
    'Do not answer like ChatGPT.',
    'Do not answer like an IELTS teacher.',
    '',
    'Field rules:',
    '- grammarCorrection: only fix grammar; keep as much of the user wording as possible.',
    '- naturalBusinessEnglish: rewrite the answer as a native business professional would naturally say it; do not become verbose.',
    '- consultantVersion: the most important output; explain the feature as an experienced consultant in a real implementation meeting; reorganise only if it improves clarity and professionalism.',
    '- mainImprovement: write one short explanation in Simplified Chinese; only explain the single most important improvement.',
    '- expressions: return 2 to 4 reusable expressions for future customer meetings; avoid generic phrases; prefer SRM, ERP, implementation and enterprise software vocabulary.',
    '',
    'Useful expression examples: trigger a requalification process; block the transaction; depending on the procurement policy; maintain supplier pricing; issue a warning; grant approval; submit a purchase requisition; place a purchase order; supplier qualification; workflow configuration; business rule; exception handling; access permission; approval workflow.',
    '',
    `Module: ${payload.module}`,
    `Question: ${payload.question}`,
    `User answer: ${payload.answer}`
  ].join('\n');
}

function buildTranscriptionPrompt() {
  return [
    'Transcribe the audio into English only.',
    'Do not correct grammar.',
    'Do not polish the sentence.',
    'Do not rewrite the speaker wording.',
    'Preserve the original wording as much as possible.',
    'Only restore punctuation and casing.',
    'Return JSON only.',
    'The JSON must match this structure: {"transcript":"..."}'
  ].join('\n');
}

async function callGeminiTranscription(env: Env, audio: File) {
  const audioBase64 = arrayBufferToBase64(await audio.arrayBuffer());

  return callGeminiJson(env, buildTranscriptionPrompt(), transcriptionResponseSchema, [
    {
      text: buildTranscriptionPrompt()
    },
    {
      inline_data: {
        mime_type: audio.type || 'audio/webm',
        data: audioBase64
      }
    }
  ]);
}

async function handleFeedback(request: Request, env: Env) {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  if (!env.GEMINI_API_KEY) {
    return json({ error: 'GEMINI_API_KEY is not configured.' }, 500);
  }

  let payload: FeedbackRequest;

  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Invalid JSON request body.' }, 400);
  }

  const question = payload.question?.trim();
  const answer = payload.answer?.trim();
  const moduleName = payload.module?.trim();

  if (!question || !answer || !moduleName) {
    return json({ error: 'question, answer, and module are required.' }, 400);
  }

  if (answer.length > 2000) {
    return json({ error: 'Answer is too long. Please keep it under 2000 characters.' }, 400);
  }

  const geminiResult = await callGeminiJson(
    env,
    buildPrompt({
      question,
      answer,
      module: moduleName
    }),
    feedbackResponseSchema
  );

  if (!geminiResult.ok) {
    return json({ error: geminiResult.error }, 502);
  }

  try {
    const feedback = JSON.parse(geminiResult.text) as unknown;

    if (!isFeedbackResponse(feedback)) {
      return json({ error: 'Gemini response did not match the expected feedback format.' }, 502);
    }

    return json({
      ...feedback,
      source: 'gemini',
      model: geminiResult.model
    } satisfies FeedbackApiResponse);
  } catch {
    return json({ error: 'Gemini response was not valid JSON.' }, 502);
  }
}

async function handleTranscribe(request: Request, env: Env) {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  if (!env.GEMINI_API_KEY) {
    return json({ error: 'GEMINI_API_KEY is not configured.' }, 500);
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return json({ error: 'Invalid multipart form data.' }, 400);
  }

  const audio = formData.get('audio');

  if (!(audio instanceof File)) {
    return json({ error: 'audio file is required.' }, 400);
  }

  if (!audio.type.startsWith('audio/')) {
    return json({ error: 'Only audio uploads are supported.' }, 400);
  }

  if (!audio.size) {
    return json({ error: 'Audio file is empty.' }, 400);
  }

  if (audio.size > MAX_AUDIO_BYTES) {
    return json({ error: 'Audio file is too large. Please keep recordings short.' }, 400);
  }

  const geminiResult = await callGeminiTranscription(env, audio);

  if (!geminiResult.ok) {
    return json({ error: geminiResult.error }, 502);
  }

  try {
    const transcription = JSON.parse(geminiResult.text) as unknown;

    if (!isTranscriptionResponse(transcription)) {
      return json({ error: 'Gemini response did not match the expected transcription format.' }, 502);
    }

    return json(transcription);
  } catch {
    return json({ error: 'Gemini transcription response was not valid JSON.' }, 502);
  }
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);

      if (url.pathname === '/api/feedback') {
        return handleFeedback(request, env);
      }

      if (url.pathname === '/api/transcribe') {
        return handleTranscribe(request, env);
      }

      if (url.pathname.startsWith('/api/')) {
        return json({ error: 'Not found.' }, 404);
      }

      return env.ASSETS.fetch(request);
    } catch (caught) {
      return json({ error: caught instanceof Error ? caught.message : 'Unexpected Worker error.' }, 500);
    }
  }
} satisfies {
  fetch: (request: Request, env: Env) => Promise<Response>;
};
