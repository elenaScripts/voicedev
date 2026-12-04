'use client';
import React, {createContext, useContext, useState} from 'react';
type Options = {onConnect?:()=>void; onDisconnect?:()=>void; onMessage?:(m:{role:'user'|'agent';message:string;event_id:number})=>void; clientTools?:Record<string,(input:Record<string,unknown>)=>unknown>};
type Context = {status:string; setStatus:(s:string)=>void; isMuted:boolean; setMuted:(m:boolean)=>void};
const Ctx=createContext<Context | null>(null);
export function ConversationProvider({children}:{children:React.ReactNode}) { const [status,setStatus]=useState('disconnected'); const [isMuted,setMuted]=useState(false); return <Ctx.Provider value={{status,setStatus,isMuted,setMuted}}>{children}</Ctx.Provider>; }
export function useConversation(options:Options) {
  const ctx=useContext(Ctx)!;
  return {...ctx, isSpeaking:false, startSession:()=>{ctx.setStatus('connected'); options.onConnect?.(); options.onMessage?.({role:'agent',message:'How can I help?',event_id:1}); options.onMessage?.({role:'user',message:'How do I get started?',event_id:42}); options.onMessage?.({role:'agent',message:'Start with authentication.',event_id:42}); options.clientTools?.display_code_example({title:'Example request',language:'python',code:'print("hello")'}); options.clientTools?.show_documentation_link({title:'Agent quickstart',url:'https://elevenlabs.io/docs/eleven-agents/quickstart'}); options.clientTools?.report_knowledge_gap({question:'Unknown question?',topic:'Testing',missing_information:'Not documented',reason:'No source'});}, endSession:()=>{ctx.setStatus('disconnected'); options.onDisconnect?.();}, sendUserMessage:()=>{}};
}
