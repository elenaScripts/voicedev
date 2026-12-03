import { z } from 'zod';
export const codeSchema = z.object({title:z.string().trim().min(1).max(120),language:z.string().trim().min(1).max(30),code:z.string().trim().min(1).max(12000)});
export const linkSchema = z.object({title:z.string().trim().min(1).max(120),url:z.string().url().max(2048).refine(value => { try { const u = new URL(value); return u.protocol === 'https:' && u.hostname === 'elevenlabs.io' && (u.pathname === '/docs' || u.pathname.startsWith('/docs/')) && !u.username && !u.password && !u.port; } catch { return false; } }, 'Only official ElevenLabs documentation links are allowed')});
export const gapSchema = z.object({question:z.string().trim().min(1).max(1000),topic:z.string().trim().min(1).max(120),missing_information:z.string().trim().min(1).max(1000),reason:z.string().trim().min(1).max(1000)});
export type CodeExample = z.infer<typeof codeSchema>;
export type DocLink = z.infer<typeof linkSchema>;
export type Gap = z.infer<typeof gapSchema>;
