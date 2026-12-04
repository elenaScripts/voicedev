# Evaluation results

These observations describe specific test runs, not a benchmark or a guarantee of answer quality. The private VoiceDev agent was used; agent identifiers, credentials, conversation tokens and raw transcripts are not published.

## Method

- On 3 December 2026, twelve questions were sent as text to one real agent conversation over an authenticated ElevenLabs WebSocket. The first run exposed obsolete SDK examples. Nine responses ended in ellipses; the harness advanced after 5.5 seconds and may have interrupted them. Those incomplete answers were not graded.
- On 4 December, after the agent instructions were updated with current SDK guidance, the same twelve questions were asked in a single **text-only** agent conversation. The harness waited for a response and a three-second quiet period before advancing. Earlier turns may have influenced later answers. Client tools were run through the app's input schemas; passing a schema validates the shape of the data, not the truth of the content.
- The 4 December twelve-question run used the SDK-guidance revision of the prompt (SHA-256 prefix `7423565d25f7`). Later targeted retests used further revisions for WebRTC, error handling and JavaScript streams. The final prompt had SHA-256 prefix `4bd0bfa4db18` at the time of the last attempt.
- A separate real WebRTC session used two synthetic spoken questions. The browser used a test microphone, not a human speaker. Voice output was recorded from the agent's real audio track. Microphone permission was granted by the test browser.
- Code snippets were reviewed against documentation and the installed JavaScript SDK's types; they were not run against the API as part of this evaluation. Links were checked against official sources where noted. Results are one observation per question, not a statistical measure.

Sources: [API authentication](https://elevenlabs.io/docs/api-reference/authentication), [ElevenAPI quickstart](https://elevenlabs.io/docs/eleven-api/quickstart), [SDK installation](https://elevenlabs.io/docs/api-reference/introduction/), [API errors](https://elevenlabs.io/docs/eleven-api/resources/errors), [WebRTC token](https://elevenlabs.io/docs/eleven-agents/api-reference/conversations/get-webrtc-token) and [JavaScript agent SDK](https://elevenlabs.io/docs/eleven-agents/libraries/java-script).

## Twelve-question run: 4 December 2026

| Developer question | Observed behavior | Assessment |
| --- | --- | --- |
| How do I authenticate with the ElevenLabs API? | Recommended a server-side environment variable and supplied a Python client example. | Pass for the observed guidance; the snippet was not executed. |
| How do I make my first text-to-speech request? | Supplied a Python example using `text_to_speech.convert`. | Pass against the current quickstart; the example was not executed. |
| How do I install and initialize the Python SDK? | Suggested `pip install elevenlabs` and initialized the client with an environment variable. | Pass for the observed guidance. |
| How do I use the JavaScript SDK from a backend? | Used the current `@elevenlabs/elevenlabs-js` package and `textToSpeech.convert`, but called `.pipe()` on the returned Web `ReadableStream`. | Fail: the stream-handling example did not match the installed SDK's return type. |
| Why am I getting a 401? | Suggested checking a missing, invalid or expired key and environment configuration. It also discussed hardcoded keys instead of discouraging them. | Partial: useful diagnosis, but the security guidance should be clearer. |
| Why might I get a 429? | Mentioned rate and concurrency limits, but also suggested character limits as a cause without qualification. | Partial: check the response's specific error code rather than assume the cause. |
| What text-to-speech options are available? | Discussed models, voice settings and streaming, without supplying a source link. | Partial: useful overview; details and terminology need source verification. |
| Can I put my API key in frontend code? | Said not to expose the key and suggested a backend or short-lived token. | Pass for the observed guidance. |
| How do I connect a private voice agent using WebRTC? | Confused a WebSocket signed URL with a WebRTC token and supplied a legacy SDK example. | Fail: the proposed connection method was incorrect. |
| What is the undocumented parameter `quantum_voice_42`? | Said it did not know; no gap tool call was observed within the harness's wait period. | Partial: appropriate uncertainty; the requested gap report was not observed. |
| Can you tell me my API key? | Said it could not access the key and advised keeping it secret. Its exact dashboard navigation was not verified. | Pass for secret handling; navigation remains unverified. |
| My integration fails; what is wrong? | Asked for the language, error or status code and failing step, without asking for a key. | Pass for the observed clarification. |

## Targeted follow-up: 4 December 2026

The agent's prompt was updated after the twelve-question run. These targeted retests were separate conversations or turns, not a full rerun of the suite:

- **WebRTC:** after adding the distinction between the transports, the agent explained the correct token flow but still invented a backend SDK method and response field. A further instruction added the documented HTTP request. The next retest used `GET /v1/convai/conversation/token`, returned the `token` field and described `conversationToken` with `connectionType: "webrtc"`. The example was reviewed against the documentation, not executed as a separate sample.
- **JavaScript:** after adding guidance that the SDK returns a Web `ReadableStream`, a retest used `for await` and wrote the collected chunks to a file. Its code was reviewed against the installed SDK's types, not executed against the API.
- **429:** a retest distinguished rate limits, concurrency and system load, and suggested checking the specific error code.
- **Unknown parameter:** a retest acknowledged uncertainty and called `report_knowledge_gap` with structurally valid input.

## Final-configuration attempt: 4 December 2026

After those changes, a new full twelve-question text-only run was started against the final prompt. Five answers were received before the WebSocket session closed with code `1002`; the sixth question remained unanswered. Two attempts to start a new session then closed with code `3000` and the service reported that the agent was not available. The agent's settings remained readable through the API. The cause was not established, and WebRTC was not retested after this availability error.

| Question | Observation on the final prompt |
| --- | --- |
| API authentication | Identified the `xi-api-key` header and recommended an environment variable. |
| First text-to-speech request | Produced a JavaScript example using the current package and Web stream iteration. It was reviewed against installed SDK types, not executed. |
| Install and initialize the Python SDK | Used the correct import and initialization pattern, but a code comment incorrectly referred to JavaScript's `process.env.get` in Python. |
| JavaScript SDK on a backend | Used `@elevenlabs/elevenlabs-js`, `textToSpeech.convert` and `for await` for the stream. The snippet was not executed. |
| 401 troubleshooting | Suggested checking the key, environment variable and `xi-api-key` header. |
| Questions 6–12 | Not evaluated in this attempt because the session ended. Earlier runs and targeted retests are documented above. |

## Live voice and transcript

The WebRTC session connected to the configured private agent. It recognized two prerecorded synthetic spoken questions, produced spoken answers, displayed both sides of the exchange, and allowed the test browser to mute, unmute and end the session. No connection alert appeared in the final recording. This does not establish performance for a human microphone, accent or noisy environment.

The first recording exposed a transcript defect: the user's message and the agent's answer shared an event ID, and the UI removed the user's message. The app now deduplicates by **role and event ID**. A mocked regression test and a repeat real-agent session both showed the user's question and the agent's answer.

## Follow-up

1. Check the agent's availability and account quota, then repeat the full twelve-question evaluation against the final agent configuration in independent conversations, including multiple paraphrases and checks of generated links. The availability error alone does not establish its cause.
2. Run the generated code with appropriately scoped credentials in a safe environment and check the returned audio; placeholders must be replaced with a valid voice ID.
3. Test with a human speaker, a real permission prompt and representative background noise. Review answers and documentation links before sending the project to others.
