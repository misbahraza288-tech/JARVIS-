# JARVIS — Personal AI Workspace

JARVIS is a lightweight personal AI workspace built with React, TypeScript, Node.js and Google's Gemini API. It combines research chat, browser-native voice controls, local conversation memory, image/video generation and a small utilities area.

This project is actively evolving. Features are described as they currently work; a visual preview is not presented as a completed AI integration.

## Features

### Intelligence
- Gemini chat powered by Gemini 2.5 Flash.
- Google Search grounding with source links when available.
- Recent conversation context is sent with each new chat request.
- Up to 80 messages are retained in browser local storage.
- User-approved memory notes can be edited or cleared; they stay in the current browser and are included as context in chat requests.
- Export conversation to a text file or clear local chat history.

### Voice
- Speech input uses the browser Web Speech API when supported.
- Speech output uses the browser's speech synthesis voices.
- Hindi speech recognition is selected by default.
- Voice availability and voice quality vary by browser, operating system and installed voices. This is not Gemini Live streaming.

### Vision Studio
- Image and video generation through Gemini API models.
- Model access, quota and billing depend on the Google AI project attached to the server key.
- Generated media is currently held in the browser session; it is not a permanent cloud gallery.

### Tools & utilities
- A calculator with a small arithmetic parser (no JavaScript eval).
- Local device clock and date.
- Quick links to common websites.

### Presence Live
- Local camera and microphone permission check.
- Camera preview stays in the browser tab.
- No camera or microphone stream is sent to Gemini.
- This is not a live AI conversation.

## Technology

- React 19 and TypeScript
- Vite 6
- Tailwind CSS
- Node.js and Express
- Google GenAI SDK
- Lucide icons

## Requirements

- Node.js 20 or newer
- npm
- A Gemini API key with access to the models enabled for your project

## Local development

1. Clone this repository.
2. Install packages: `npm install`.
3. Copy `.env.example` to `.env`.
4. Add the API key to the server environment:

```env
GEMINI_API_KEY=your_key_here
PORT=8787
```

5. Start both the API and frontend:

```bash
npm run dev
```

Vite serves the frontend on port 3000 and proxies `/api` requests to Express on port 8787.

## Production

Build the frontend with `npm run build`, then run `npm start`. Express serves the generated `dist` directory and API routes from the same origin. Configure `GEMINI_API_KEY` as a server-side environment variable on your host. Never put the key in frontend code or commit your `.env` file.

## API

- `GET /api/health` — service status and whether a server key is configured (does not return the key).
- `POST /api/chat` — prompt, recent conversation turns and optional user-approved memory notes.
- `POST /api/image` — image prompt.
- `POST /api/video` — video prompt.

The server validates request sizes and applies a basic in-memory per-IP rate limit. That limit is not a replacement for production authentication, durable rate limiting, abuse monitoring or spending controls.

## Privacy and security

- Gemini requests are made by the server; the API key is not bundled into browser JavaScript.
- Conversation history and memory notes are stored in the current browser's local storage. Anyone with access to that browser profile may be able to view them.
- Memory notes are sent to the configured Gemini API with chat requests. Do not store passwords, payment details or sensitive personal information.
- Clear chat and edit/delete memory from the Intelligence screen.
- Camera and microphone permissions are requested only after the user presses the relevant controls.
- AI generation may consume paid quota. Check your Google AI project model access and pricing before enabling it for other users.

## Current limitations

- No user accounts, cloud sync, encrypted server-side memory or multi-device history.
- No Gemini Live streaming session yet.
- No autonomous desktop control, email sending, messaging, payments or third-party agent marketplace integration.
- Browser voice features are not available in every browser.
- Image/video generation model identifiers and access can change. Confirm availability in your Google AI project.
- The in-memory rate limiter is intended for basic protection during development, not a public multi-user launch.

## Project structure

```text
components/  React workspace screens
server/      Express API and Gemini integration
services/    Frontend API client
App.tsx      Application shell and view routing
types.ts     Shared app types
```

## License

No license has been added. Ask the repository owner before reusing or redistributing this code.
