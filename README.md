# SRM English Feed

A lightweight React/Vite PWA for professional English practice in SRM, procurement, supplier management, and enterprise software implementation scenarios.

The app keeps one fixed flow: Question -> Answer -> Feedback -> Next Question. It is not a chatbot.

## Architecture

```text
PWA frontend
-> Record Audio or type an answer
-> POST /api/transcribe
-> Editable transcript
-> POST /api/feedback
-> Cloudflare Worker
-> Gemini API
-> structured JSON feedback
```

The frontend never stores or calls the Gemini API key directly. The key is read only by the Worker from `env.GEMINI_API_KEY`.

Static files are built into `dist/` by Vite and served by Cloudflare Workers Static Assets through the `ASSETS` binding.

## Voice Transcription

The recording flow is:

```text
Question
-> Record Audio
-> Upload Audio
-> Gemini Transcription
-> Editable Transcript
-> Get Feedback
-> Feedback
```

The browser uses the native `MediaRecorder` API. No third-party recording library is used.

Audio is uploaded to the Worker as `multipart/form-data`:

```text
POST /api/transcribe
field: audio
```

The Worker calls Gemini with `GEMINI_API_KEY` and returns:

```json
{
  "transcript": "The user's English answer with punctuation and casing restored."
}
```

Transcription rules:

- English transcription only
- No grammar correction
- No polishing
- Preserve the user's original wording
- Only restore punctuation and casing

After transcription, the result is placed in the existing text box so the user can edit it before clicking `Get Feedback`.

## Feedback Modes

The frontend supports two modes:

```bash
VITE_FEEDBACK_MODE=api
VITE_FEEDBACK_MODE=mock
```

- `api`: calls `POST /api/feedback`. This is the default.
- `mock`: uses preset feedback from `public/questions.json` for frontend-only testing.

No API key may use a `VITE_` prefix.

## Gemini Worker Configuration

Required Worker secret:

```text
GEMINI_API_KEY
```

Optional Worker variable:

```text
GEMINI_MODEL
```

If `GEMINI_MODEL` is not set, the Worker defaults to:

```text
gemini-3.1-flash-lite
```

The Worker returns:

```json
{
  "grammarCorrection": "只纠正明确的语法和用词错误",
  "naturalBusinessEnglish": "更自然的商务英语版本",
  "consultantVersion": "像资深企业软件实施顾问在客户会议中的表达",
  "mainImprovement": "用中文简要解释最主要的问题",
  "expressions": [
    {
      "phrase": "值得学习的英文表达",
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

Frontend-only mock mode:

```bash
cp .env.example .env
npm run dev
```

Local Worker + Static Assets mode:

```bash
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` and set:

```text
GEMINI_API_KEY=your-local-gemini-api-key
GEMINI_MODEL=gemini-3.1-flash-lite
```

Then run:

```bash
npm run worker:dev
```

This command builds the React app and starts Wrangler with the Worker serving `/api/transcribe`, `/api/feedback`, and the static PWA.

Recording requires a secure origin. Localhost and Wrangler local dev are supported by modern browsers.

## Build And Type Check

```bash
npm run typecheck
npm run build
```

The production frontend build is written to:

```text
dist/
```

## Deploy With Wrangler

Set the production secret:

```bash
npx wrangler secret put GEMINI_API_KEY
```

Deploy:

```bash
npm run build
npx wrangler deploy
```

You can also run the package script:

```bash
npm run deploy
```

The Worker deployment is configured in:

```text
wrangler.jsonc
```

Important settings:

- `main`: `worker/index.ts`
- `assets.directory`: `./dist`
- `assets.binding`: `ASSETS`
- `assets.not_found_handling`: `single-page-application`
- `assets.run_worker_first`: `["/api/*"]`

## iPhone Check

1. Open the deployed Worker URL in iPhone Safari.
2. Confirm the first screen shows a question immediately.
3. Type an English answer.
4. Or tap `Record`, speak an answer, and tap `Stop`.
5. Confirm the transcript fills the text box.
6. Edit the transcript if needed.
7. Tap `Get Feedback`.
8. Confirm grammar correction, natural business English, consultant version, main improvement, and useful expression fields appear.
9. Tap `Next Question`.
10. Use Safari Share -> Add to Home Screen.
11. Open SRM English from the home screen.

## Project Structure

```text
worker/
└── index.ts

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
