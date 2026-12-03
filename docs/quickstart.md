# Quickstart

1. Install a supported Node.js LTS and npm; clone the repository, run `npm install`.
2. Sign in or create an account at [ElevenLabs](https://elevenlabs.io/app). Follow [agent configuration](agent-configuration.md) to create and secure an English-speaking agent and configure the knowledge base and client tools.
3. Run `cp .env.example .env.local` and set `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID` in the local file. Keep both out of version control; do not paste keys in chat. Prefer a key with only the permissions needed and a quota limit. Alternatively use `npx -y @elevenlabs/cli@latest onboard init`; inspect the requested permissions before authorizing. The CLI may write a different env file; Next.js loads `.env` and `.env.local` (the latter takes precedence).
4. Run `npm run dev`, open http://127.0.0.1:3000 and select **Start conversation**. Grant microphone permission. Ask a question aloud. End the session with **End conversation**.
5. If it fails, see [troubleshooting](troubleshooting.md). A conversation calls a real service and may use quota.

The dev server intentionally binds to 127.0.0.1. On a shared machine, other local users may reach it. Never expose it to a network.
