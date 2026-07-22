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

const responseSchema = {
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

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8'
    }
  });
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

function getGeminiText(response: GeminiResponse) {
  return response.candidates?.[0]?.content?.parts
    ?.map((part) => part.text)
    .filter(Boolean)
    .join('')
    .trim();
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

  const model = env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const geminiResponse = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: buildPrompt({
                question,
                answer,
                module: moduleName
              })
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema
      }
    })
  });

  const geminiBody = (await geminiResponse.json().catch(() => null)) as GeminiResponse | null;

  if (!geminiResponse.ok) {
    return json({ error: geminiBody?.error?.message || 'Gemini feedback request failed.' }, 502);
  }

  const text = geminiBody ? getGeminiText(geminiBody) : '';

  if (!text) {
    return json({ error: 'Gemini response did not include feedback text.' }, 502);
  }

  try {
    const feedback = JSON.parse(text) as unknown;

    if (!isFeedbackResponse(feedback)) {
      return json({ error: 'Gemini response did not match the expected feedback format.' }, 502);
    }

    return json({
      ...feedback,
      source: 'gemini',
      model
    } satisfies FeedbackApiResponse);
  } catch {
    return json({ error: 'Gemini response was not valid JSON.' }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/feedback') {
      return handleFeedback(request, env);
    }

    if (url.pathname.startsWith('/api/')) {
      return json({ error: 'Not found.' }, 404);
    }

    return env.ASSETS.fetch(request);
  }
} satisfies {
  fetch: (request: Request, env: Env) => Promise<Response>;
};
