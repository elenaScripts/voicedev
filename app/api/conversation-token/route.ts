import { NextRequest, NextResponse } from 'next/server';

// A development-only safeguard, not distributed rate limiting or production authentication.
const attempts = new Map<string, number[]>();
const fail = (message: string, status: number) => NextResponse.json({error: message}, {status, headers: {'Cache-Control':'no-store'}});
export async function POST(request: NextRequest) {
  // Fail closed on any deployed build. Even origin checks do not constitute user authentication.
  if (process.env.NODE_ENV !== 'development') return fail('This demo token endpoint is disabled outside local development.', 403);
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!host || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || !origin || origin !== `http://${host}`) return fail('Only same-origin local requests are allowed.', 403);
  const now = Date.now();
  const recent = (attempts.get('local') ?? []).filter(time => now - time < 60_000);
  if (recent.length >= 10) return fail('Too many requests. Try again in a minute.', 429);
  attempts.set('local', [...recent, now]);
  const key = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;
  if (!key || !agentId || !/^agent_[a-zA-Z0-9_-]+$/.test(agentId)) return fail('Server configuration is missing or invalid. See the quickstart.', 503);
  try {
    const url = new URL('https://api.elevenlabs.io/v1/convai/conversation/token');
    url.searchParams.set('agent_id', agentId);
    const response = await fetch(url, {headers: {'xi-api-key': key}, cache: 'no-store', signal: AbortSignal.timeout(10000)});
    if (!response.ok) return fail('Could not obtain a conversation token. Check your agent and API key.', 502);
    const result: unknown = await response.json();
    if (!result || typeof result !== 'object' || !('token' in result) || typeof result.token !== 'string' || !result.token) return fail('The token service returned an invalid response.', 502);
    return NextResponse.json({token: result.token}, {headers: {'Cache-Control':'no-store'}});
  } catch { return fail('Could not reach the token service. Try again.', 502); }
}
