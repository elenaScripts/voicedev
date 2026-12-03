# Architecture

```mermaid
sequenceDiagram
  participant U as Developer / browser
  participant N as Next.js local server
  participant E as ElevenLabs
  U->>N: POST /api/conversation-token
  N->>N: Check local development, origin, rate and config
  N->>E: Request WebRTC token with server API key
  E-->>N: Temporary token
  N-->>U: Token (no-store)
  U<->>E: WebRTC audio and conversation events
  E-->>U: Client tool calls (code, docs, gaps)
```

Client state contains transcript, code, documentation links and knowledge gaps for the current page/session. Only official HTTPS ElevenLabs documentation URLs pass validation. Tool data is untrusted and rendered as text, never executed. No raw audio is stored by this app. ElevenLabs' own retention settings still apply. The private agent and its knowledge base live in ElevenLabs and require separate setup.
