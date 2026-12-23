# Assistive Story Companion

A React and Node.js reconstruction of a bilingual storytelling project. Type or dictate a theme, choose English or Malayalam, adjust the reading size and listen to the story.

![Sample story screen](Preview.png)

## Quick demo

Download and open Demo.html in a browser. This standalone sample inserts your theme into a fixed story in either language. It never calls OpenAI. Rebuild it with `node demo.js` after editing the source.

## Run locally

Install Node.js 22.9 or newer. Open PowerShell inside the extracted folder containing package.json.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd start
```

Open http://127.0.0.1:3000 and leave PowerShell running. Press Ctrl+C to stop. On macOS or Linux use npm in place of npm.cmd.

## Optional AI generation

Copy .env.example to .env in the project folder. Set OPENAI_API_KEY in that local file and restart the server. The mode label changes to OpenAI mode. The default model is gpt-4.1-mini. Change OPENAI_MODEL if needed. API access and billing are separate from ChatGPT subscriptions. Never publish .env or embed secrets in browser code.

The server binds to loopback only. This is a local demo. Add authentication, usage controls and content safeguards before hosting a shared service. Review generated stories before using them with children.

## Accessibility and privacy

Use Tab to navigate and Enter to submit a theme. Speech input requires a compatible browser and microphone permission. Speech services may process audio remotely. Narration depends on installed browser or system voices, including a Malayalam voice for Malayalam playback. Typed input and reading remain available without speech. Avoid entering personal information. AI mode sends the theme to OpenAI. This app does not save story history.

## GitHub

Commit the extracted source and demo, excluding node_modules and .env. For a static GitHub Pages demo, serve Demo.html directly. AI mode requires the Node server.
