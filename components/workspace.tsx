'use client';
import { ConversationProvider, useConversation } from '@elevenlabs/react';
import { ArrowRight, ArrowSquareOut, BookOpenText, BracketsCurly, Check, Copy, Microphone, MicrophoneSlash, PhoneDisconnect, Waveform, WarningCircle } from '@phosphor-icons/react';
import { useState } from 'react';
import { codeSchema, gapSchema, linkSchema, type CodeExample, type DocLink, type Gap } from '@/lib/tools';

type Message = { role: string; message: string; id: number };
const suggestions = ['How do I make my first API request?', 'Help me troubleshoot a 401 error.', 'How do I integrate the Python SDK?'];
const starterDocs = [
  { title: 'API authentication', url: 'https://elevenlabs.io/docs/api-reference/authentication', detail: 'Keep your API key secure' },
  { title: 'ElevenAPI quickstart', url: 'https://elevenlabs.io/docs/eleven-api/quickstart', detail: 'Make your first request' },
  { title: 'ElevenAgents documentation', url: 'https://elevenlabs.io/docs/eleven-agents/overview', detail: 'Build a voice agent' },
];
export function Workspace() { return <ConversationProvider><App /></ConversationProvider>; }
function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [example, setExample] = useState<CodeExample | null>(null);
  const [links, setLinks] = useState<DocLink[]>([]);
  const [gaps, setGaps] = useState<Gap[]>([]);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selected, setSelected] = useState('');
  const conversation = useConversation({
    onConnect: () => { setStarting(false); setError(''); },
    onDisconnect: () => setStarting(false),
    onError: () => { setStarting(false); setError('The conversation could not connect or was interrupted. Check your agent setup and microphone, then try again.'); },
    onMessage: ({role,message,event_id}) => { if (message && (role === 'user' || role === 'agent')) setMessages(items => [...items.filter(item => event_id == null || item.id !== event_id || item.role !== role), {role,message,id:event_id}]); },
    clientTools: {
      display_code_example: (input: Record<string, unknown>) => { const result=codeSchema.safeParse(input); if (!result.success) return 'Invalid code example.'; setExample(result.data); return 'Code example displayed.'; },
      show_documentation_link: (input: Record<string, unknown>) => { const result=linkSchema.safeParse(input); if (!result.success) return 'Invalid documentation link.'; setLinks(items => [result.data, ...items.filter(item => item.url !== result.data.url)].slice(0, 8)); return 'Documentation link displayed.'; },
      report_knowledge_gap: (input: Record<string, unknown>) => { const result=gapSchema.safeParse(input); if (!result.success) return 'Invalid knowledge gap.'; setGaps(items => [...items, result.data].slice(-20)); return 'Knowledge gap added to this local session.'; },
    },
  });
  const connected = conversation.status === 'connected';
  async function start() {
    if (starting || connected) return;
    setStarting(true); setError(''); setMessages([]); setExample(null); setLinks([]); setGaps([]);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Microphone access is unavailable. Use localhost or a secure connection.');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      const response = await fetch('/api/conversation-token', {method:'POST'});
      const body = await response.json();
      if (!response.ok || typeof body.token !== 'string') throw new Error(body.error || 'Could not get a conversation token.');
      conversation.startSession({conversationToken: body.token, connectionType: 'webrtc'});
    } catch (e) {
      setStarting(false);
      const denied = e instanceof DOMException && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      setError(denied ? 'Microphone access was denied. Allow it in your browser settings and try again.' : e instanceof Error ? e.message : 'Unable to start the conversation.');
    }
  }
  async function copy() { if (!example) return; try { await navigator.clipboard.writeText(example.code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setError('Could not copy the code. Select the text to copy it manually.'); } }
  function suggest(q: string) { setSelected(q); if (connected) { conversation.sendUserMessage(q); setSelected(''); } }
  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="/" aria-label="VoiceDev home"><span className="brandmark"><Waveform size={20} weight="bold" /></span><span>voice<span className="brand-light">dev</span></span></a>
      <div className="top-right"><a href="https://elevenlabs.io/docs" target="_blank" rel="noreferrer">Documentation <ArrowSquareOut size={16}/></a></div>
    </header>
    <div className="page">
      <div className="hero-workspace">
        <section className="intro" aria-labelledby="page-title">
          <div className="intro-copy"><h1 id="page-title">Your voice guide to the ElevenLabs API.</h1><p>Ask an AI assistant about authentication, SDKs and errors. Hear answers and see a transcript, with code and documentation when useful.</p></div>
        </section>
        <section className="conversation panel" aria-label="Voice conversation">
          <div className="panel-heading"><h2>Conversation</h2><div className="status"><span className={connected ? 'dot active':'dot'}/>{connected ? (conversation.isSpeaking ? 'Speaking' : 'Listening') : starting ? 'Connecting' : 'Not connected'}</div></div>
          <div className="conversation-body">
            <div className="voice-stage"><div className={'voice-orb ' + (connected ? 'live' : '')}><Waveform size={44} weight="light"/></div><h3>{connected ? (conversation.isSpeaking ? 'VoiceDev is speaking' : 'Listening to you') : starting ? 'Connecting…' : 'Talk to VoiceDev'}</h3><div className="controls">{connected ? <><button className="primary end" onClick={() => conversation.endSession()}><PhoneDisconnect size={19}/> End conversation</button><button className="icon-button" onClick={() => conversation.setMuted(!conversation.isMuted)} aria-label={conversation.isMuted ? 'Unmute microphone' : 'Mute microphone'} title={conversation.isMuted ? 'Unmute microphone' : 'Mute microphone'}>{conversation.isMuted ? <MicrophoneSlash size={20}/> : <Microphone size={20}/>}</button></> : <button className="primary" disabled={starting} onClick={start}><Microphone size={19}/>{starting ? 'Connecting…' : 'Start voice conversation'}</button>}</div>{!connected && <p className="permission-note">Uses your microphone. Your voice is sent to ElevenLabs.</p>}{error && <div role="alert" className="error"><WarningCircle size={19}/><span>{error}</span></div>}</div>
            <div className="transcript"><div className="subheading"><span>Transcript</span>{connected && <span className="subtle-label">Live</span>}</div><div className="transcript-content" aria-live="polite">{messages.length ? messages.map((m,i)=><div className="message" key={`${m.id}-${i}`}><span>{m.role === 'user' ? 'You' : 'VoiceDev'}</span><p>{m.message}</p></div>) : <div className="transcript-empty"><span className="transcript-line"/><p className="empty">Your conversation will appear here.</p></div>}</div></div>
          </div>
          <div className="suggestions"><div className="subheading"><span>Suggested questions</span>{connected && <span className="subtle-label">Select to send</span>}</div><div className="suggestion-list">{suggestions.map(q=><button key={q} onClick={()=>suggest(q)}><span>{q}</span><ArrowRight size={17} aria-hidden="true"/></button>)}</div>{selected && !connected && <p className="selection-note">Start a conversation, then ask: “{selected}”</p>}</div>
        </section>
      </div>
        <aside className="resources" aria-label="Conversation resources">
          <section className="panel code-panel"><div className="panel-heading small"><h2>Code examples</h2><BracketsCurly size={22}/></div>{example ? <div className="code-content"><div className="code-title"><div><strong>{example.title}</strong><span>{example.language}</span></div><button className="copy" onClick={copy} aria-label="Copy code example">{copied ? <Check size={17}/> : <Copy size={17}/>} {copied ? 'Copied' : 'Copy'}</button></div><pre><code>{example.code}</code></pre></div> : <div className="code-empty"><span className="code-symbol">{'{ }'}</span><p>Code examples will appear here.</p></div>}</section>
          <section className="panel docs-panel"><div className="panel-heading small"><h2>Documentation</h2><BookOpenText size={22}/></div><div className="doc-list">{links.map(link=><a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"><span><strong>{link.title}</strong><small>Suggested by VoiceDev</small></span><ArrowSquareOut size={18}/></a>)}{starterDocs.map(link=><a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"><span><strong>{link.title}</strong><small>{link.detail}</small></span><ArrowSquareOut size={18}/></a>)}</div></section>
          <section className="gap-section"><div className="subheading"><span>Unanswered questions</span>{gaps.length > 0 && <span className="gap-count">{gaps.length}</span>}</div>{gaps.length ? gaps.map((gap,i)=><div className="gap" key={i}><strong>{gap.question}</strong><p>{gap.topic} · {gap.missing_information} {gap.reason}</p></div>) : <p>Unanswered questions will appear here during this session.</p>}</section>
        </aside>
    </div>
  </main>;
}
