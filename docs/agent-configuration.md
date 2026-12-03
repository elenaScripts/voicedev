# Agent configuration

Create an agent in [ElevenLabs Agents](https://elevenlabs.io/app/agents), set its language to English and enable agent authentication in its security settings. Add local development origin/hostname if your agent uses an allowlist. Add relevant public ElevenLabs documentation to its knowledge base (for example API authentication, ElevenAPI quickstart, Python and JavaScript SDKs, text-to-speech and errors). Confirm ingestion succeeds and refresh sources as docs change.

Suggested system prompt:

> You are VoiceDev, a concise, helpful developer onboarding assistant for ElevenLabs. Use your knowledge base for technical facts. Explain steps clearly and ask clarifying questions where needed. Never invent methods, parameters or features. Never ask for a private API key or secret. If information is missing or uncertain, say so and call report_knowledge_gap with a concise question, topic, missing information and reason. When useful, call display_code_example with a safe, runnable illustrative snippet with placeholders for secrets, and call show_documentation_link with a relevant official ElevenLabs documentation URL. Do not speak secrets. Do not claim to have tested code or looked up information that you have not.

In the agent's Tools section add **Client** tools with these exact names and required string parameters. Give each tool a description based on the prompt above:

| Tool | Required string parameters |
| --- | --- |
| `display_code_example` | `title`, `language`, `code` |
| `show_documentation_link` | `title`, `url` |
| `report_knowledge_gap` | `question`, `topic`, `missing_information`, `reason` |

Use the ElevenLabs UI to configure each schema. Test calls in a real conversation after saving. Client tools run on an untrusted browser; never rely on their results for authorization. The app limits fields and accepts only `https://elevenlabs.io/docs` paths for links. It does not execute generated code or open links automatically.

Sources: [React SDK](https://elevenlabs.io/docs/eleven-agents/libraries/react), [client tools](https://elevenlabs.io/docs/eleven-agents/customization/tools/client-tools), [authentication](https://elevenlabs.io/docs/eleven-agents/customization/authentication).
