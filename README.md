# SRM English Feed

A lightweight React/Vite PWA for professional English speaking practice in SRM and procurement scenarios.

The first phase is intentionally simple: Question -> Answer -> Feedback -> Next Question. It does not use OpenAI, speech recording, login, a database, or any backend service.

## Features

- Opens directly to a practice question
- Loads sample questions from `public/questions.json`
- Lets the user type an English answer
- Shows preset feedback after clicking `Get Feedback`
- Moves to the next question with `Next Question`
- Saves the current question and draft answer in `localStorage`
- Includes PWA manifest, icons, and basic service worker support through `vite-plugin-pwa`
- Builds to `dist/` for Cloudflare Pages

## Local Development

Install dependencies:

```bash
npm install
```

Start the local dev server:

```bash
npm run dev
```

Build the production version:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Cloudflare Pages Configuration

- Framework preset: `Vite`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: repository root

No server, database, or environment variables are required for phase one.

## Deployment Option 1: Connect GitHub

1. Commit this project to GitHub.
2. Open Cloudflare Dashboard.
3. Go to Workers & Pages.
4. Create a Pages project and connect the GitHub repository.
5. Select the `Vite` framework preset.
6. Confirm the build command is `npm run build`.
7. Confirm the output directory is `dist`.
8. Deploy the project.
9. Open the generated `pages.dev` URL.

## Deployment Option 2: Direct Upload

1. Run:

```bash
npm run build
```

2. In Cloudflare Pages, choose Direct Upload.
3. Upload the generated `dist` folder.
4. Deploy and open the public URL.

## iPhone Check

1. Open the deployed URL in iPhone Safari.
2. Confirm the first screen shows a question immediately.
3. Type an English answer.
4. Tap `Get Feedback`.
5. Tap `Next Question`.
6. Use Safari Share -> Add to Home Screen.
7. Open SRM English from the home screen.

## Project Structure

```text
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

Future AI feedback can replace `src/services/feedbackService.ts` with a call to `POST /api/feedback` without changing the page flow.
