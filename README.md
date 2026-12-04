# VoiceDev

**A voice guide to the ElevenLabs API.**

VoiceDev helps developers get started with ElevenLabs through conversation. Ask about authentication, SDKs, text to speech or an error; listen to the answer and follow along with a transcript, relevant documentation and code examples when the agent provides them.

This is a local portfolio demo exploring developer onboarding with voice AI. It requires your own ElevenLabs account and a configured private agent.

[Get started](#get-started) · [How it works](#how-it-works) · [Try a question](#try-a-question) · [Security](#security-and-privacy) · [Documentation](#documentation)

## What you can do

- **Talk through a problem.** Ask a question aloud and follow the conversation in the transcript.
- **Keep building.** View and copy code examples or open relevant ElevenLabs documentation when the agent provides them.
- **Find gaps.** Unanswered questions can appear in a report for the current browser session. This is a local feedback aid, not production analytics.

A 1:42 demonstration was recorded locally using synthetic questions and real agent audio. The recording is not included in this repository.

![VoiceDev interface with a conversation panel, transcript, code examples and documentation links](docs/images/voicedev-preview.png)

## Get started

You need a supported Node.js LTS release (Node.js 20.9 or newer), npm, an ElevenLabs account, a private ElevenLabs agent, and a browser with microphone access. ElevenLabs usage may consume account credits.

```bash
git clone https://github.com/elenaScripts/voicedev.git
cd voicedev
npm ci
cp .env.example .env.local
```

1. Follow [Configure the agent](docs/agent-configuration.md) to create a private agent and add the knowledge base and client tools.
2. In `.env.local`, add your **server-side** `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID`. Never paste your API key into an issue, a commit, or the browser.
3. Run `npm run dev`, open [http://127.0.0.1:3000](http://127.0.0.1:3000), and select **Start voice conversation**. Allow microphone access when prompted.

The full walkthrough, including account setup, is in the [quickstart](docs/quickstart.md).

<details>
<summary><strong>Having trouble connecting?</strong></summary>

- **Microphone denied:** allow microphone access for the local site in your browser settings, then try again.
- **Server configuration missing:** check that both values are present in `.env.local` and restart the development server.
- **Token request failed:** check the private agent, API key permissions, account quota and connectivity.
- **No examples or links:** configure the client tools in the agent; using them is still the agent's decision.

See the [troubleshooting guide](docs/troubleshooting.md) for more detail. Never share your API key while asking for help.

</details>

## Try a question

- “How do I make my first API request?”
- “Help me troubleshoot an authentication error.”
- “How do I integrate the Python SDK?”

VoiceDev is instructed to use the configured documentation, acknowledge uncertainty, and never ask for a private API key. AI-generated answers and code can still be wrong; check the linked official documentation before using them.

## How it works

```mermaid
sequenceDiagram
    actor Developer
    participant Browser as VoiceDev in the browser
    participant Server as Next.js local server
    participant EL as ElevenLabs
    Developer->>Browser: Start a voice conversation
    Browser->>Server: Request a temporary token
    Server->>EL: Request token with server-side API key
    EL-->>Server: WebRTC token
    Server-->>Browser: Temporary token
    Browser->>EL: Voice audio
    EL-->>Browser: Agent audio and conversation events
    EL-->>Browser: Client tools for code, links and gaps
```

The [ElevenLabs React SDK](https://elevenlabs.io/docs/eleven-agents/libraries/react) manages the voice session. The Next.js route requests a temporary token; the browser then connects directly to the private agent over WebRTC. Client tools update the interface with code, trusted documentation links, or a session-only knowledge gap.

<details>
<summary><strong>Explore the technical choices</strong></summary>

| Part | Choice | Purpose |
| --- | --- | --- |
| App | Next.js, React, TypeScript | Responsive interface and local server route |
| Voice | ElevenLabs Agents and React SDK | Voice session, transcript events and client tools |
| Transport | WebRTC | Browser-to-ElevenLabs audio connection |
| Knowledge | ElevenLabs documentation | Source material configured on the agent |
| Checks | Playwright | Local browser tests, including a mocked SDK |

See [architecture](docs/architecture.md) and [agent configuration](docs/agent-configuration.md).

</details>

## Test the project

```bash
npm run build
npx playwright install chromium  # once, if Chromium is not installed
npm test
```

The browser suite uses a **mocked ElevenLabs SDK** for the connection and tool-flow checks. It does not prove that a real agent, microphone, speech recognition or answer is working.

On 3–4 December 2026, a private ElevenLabs agent was tested with 12 typed questions and a separate WebRTC session using synthetic spoken questions. The live session recognized the questions, produced spoken answers, displayed both sides of the transcript, and allowed mute, unmute and disconnect. The first run exposed a transcript defect and outdated SDK examples; the transcript was fixed, the agent instructions were updated, and targeted questions were retested. A later full rerun stopped after five answers, and new WebSocket sessions reported that the agent was unavailable. The cause is not yet known. See the [actual results and limitations](docs/evaluation-results.md) and [evaluation guide](docs/evaluation.md).

<details>
<summary><strong>What still needs a live check?</strong></summary>

With your own private agent and permission to use account credits, repeat a real voice conversation with a human speaker and a real microphone permission prompt. Check the transcript, microphone controls, code and documentation tools, and knowledge-gap reporting. Review answers against the official documentation. A successful build, token request or mocked test is not a substitute for these checks.

</details>

## Security and privacy

- The API key stays in server-side environment variables. `.env.local` and other local `.env` files are ignored by Git; `.env.example` contains placeholders only.
- The token endpoint is **local-development only** and deliberately returns `403` in production, including Vercel. Its same-origin checks and in-memory rate limit are not production authentication.
- Before exposing a token endpoint, implement authenticated access, authorization, a distributed rate limit, and a security review. See [security](docs/security.md).
- The app does not intentionally store raw audio, transcripts or gap reports. Voice data is sent to ElevenLabs; review its account retention settings and terms separately.

## Documentation

| Guide | What it covers |
| --- | --- |
| [Quickstart](docs/quickstart.md) | Set up an account, agent and first local conversation |
| [Architecture](docs/architecture.md) | Token flow, WebRTC and client tools |
| [Agent configuration](docs/agent-configuration.md) | Prompt, knowledge sources, security and tool schemas |
| [Troubleshooting](docs/troubleshooting.md) | Common setup and connection problems |
| [Security](docs/security.md) | Local limitations and production requirements |
| [Evaluation](docs/evaluation.md) and [results](docs/evaluation-results.md) | Test method, observed agent behavior and outstanding issues |
| [Demo script](docs/demo-script.md) | A two-minute English portfolio walkthrough |

## License

The code is available under the [MIT license](LICENSE).
