# SRM English Feed

A lightweight React/Vite PWA for professional English practice in SRM, procurement, supplier management, and enterprise software implementation scenarios.

The app keeps the fixed flow: Question -> Answer -> Feedback -> Next Question. It is not a chatbot.

## Feedback Modes

The frontend supports two modes:

```bash
VITE_FEEDBACK_MODE=mock
VITE_FEEDBACK_MODE=api
```

- `mock`: uses preset feedback from `public/questions.json`.
- `api`: sends the answer to `POST /api/feedback`, which runs as a Cloudflare Pages Function and calls Gemini.

Use `mock` for local frontend-only development. Use `api` when Cloudflare Functions and `GEMINI_API_KEY` are configured.

## Gemini API Configuration

The Gemini API key must never be placed in frontend code.

Set this Cloudflare Pages secret:

```text
GEMINI_API_KEY
```

Optional environment variable:

```text
GEMINI_MODEL
```

If `GEMINI_MODEL` is not set, the Worker defaults to:

```text
gemini-2.5-flash-lite
```

The request flow is:

```text
PWA frontend
-> POST /api/feedback
-> Cloudflare Pages Function
-> Gemini API
-> structured JSON feedback
```

The API response shape is:

```json
{
  "corrected": "Only clear grammar and wording corrections",
  "natural": "More natural business English version",
  "mainIssue": "中文简要解释最主要的问题",
  "expressions": [
    {
      "phrase": "useful English phrase",
      "meaning": "中文含义"
    }
  ]
}
```

## Local Development

Install dependencies:

```bash
npm install
```

Run frontend-only mock mode:

```bash
cp .env.example .env
npm run dev
```

Run with local Cloudflare Pages Functions:

```bash
VITE_FEEDBACK_MODE=api npm run build
npx wrangler pages dev dist
```

For local API testing, provide the Gemini secret to Wrangler when prompted, or use Wrangler's local environment support.

## Build

```bash
npm run build
```

The production build is written to:

```text
dist/
```

## Cloudflare Pages Deployment

Cloudflare Pages settings:

- Framework preset: `Vite`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: repository root

Set production environment variables in Cloudflare Pages:

```text
VITE_FEEDBACK_MODE=api
GEMINI_MODEL=gemini-2.5-flash-lite
```

Set production secret:

```text
GEMINI_API_KEY
```

Cloudflare will deploy the Pages Function from:

```text
functions/api/feedback.ts
```

## Deployment Option 1: Connect GitHub

1. Commit and push this project to GitHub.
2. Open Cloudflare Dashboard.
3. Go to Workers & Pages.
4. Create a Pages project and connect the GitHub repository.
5. Select the `Vite` framework preset.
6. Set build command to `npm run build`.
7. Set output directory to `dist`.
8. Add `VITE_FEEDBACK_MODE=api`.
9. Add `GEMINI_MODEL` if you want a model other than the default.
10. Add the `GEMINI_API_KEY` secret.
11. Deploy.

## Deployment Option 2: Direct Upload

Direct Upload is still possible for frontend-only mock mode.

For real Gemini feedback, use GitHub-connected Cloudflare Pages or another deployment path that includes Pages Functions and secrets.

## iPhone Check

1. Open the deployed URL in iPhone Safari.
2. Confirm the first screen shows a question immediately.
3. Type an English answer.
4. Tap `Get Feedback`.
5. Confirm loading appears while feedback is requested.
6. Confirm corrected, natural, main issue, and useful expression fields appear.
7. Tap `Next Question`.
8. Use Safari Share -> Add to Home Screen.
9. Open SRM English from the home screen.

## Project Structure

```text
functions/
└── api/
    └── feedback.ts

src/
├── components/
│   ├── AnswerInput.tsx
│   ├── FeedbackCard.tsx
│   └── QuestionCard.tsx
├── services/
│   └── feedbackService.ts
├── types/
│   └── question.ts
├── App.tsx
├── main.tsx
└── styles.css

public/
├── questions.json
└── icons/
```
