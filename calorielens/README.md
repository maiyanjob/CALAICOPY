# AirCal

AirCal is a mobile-first calorie tracker designed for local meal analysis on iPhone using a `gemma-4` vision runtime. The UI is optimized for a premium single-hand mobile workflow: dashboard, camera capture, and meal history.

## Run locally

1. Install dependencies with `npm install`
2. Copy `.env.example` to `.env.local`
3. Point `VITE_AIRCAL_AI_ENDPOINT` at your local OpenAI-compatible `gemma-4` endpoint
4. Start the app with `npm run dev`

## Notes

- Meal logs are stored in browser `localStorage`
- The default endpoint in `.env.example` assumes a local server at `http://127.0.0.1:11434/v1/chat/completions`
- If your local runtime needs auth, set `VITE_AIRCAL_AI_API_KEY`
