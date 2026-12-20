# English Speaking Studio

English Speaking Studio combines mobile speaking practice and conversational coaching in one free, browser-based app.

## Free practice

Open the hosted page or run the app locally. Guided mode needs no account, paid API or subscription. It provides topic questions, gentle rule based feedback and suggested follow-ups. You can type or use the browser microphone when available.

The app includes repeat practice, a quick grammar level check, voice and speed settings, a daily response goal, progress counts and a phrase notebook. It prefers a recognized feminine Indian English voice when available. Voice availability varies by device. The app can cache its interface for offline use after an initial online visit. Browser speech recognition may still need internet access.

Today’s plan uses your selected topic and level for reading or listening, speaking or typing, vocabulary practice and repeating a phrase. Word quizzes include example sentences after a correct answer. Progress shows responses over the last seven days and a practice streak. Confidence mode keeps feedback encouraging.

Real-life role-plays offer three guided turns with optional hints and example replies. Choose a conversation topic to see its lessons. Completed role-plays are counted in Progress.

## Free access commitment

Keep core lessons available to everyone without payment, accounts, paid APIs or subscriptions. Prefer browser features and locally stored progress. Any optional local AI requires the learner’s own computer and model. Hosted guided feedback uses a limited set of grammar rules.

## Run on a computer

Install Node.js 18 or newer. In this folder run

```bash
npm start
```

Open `http://localhost:3000`. Run `npm run check` for the automated checks. No dependencies need to be installed.

## Optional local AI

Start Ollama on the same computer and download a local model. In Settings, select the model under Coach engine. The coach can give feedback and ask a follow-up based on the conversation. The app excludes models identified as cloud models from the selector.

On a static GitHub Pages site, the app uses free guided mode. Local AI requires the Node server and Ollama on the same computer. A phone can use the hosted guided mode directly in its browser. Guided feedback uses a small set of grammar rules and does not provide pronunciation scoring.

## Mobile installation

Open the HTTPS hosted page in your phone browser. Use Add to Home Screen or Install App if your browser offers it. Speech support and available voices vary by device. Choose a voice under Voice and preview it. The default preference is a recognized feminine Indian English voice when available.

## Data

Progress, preferences and saved phrases use browser storage. Export or clear them under Progress. Audio is not recorded by the app. A browser speech provider may process audio online. See [PRIVACY_POLICY.md](PRIVACY_POLICY.md).

## Publishing

The main page is `index.html`. The older `english-speaking-coach.html` link redirects to it for existing bookmarks. Files use relative paths for GitHub Pages. Keep the manifest, icons, stylesheet, script and service worker together. Increase the service worker cache version when changing the app shell.

See [MOBILE_TESTING.md](MOBILE_TESTING.md) for device and accessibility checks.

## License

MIT. See [LICENSE](LICENSE).
