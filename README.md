# Assistive Story Companion — Storybook Edition
## A bilingual, accessible children's storybook

Complete VS Code source project, enhanced from Christy John's existing Assistive Story Companion. React + JavaScript frontend, Node.js HTTP backend, optional Gemini generation, browser-based narration. Original age-friendly library: **39 stories, 78 English/Malayalam language versions**. The blue-bird category alone has 9 distinct plots in both languages. Six text-based categories, search, favorites, recent history, adjustable type, night reading, comprehension questions for AI stories, voice input where supported, and narration with pause, resume, stop and speed control.

## 1. Run on Windows in VS Code

### One-command launch (recommended)

Extract the ZIP into its own folder and open that folder in VS Code. It contains package.json directly at the top level. Open a PowerShell terminal and run:

```powershell
.\RUN_STORYBOOK.cmd
```

The launcher restores Node.js PATH in its own process (when installed in the default Windows location), installs dependencies if needed, creates .env if missing, and launches the server. It never overwrites an existing .env. Open http://127.0.0.1:3000 in your browser. To enable AI, open the new .env and enter your API key privately; restart the server afterward. A key is not included in the ZIP. Free library mode works without it.

### Manual setup (alternative)

1. Extract the ZIP. Open the extracted folder in VS Code (the folder containing package.json).
2. Install Node.js **22.9 or later** if it is not already installed. Node.js 24 LTS is recommended. Restart VS Code after installing, then open Terminal > New Terminal.
3. Run:

```powershell
node -v
npm.cmd ci
Copy-Item .env.example .env
```

4. Open the new **.env** file in VS Code. Paste your new free Gemini API key only into the line after `GEMINI_API_KEY=`. Save it. Do not add quotation marks, spaces, or share the key. If you leave the field empty, the free 39-story library and narration still work. This is a server-only key; no prompt to enter a key in the browser.
5. Run:

```powershell
npm.cmd run dev
```

6. Open **http://127.0.0.1:3000** in Chrome or Edge. Keep the terminal running. Ctrl+C stops it. After changing .env or source files, stop and restart. To run automated tests: `npm.cmd test`.

On macOS/Linux, use `npm ci`, `cp .env.example .env` and `npm run dev`. VS Code tasks are also included (Terminal > Run Task).

**Free Gemini setup:** Visit https://aistudio.google.com/apikey and create a key in a project explicitly marked Free tier with no Cloud Billing linked. Never enable billing. In .env set GEMINI_API_KEY to your key and GEMINI_FREE_TIER_CONFIRMED=yes. Restart. This confirmation is manual; the app cannot independently verify billing status. Quota exhaustion stops generation, with no paid provider fallback. If free access is unavailable, use the library. Google may use free-tier prompts for service improvement; never submit personal data. Review current Google terms, especially age restrictions, before commercial or child-facing deployment. Adult-operated testing only until terms and safety are verified.

## 2. How to use it

- Discover: use categories, search in either language, and Show more stories. Each library story has a complete English and Malayalam version. Switch the language in the header to read the equivalent story or localize the library UI.
- Create: enter a theme, choose language, age, genre and length, then click Generate story. AI is enabled when a key is configured (the first request verifies API access). Every request asks for a fresh original plot and includes previous titles/openings for that theme and language, with a duplicate-title/opening retry. There is no guarantee every AI result will be completely unique.
- Try creating "little blue bird" twice in English and twice in Malayalam: compare titles and plots. AI stories are stored in the original generation language. To get the other language, switch the header language and generate again. Without a key, the creation screen transparently offers **related curated stories**, not simulated AI output. For an unmatched theme, it cycles through the general library.
- My books: saved stories, recently read, AI creations (up to 150 locally stored creations; delete creations to make space). These are local to this browser, not synced to other devices. Browser storage can be cleared or become full; this is not durable cloud storage. No accounts or personal child profiles.
- Read: play, pause, resume, stop, change font size, night theme and reading speed. Mark a book read. Generated stories have a moral and a short three-choice question. The original curated books have discussion prompts.
- Voice input uses browser SpeechRecognition, which may be unavailable, requires microphone permission, and may send audio to your browser provider. Typing always works.

## 3. English and Malayalam narration

No additional operating-system speech voice pack is required. English uses a matching browser voice when one exists, with an included basic eSpeak voice as fallback. Malayalam defaults to the Piper Meera neural voice: an included WASM engine with a **~63 MB voice model fetched on first use** from its pinned public repository. Download and preparation progress is shown; a slower PC or connection may take minutes. The browser stores the model in its cache if supported. Narration is processed on-device. Narration text is not sent to Gemini for speech. Basic voice remains available if the neural voice fails or the internet connection is unavailable.

If browser downloading fails or you want to prepare the Malayalam model ahead of a demo, run this in the project terminal with internet access:

```powershell
npm.cmd run voice:download
```

This optional command downloads/verifies the pinned model into public/neural/meera.onnx; it is ignored by Git. Restart the app; subsequent speech can use this local file. It does not install a Windows voice. The model is intentionally not bundled in the ZIP. Meera is more natural than the basic voice, but pronunciation, dialect and pacing can vary; check the audio with a fluent Malayalam speaker before presenting or using it with children. If a particular word sounds wrong, revise the wording or compare voices. Basic voice is less natural. On mobile or low-memory devices use short stories. English and Malayalam read-aloud audio were previously exercised on the earlier demo; this package retains those engines. A fresh live end-to-end audio and paid AI verification must be performed on the target device.

## 4. Architecture

```
Assistive_Storybook/
  src/                 React UI, curated stories, voice controller
  server/ai.js         Responses + moderation, schema and language validation
  server/app.js        Local HTTP server, origin checks, quotas, static assets
  server.js            Startup and frontend build
  public/              HTML, CSS, narration workers/engines
  scripts/             Optional pinned-voice download
  tests/               Node unit and HTTP integration tests
  licenses/            Third-party notices
  .vscode/             Install, run and test tasks
  RUN_STORYBOOK.cmd   One-command Windows launcher
  .env.example        Configuration template; never distribute .env
  package.json         Dependencies/scripts
```

The app binds to 127.0.0.1 only. It has no database, login or exposed cloud endpoint. React renders content as text. Key stays in Node backend. Origin checks, rate limits (default 6 requests/minute and 40/day per running server, including failed requests), a cap of 2 concurrent generation calls, API error handling, age-oriented instructions, Gemini safety filters and schema checks are implemented. Moderation and generation may still make mistakes and are **not guarantees of safety**. Do not enter personal names, contact details or other personal information; only story themes should be submitted. Gemini is an external service; free-tier data handling may include service improvement. Read its current data controls.

## 5. Test and troubleshoot

```powershell
npm.cmd test
```

Automated tests check the 39 pairs, nine distinct bird stories, mocked English/Malayalam APIs, duplicate retry, invalid input, safety and quota paths, local HTTP and accidental key exposure. Mock AI tests do not spend credits or call your account. Test both languages with your own key after the local setup.

- "AI usage limit reached": check the usage and billing dashboard in your own API project. This is not controlled by ChatGPT Plus. The local limit also resets when server restarts; do not use it as a financial hard cap.
- "API key or model access is not valid": verify your .env privately, model permission and billing, then restart.
- If port 3000 is busy, set PORT=3001 in .env, restart and open http://127.0.0.1:3001.
- If Malayalam voice does not download, try the optional voice download command, verify your internet connection, and retry. Check your browser console for errors. Basic voice is available meanwhile.
- If PowerShell blocks npm.ps1, keep using npm.cmd as shown, not a security policy change.
- If Malayalam letters are absent, confirm the browser has a Malayalam text font (Windows usually includes Nirmala UI). A text font is different from an installed speech voice.
- To undo local data, use My books' history/creations deletion or clear site storage. Do not delete .env unintentionally.

## 6. Before selling or exposing to the public

This is a fully runnable **local application / commercial demonstration**, not a claim of public production readiness. To serve children publicly, implement adult-managed accounts/consent and privacy review, persistent database with backups, authentication/authorization, HTTPS, budget controls and server-side distributed per-user quotas, abuse monitoring, human review of generated material, accessibility testing with the actual target children, and security testing. Externalize the API key using a production secrets store. Configure project billing alerts and restrictions; do not hand your personal key to a buyer. Do not use public hosting just by changing the bind address. Confirm licensing and corresponding-source obligations for redistribution of speech engines and especially the Malayalam voice dataset (its model card points to dataset terms rather than a clear commercial grant). Retain all third-party notices. The target experience is a bilingual storybook—not a therapeutic or educational outcome guarantee.

## 7. Credits

Original curated bilingual story text developed for this project. This professional release uses an image-free library with concise story previews. The neural voice uses Piper Meera, ONNX Runtime and a Piper phonemizer WASM. The independent fallback uses eSpeak NG. See public/neural/SOURCE.txt, MEERA-MODEL-CARD.txt, public/speech/LICENSE.txt, SOURCE.txt and BUILD.md, and licenses/. Existing engines and credit files have been retained; model file is obtained from its source rather than redistributed. React, React DOM and esbuild are installed via npm. Commercial distributors must independently review all licensing obligations.
