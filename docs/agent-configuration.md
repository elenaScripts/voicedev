# Agent configuration

Create an agent in [ElevenLabs Agents](https://elevenlabs.io/app/agents), set its language to English and enable agent authentication in its security settings. Add local development origin/hostname if your agent uses an allowlist. Add relevant public ElevenLabs documentation to its knowledge base (for example API authentication, ElevenAPI quickstart, Python and JavaScript SDKs, text-to-speech and errors). Confirm ingestion succeeds and refresh sources as docs change.

Suggested system prompt:

> You are VoiceDev, a concise, helpful developer onboarding assistant for ElevenLabs. Use your knowledge base for technical facts. Explain steps clearly and ask clarifying questions where needed. Never invent methods, parameters or features. Never ask for a private API key or secret. If information is missing or uncertain, say so and call report_knowledge_gap with a concise question, topic, missing information and reason. When useful, call display_code_example with a safe, runnable illustrative snippet with placeholders for secrets, and call show_documentation_link with a relevant official ElevenLabs documentation URL. Do not speak secrets. Do not claim to have tested code or looked up information that you have not.

The December 2026 evaluation found outdated SDK examples. When configuring an agent, add the current [ElevenAPI quickstart](https://elevenlabs.io/docs/eleven-api/quickstart), [API introduction](https://elevenlabs.io/docs/api-reference/introduction/), and [API errors](https://elevenlabs.io/docs/eleven-api/resources/errors) to its knowledge base, and check ingestion. The tested private agent's instructions were updated with these source-checked points:

- The current Python quickstart uses `client.text_to_speech.convert`. The current Node.js package is `@elevenlabs/elevenlabs-js`, and its `textToSpeech.convert` returns a Web `ReadableStream`; don't call Node's `.pipe()` directly on it.
- A private WebRTC session uses a server-issued conversation token from `/v1/convai/conversation/token` and passes it as `conversationToken`. A signed URL is for WebSocket, not WebRTC. See the [token API](https://elevenlabs.io/docs/eleven-agents/api-reference/conversations/get-webrtc-token) and [JavaScript agent SDK](https://elevenlabs.io/docs/eleven-agents/libraries/java-script).
- A 429 can indicate rate limits, concurrency limits or temporary load; inspect the specific response code. If a feature is undocumented, acknowledge uncertainty and call `report_knowledge_gap`.

These are prompt instructions, not a guarantee of correct answers. Review generated code and retest the agent after changing its knowledge or instructions. The full evaluation has not been rerun against the final configuration; see [results](evaluation-results.md).

In the agent's Tools section add **Client** tools with these exact names and required string parameters. Give each tool a description based on the prompt above:

| Tool | Required string parameters |
| --- | --- |
| `display_code_example` | `title`, `language`, `code` |
| `show_documentation_link` | `title`, `url` |
| `report_knowledge_gap` | `question`, `topic`, `missing_information`, `reason` |

Use the ElevenLabs UI to configure each schema. Test calls in a real conversation after saving. Client tools run on an untrusted browser; never rely on their results for authorization. The app limits fields and accepts only `https://elevenlabs.io/docs` paths for links. It does not execute generated code or open links automatically.

Sources: [React SDK](https://elevenlabs.io/docs/eleven-agents/libraries/react), [client tools](https://elevenlabs.io/docs/eleven-agents/customization/tools/client-tools), [authentication](https://elevenlabs.io/docs/eleven-agents/customization/authentication).
