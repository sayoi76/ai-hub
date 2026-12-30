# AI HUB — Full-stack starter

AI HUB is a responsive multilingual (Kazakh / Russian / English) web app with a Node.js backend.

## Requirements
- Node.js 18 or newer
- An OpenAI API key. Keep it private; do not paste it into the HTML or send it in chat.

## Run locally
1. Extract this ZIP.
2. Open a terminal in this folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Put your API key in `.env` after `OPENAI_API_KEY=`.
6. Run `npm start`.
7. Open `http://localhost:3000` in your browser.

## Security notes
- The API key is read only by the server from `.env`.
- `.env` is excluded by `.gitignore`; never publish it.
- The API endpoint has a basic rate limit and request size limit.
- For public deployment, add authentication, stronger abuse protection, usage limits, monitoring, and HTTPS.
- API usage may incur charges. Ask a parent/guardian to help with provider account setup and billing if needed.

## Included tools
- AI Chat
- AI Writer
- AI Code
- AI Image Prompt (creates a prompt, not an image)
- Translator (Kazakh / Russian / English)

This is a starter implementation, not a production-hardened service.
