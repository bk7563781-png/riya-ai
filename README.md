# Riya AI — starter project

This is the first responsive, installable-web-app prototype for Riya. It can run in a modern browser and can be packaged later for Android, iOS and desktop.

## What works now
- Responsive chat-style interface
- Teach Riya: save and delete working instructions/examples
- Task list with completion and deletion
- Manual / both-mode preference
- Local browser storage
- PWA manifest and service worker

## Important limitation
This starter does **not** yet contain a connected AI model. The chat explicitly tells you this instead of pretending to think or perform tasks. The `/api/chat` endpoint is a safe placeholder. No external actions are performed.

## Run locally
1. Install Node.js (18 or newer).
2. In this folder, run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Next development steps
1. Choose an AI provider and connect it server-side using environment variables. Never put provider API keys in browser JavaScript.
2. Send the user's message plus relevant saved lessons to the model from `/api/chat`.
3. Add sign-in and encrypted cloud sync so lessons follow the user across devices.
4. Add file uploads with type/size limits and clear consent.
5. Add integrations (email, calendar, storage, video tools) one at a time, with explicit permissions and confirmation for consequential actions.
6. Package the web app for Android/iOS/desktop and test each platform.

## Safety design
- Ask before sending messages, spending money, deleting files, publishing content, or changing external accounts.
- Show a preview and a clear confirmation step before consequential actions.
- Keep an activity log and allow users to revoke connected-app permissions.

## Multimodal learning roadmap
The learning page now includes a file picker for PDFs, images, videos, office documents, text and audio. At this prototype stage it stores only a local file manifest (name/type/size), not file contents. To truly learn from files, add authenticated uploads to a private backend, malware/type/size checks, PDF/DOCX/text extraction, image understanding, video transcription/frame sampling, and audio transcription. Require the user's permission before sending content to an AI provider and provide deletion controls.

## Personal memory
A Memory page now lets the user save and delete personal working preferences in the current browser. This is device-local storage only, not cross-device cloud memory. To enable private cross-device memory, implement authentication, per-user server-side storage, encryption in transit and at rest, strict access controls, export/delete controls, and a clear retention policy. Never treat browser localStorage as secure storage for sensitive information.

## Connect Riya's AI brain (OpenAI API)
The server now uses the official OpenAI JavaScript SDK and the Responses API. The API key stays on the server and is never sent to browser JavaScript.

1. Install Node.js 18+.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add your own API key as `OPENAI_API_KEY`. Keep `.env` private and never upload it to source control.
4. Optionally set `OPENAI_MODEL` to a model available to your API project.
5. Start with your environment variables loaded, e.g. use a local dotenv runner or export the variables in your terminal, then run `npm start`.

For a simple local setup, install dotenv (`npm install dotenv`), add `import "dotenv/config";` at the very top of `server.js`, and keep `.env` in the project root. Do not share the key in ChatGPT messages or commit it to GitHub.

Riya sends the current user message, recent chat turns, and the saved lesson/memory text to the model. Treat saved notes as private content and only use notes you are comfortable processing with your selected API provider. API usage is billed separately from ChatGPT and depends on the API account's billing/credits. Check API pricing and limits before use. This connection does not yet implement cloud sync, file-content ingestion, or external app actions.
