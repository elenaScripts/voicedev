# Troubleshooting

- **Missing or invalid configuration:** confirm the server process can read `ELEVENLABS_API_KEY` and an `agent_...` ID from `.env.local`; restart the server. Never print or share the key.
- **Token request failed:** check the agent is private, key permissions/quota, account status, agent ID and connectivity to ElevenLabs. The server does not expose upstream error details.
- **Microphone denied:** enable microphone permission in the browser/site settings, then retry. Localhost is a secure context; remote HTTP is not.
- **Cannot connect:** verify agent authentication/allowlist, browser WebRTC support and network restrictions. Test directly in the ElevenLabs dashboard to isolate configuration.
- **No code or docs:** client tools must be registered with exactly the names and parameter schema in [agent configuration](agent-configuration.md); invoking them remains an agent decision.
- **403 in deployment:** intentional. The endpoint is disabled outside local development until real access control is implemented.
