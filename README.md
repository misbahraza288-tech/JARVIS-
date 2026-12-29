# JARVIS — Personal AI Workspace

JARVIS is a practical AI workspace built around Google's Gemini models. It brings research chat, image and video generation, and a local device-preview area into one clean interface.

This repository is a work in progress. The goal is to keep the app understandable, honest about what works, and easy to run.

## What is included

- **Intelligence:** Gemini chat with Google Search grounding and source links.
- **Vision Studio:** image and video generation through the Gemini API. Model access and billing depend on the Google AI project attached to your key.
- **Presence Live:** local microphone and camera preview. It checks browser permissions and displays the camera feed; it does not start a Gemini Live conversation yet.
- **Light workspace UI:** responsive layout designed for desktop and mobile screens.

## Stack

- React 19 + TypeScript
- Vite 6
- Node.js + Express API
- Google GenAI SDK
- Lucide icons

## Requirements

- Node.js 20 or newer
- npm
- A Google Gemini API key with access to the models you intend to use

## Run locally

1. Clone this repository and enter its folder.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your key to `.env`:

```env
GEMINI_API_KEY=your_key_here
PORT=8787
```

5. Start the frontend and API server with `npm run dev`.

Vite runs on port 3000 and proxies /api requests to Express on port 8787.

## Production

Run `npm run build`, then `npm start`. Express serves the built dist folder and the API from the same origin. Set GEMINI_API_KEY in the hosting provider's server-side environment variables.

## API routes

- GET /api/health — service status, without exposing secrets
- POST /api/chat — body: { "prompt": "..." }
- POST /api/image — body: { "prompt": "..." }
- POST /api/video — body: { "prompt": "..." }

All generation routes require a server-side GEMINI_API_KEY. The server applies basic request validation and an in-memory per-IP rate limit. For a public deployment, add durable rate limiting, authentication, monitoring, and usage controls.

## Security notes

- The Gemini API key stays on the server and is not compiled into browser JavaScript.
- Do not commit .env, credentials, generated private media, or personal data.
- Camera and microphone access are requested only when the user presses the relevant control.
- Presence Live is a local preview, not an AI-powered live session at this stage.
- Image and video generation can consume paid API quota. Check current model availability and pricing before use.

## Current limitations

- Chat history and generated gallery are held in browser memory and reset on refresh.
- Authentication and multi-user accounts are not implemented.
- Gemini Live streaming, persistent storage, payments, and marketplace agent skills are not implemented.
- Model names and access can change; update the server routes when Google retires or renames a model.

## Project layout

```text
components/  React views
server/      Express API
services/    Browser API client
App.tsx      Application shell
index.html   HTML entry point
index.tsx    React entry point
```

## License

No license has been added yet. Ask the repository owner before reusing or redistributing this code.
