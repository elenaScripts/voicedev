# Two-minute demo script

A local 1:42 recording used captions, prerecorded synthetic questions and real ElevenLabs agent audio. It does not demonstrate a human speaker or a real permission prompt. The recording is not included in this repository. See [evaluation results](evaluation-results.md) for observed limitations.

**0:00–0:20** “Getting started with an API often means switching between docs, examples, and error messages. VoiceDev is a voice-first developer onboarding assistant that keeps those pieces together.”

**0:20–0:40** “I’ll start a conversation. The browser asks for microphone permission, and our server requests a temporary WebRTC token for a private ElevenLabs agent. The API key stays on the server.”

**0:40–1:05** Ask: “How do I make my first text-to-speech request?” Let the agent answer. Point to the live transcript, code example and documentation link if the agent supplies them. “I can copy the example and open the relevant source.”

**1:05–1:25** Ask: “I’m seeing a 401. Where should I start?” Show the guidance. “The assistant should help troubleshoot without asking me to reveal a key.”

**1:25–1:45** Ask an intentionally undocumented question. “When it cannot answer, it can record the question and missing information here. This is just an in-memory session report, not production analytics.”

**1:45–2:00** “VoiceDev uses the ElevenLabs React SDK and agent knowledge base. It’s a local demo; production access control and a distributed rate limit are still required. Thanks for watching.” End the conversation.
