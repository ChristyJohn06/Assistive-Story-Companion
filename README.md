# Assistive Story Companion

Read a story in English, switch to മലയാളം, and listen at your own pace. Parents and teachers can use the same story for bedtime reading, vocabulary practice or a short comprehension quiz.

[Run the web app](#getting-started) · [Explore the paid skill](#agensi-publication) · [View screenshots](docs/screenshots/)

## Project background and acknowledgements

My teammates and I developed the original Assistive Story Companion for Buds School, Dhoni, as a group project during our MCA. I’m grateful to them for their contributions to that first version.

After the academic project ended, I independently upgraded the application and developed the commercial AI agent skill. I published the skill on Agensi in December 2026.

## Storybook Edition

This repository contains the **React and Node.js web app**. Its 39 bilingual stories work without an API key. Configure Google Gemini to generate new stories from a theme.

| Discover stories | Read in Malayalam |
| --- | --- |
| ![English library with category filters and story cards](Preview.png) | ![The lost feather in Malayalam with narration controls](docs/screenshots/storybook-malayalam.png) |

Try opening **The lost feather** under **Little birds**. Select **മലയാളം** to read the same story in Malayalam, then use the playback controls to hear it aloud.

## Agensi publication

**Assistive Story Companion – English & Malayalam** by Christy John  
Published on Agensi in December 2026 · Version 1.0 · US$23.99 one-time purchase at launch

[View Assistive Story Companion on Agensi](https://www.agensi.io/skills/assistive-story-companion-english-malayalam)

![Agensi cover showing The lost feather in the bilingual reader](docs/screenshots/01-Agensi-Cover.png)

The paid skill runs in a compatible AI agent. It includes 41 bilingual stories and can create a story around a child's interests, retell it with a different ending, or add vocabulary exercises and questions.

> Write a short story for a seven-year-old about an elephant who loves to paint. Give me the English and Malayalam versions, then ask three questions about the story.

For a downloadable HTML reader, use an agent with Python 3.9+ and file creation enabled. The exported reader supports offline synthetic narration, adjustable text size, playback speed and night mode. Each language can contain up to 4,000 characters including the title. An adult should review generated stories before sharing them with children.

**The paid skill is distributed separately through Agensi.** This repository includes its public previews only. The skill package, instructions and reader generator remain private.

### Agensi reader gallery

| English | Malayalam |
| --- | --- |
| ![The lost feather in English](docs/screenshots/02-Reader-English.png) | ![The same story in Malayalam](docs/screenshots/03-Reader-Malayalam.png) |

[Offline narration](docs/screenshots/04-Reader-Narration.png) · [Night mode](docs/screenshots/05-Reader-Night.png) · [Reading quiz](docs/screenshots/06-Reader-Quiz.png)

## Storybook Edition features

### Bilingual Story Library

- 39 original curated stories.
- 78 English and Malayalam story versions.
- Six story categories.
- Language switching.
- Story search and discovery.
- Personalized reading experience.

### AI-Powered Story Generation

- Google Gemini AI integration.
- Custom story generation based on user-provided themes.
- English and Malayalam story generation.
- Customizable age group, genre and story length.
- Moral lessons and comprehension questions.
- Duplicate story detection and retry mechanisms.
- Curated story recommendations when AI is unavailable.

### Voice and Narration

- English and Malayalam text-to-speech narration.
- Malayalam neural narration using Piper Meera.
- Browser-based speech synthesis.
- eSpeak NG fallback narration.
- Voice-based theme input on supported browsers.
- Play, pause, resume and stop controls.
- Adjustable narration speed.

### Personal Story Collection

- Save favourite stories.
- View recently read stories.
- Store AI-generated stories.
- Manage personal story collections.
- Browser-based local storage.

### Accessibility and Reading Controls

- Adjustable font size.
- Night reading mode.
- Keyboard navigation.
- Customizable reading speed.
- Accessible reading interface.
- Text and voice-based interaction.

### Interactive Learning

- Story-based comprehension questions.
- Multiple-choice quizzes for AI-generated stories.
- Moral lessons.
- Discussion prompts for curated stories.

## Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Backend | Node.js |
| Generative AI | Google Gemini API |
| Voice Input | Web Speech API |
| English Narration | Browser Speech Synthesis, eSpeak NG |
| Malayalam Narration | Piper Meera, ONNX Runtime, WebAssembly |
| Local Storage | Browser LocalStorage |
| Build Tool | esbuild |
| Testing | Node.js Test Runner |
| Version Control | Git and GitHub |

## Application Architecture

```text
User Interface
      |
      v
React.js Frontend
      |
      +----------------------+
      |                      |
      v                      v
Curated Story Library    Node.js Backend
      |                      |
      |                      v
      |                Google Gemini API
      |                      |
      +----------+-----------+
                 |
                 v
          Story Presentation
                 |
      +----------+-----------+
      |          |           |
      v          v           v
  Narration    Quizzes    Local Storage
```

The application uses a React-based frontend and a lightweight Node.js backend.

AI requests are processed through the backend, ensuring that API credentials are not exposed directly to the browser.

The curated story library remains available without an AI API key.

## Project Structure

```text
Assistive-Story-Companion/
|
|-- src/
|   |-- app.jsx
|   |-- library.js
|   |-- library-source.js
|   |-- extra-stories.js
|   |-- narration.js
|
|-- server/
|   |-- ai.js
|   |-- app.js
|
|-- public/
|   |-- index.html
|   |-- style.css
|   |-- neural/
|   |-- speech/
|
|-- scripts/
|   |-- prefetch-voice.js
|
|-- tests/
|   |-- app.test.js
|
|-- licenses/
|-- .env.example
|-- .gitignore
|-- package.json
|-- package-lock.json
|-- server.js
|-- RUN_STORYBOOK.cmd
|-- THIRD-PARTY.txt
|-- README.md
```

## Getting Started

### Prerequisites

- Node.js 22.9 or later.
- Git.
- A modern web browser.
- Internet connection for optional AI generation and initial neural voice download.
- Google Gemini API key for optional AI features.

### Installation

Clone the repository:

```bash
git clone https://github.com/ChristyJohn06/Assistive-Story-Companion.git
```

Navigate to the project directory:

```bash
cd Assistive-Story-Companion
```

Install dependencies:

```bash
npm ci
```

### Quick Start on Windows

Run the following command in PowerShell:

```powershell
.\RUN_STORYBOOK.cmd
```

The launcher installs missing dependencies, creates a local environment file if required and starts the application.

Open the following address in your browser:

http://127.0.0.1:3000

### Manual Setup

Create a local environment configuration file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS or Linux:

```bash
cp .env.example .env
```

Start the application:

```bash
npm run dev
```

Open:

http://127.0.0.1:3000

## Google Gemini AI Configuration

AI generation is optional. The built-in story library and narration features can be used without an API key.

To enable AI-powered story generation:

1. Visit Google AI Studio.
2. Create an API key using a project eligible for free-tier access.
3. Ensure that Cloud Billing is not linked if you want to avoid paid usage.
4. Open the local `.env` file.
5. Configure your Gemini API credentials.
6. Restart the application.

Google AI Studio:

https://aistudio.google.com/apikey

Example environment configuration:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FREE_TIER_CONFIRMED=yes
PORT=3000
AI_REQUESTS_PER_MINUTE=6
AI_REQUESTS_PER_DAY=40
```

Model availability and free-tier quotas depend on Google's current API policies.

The free-tier confirmation is a manual configuration setting, not an independent billing verification mechanism.

The application does not automatically switch to a paid AI provider when free-tier access is exhausted.

Never commit your actual `.env` file or API credentials to GitHub.

## Malayalam Neural Voice Setup

The application supports Malayalam neural narration using Piper Meera and WebAssembly-based speech processing.

The voice model is downloaded on first use and may be cached by the browser.

To prepare the voice model manually, run:

```bash
npm run voice:download
```

Restart the application after downloading the model.

A basic fallback voice is available if neural narration is unavailable.

Voice quality, pronunciation and performance may vary depending on the device, browser and available speech engine.

## How to Use

### Discover Stories

Browse the curated library, explore categories, search for stories and select English or Malayalam.

### Create a Story

Enter a theme, select the preferred language, age group, genre and story length, and generate a personalized story.

### Read and Listen

Open a story and use the narration controls to listen, pause, resume or adjust reading speed.

### My Books

Access saved stories, favourites, reading history and locally stored AI-generated stories.

### Interactive Activities

Explore moral lessons, comprehension questions and discussion prompts associated with stories.

## Testing

Run the automated test suite:

```bash
npm test
```

The test suite covers:

- Bilingual story library validation.
- Story generation response handling.
- English and Malayalam language validation.
- Duplicate story handling.
- Invalid input handling.
- API error handling.
- Request quota handling.
- Local HTTP server functionality.
- Credential exposure checks.

Mock AI tests do not require live API requests.

Live AI generation and narration should also be tested on the target device.

## Security and Privacy

The application includes:

- Server-side API credential management.
- Environment-based configuration.
- Localhost-only server binding.
- Request rate limiting.
- Concurrent request controls.
- Input and response validation.
- AI safety filters.
- Local browser storage.

No user account or cloud database is required for the current local edition.

Story themes submitted for AI generation are processed by Google Gemini. Browser-based voice input may also involve external speech services.

Users should avoid submitting personal or sensitive information.

AI-generated stories may contain inaccuracies or inappropriate content despite safety controls. Adult review is recommended.

## Web app status

Version 2.0 — Storybook Edition

The application is a functional local storytelling platform and commercial demonstration prototype.

Implemented functionality includes:

- Bilingual curated story library.
- Gemini-powered story generation.
- English and Malayalam narration.
- Interactive comprehension activities.
- Reading history and favourites.
- Accessibility and reading controls.

The current version is not a publicly hosted production service.

## Future Enhancements

- Secure cloud deployment.
- Adult-managed user accounts.
- Cross-device story synchronization.
- Persistent cloud database.
- Additional regional languages.
- Expanded story collections.
- Enhanced voice narration.
- Advanced personalization.
- Production-level security and usage management.

## Web app integration

Commercial deployment and distribution require prior verification of third-party licensing, AI provider terms, privacy requirements and child-safety safeguards.

For partnership, integration or licensing enquiries, please contact the developer.

## Third-Party Components

This project incorporates third-party technologies, including:

- React
- React DOM
- esbuild
- Google Gemini API
- Piper
- Piper Meera voice model
- ONNX Runtime
- eSpeak NG
- WebAssembly speech components

Third-party notices and available licensing information are provided in the `licenses` directory, `THIRD-PARTY.txt` and relevant speech component directories.

Commercial redistribution rights, particularly those associated with the Malayalam voice model and speech engines, must be independently verified before commercial distribution.

## Intellectual Property and Licensing

The original project-specific application code, interface and curated story content are subject to the applicable rights of their respective owners.

Third-party components remain subject to their respective licenses and terms.

Public availability of this repository does not constitute an unrestricted commercial license.

For commercial use, redistribution, integration or licensing enquiries, contact the developer.

## Developer

**Christy John**

Master of Computer Applications (MCA)

Software Developer | Full Stack Development | Artificial Intelligence

- GitHub: https://github.com/ChristyJohn06
- Portfolio: https://christyjohn06.github.io/
