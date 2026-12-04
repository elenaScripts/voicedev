import { test, expect } from '@playwright/test';
import { codeSchema, gapSchema, linkSchema } from '../lib/tools';

test('animates the background and respects reduced motion', async ({page}) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.locator('h1').evaluate(element => getComputedStyle(element).fontFamily)).toContain('Space Grotesk');
  const motion = await page.evaluate(() => {
    const animation = document.body.getAnimations({subtree:true}).find(item => (item.effect as KeyframeEffect | null)?.pseudoElement === '::before');
    if (!animation) return null;
    animation.pause();
    animation.currentTime = 0;
    const first = getComputedStyle(document.body, '::before').transform;
    animation.currentTime = 3000;
    const later = getComputedStyle(document.body, '::before').transform;
    return {distance: Math.abs(new DOMMatrix(later).m41 - new DOMMatrix(first).m41), opacity: Number(getComputedStyle(document.body, '::before').opacity)};
  });
  expect(motion).not.toBeNull();
  expect(motion?.distance).toBeGreaterThan(20);
  expect(motion?.opacity).toBeGreaterThan(0.1);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body, '::before').animationName)).toBe('none');
});

test('shows moving water and keeps it still for reduced motion', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('canvas.water-background')).toHaveAttribute('aria-hidden', 'true');
  await page.waitForTimeout(500);
  const clip = {x: 900, y: 120, width: 250, height: 150};
  const first = await page.screenshot({clip});
  await page.waitForTimeout(1200);
  const later = await page.screenshot({clip});
  expect(first.equals(later)).toBe(false);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.waitForTimeout(300);
  const still = await page.screenshot({clip});
  await page.waitForTimeout(500);
  expect(still.equals(await page.screenshot({clip}))).toBe(true);
});

test('tolerates extension attributes on html and body during hydration', async ({page}) => {
  const hydrationErrors: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error' && /hydrat/i.test(message.text())) hydrationErrors.push(message.text());
  });
  await page.addInitScript(() => {
    const addAttributes = () => {
      document.documentElement?.setAttribute('data-lt-installed', 'true');
      if (!document.body) return false;
      document.body.setAttribute('data-new-gr-c-s-check-loaded', '14.1352.0');
      document.body.setAttribute('data-gr-ext-installed', '');
      return true;
    };
    if (!addAttributes()) {
      const observer = new MutationObserver(() => { if (addAttributes()) observer.disconnect(); });
      observer.observe(document, {childList:true, subtree:true});
    }
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('button', {name:'Start voice conversation'})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-lt-installed', 'true');
  await expect(page.locator('body')).toHaveAttribute('data-gr-ext-installed', '');
  await page.getByRole('button', {name:'How do I make my first API request?'}).click();
  await expect(page.getByText('Start a conversation, then ask:', {exact:false})).toBeVisible();
  expect(hydrationErrors).toEqual([]);
});

test('validates untrusted client tool input and trusted docs URLs', () => {
  expect(codeSchema.safeParse({title:'Example', language:'python', code:'print("hello")'}).success).toBe(true);
  expect(codeSchema.safeParse({title:'', language:'python', code:'x'}).success).toBe(false);
  expect(linkSchema.safeParse({title:'Docs',url:'https://elevenlabs.io/docs/api-reference/authentication'}).success).toBe(true);
  for (const url of ['https://elevenlabs.io.evil.test/docs/a','http://elevenlabs.io/docs','https://elevenlabs.io@evil.test/docs','https://elevenlabs.io/app','javascript:alert(1)']) expect(linkSchema.safeParse({title:'Docs',url}).success).toBe(false);
  expect(gapSchema.safeParse({question:'What is x?',topic:'x',missing_information:'unknown',reason:'not in docs'}).success).toBe(true);
  expect(gapSchema.safeParse({question:'',topic:'x',missing_information:'',reason:'x'}).success).toBe(false);
});

test('renders local empty state and suggested prompts', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', {name:'Your voice guide to the ElevenLabs API.'})).toBeVisible();
  await expect(page.getByText('Not connected')).toBeVisible();
  await page.getByRole('button',{name:'How do I make my first API request?'}).click();
  await expect(page.getByText('Start a conversation, then ask:',{exact:false})).toBeVisible();
});

test('shows denied microphone permissions', async ({page}) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'mediaDevices', {value:{getUserMedia:()=>Promise.reject(new DOMException('Denied','NotAllowedError'))}}); });
  await page.goto('/'); await page.getByRole('button',{name:'Start voice conversation'}).click();
  await expect(page.getByRole('region',{name:'Voice conversation'}).getByRole('alert')).toContainText('Microphone access was denied');
});

test('shows a failed token request', async ({page}) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'mediaDevices', {value:{getUserMedia:()=>Promise.resolve({getTracks:()=>[]})}}); });
  await page.route('**/api/conversation-token', route => route.fulfill({status:502,contentType:'application/json',body:JSON.stringify({error:'Token service unavailable.'})}));
  await page.goto('/'); await page.getByRole('button',{name:'Start voice conversation'}).click();
  await expect(page.getByRole('region',{name:'Voice conversation'}).getByRole('alert')).toContainText('Token service unavailable');
});

test('local token route rejects invalid origin', async ({request}) => {
  const forbidden = await request.post('/api/conversation-token', {headers:{origin:'https://evil.example'}});
  expect(forbidden.status()).toBe(403);
});

test('responsive layout and keyboard access', async ({page}) => {
  await page.setViewportSize({width:375,height:812}); await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.keyboard.press('Tab'); await expect(page.getByRole('link',{name:'VoiceDev home'})).toBeFocused();
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  await expect(page.getByRole('button',{name:'Start voice conversation'})).toBeFocused();
  await page.keyboard.press('Tab'); await expect(page.getByRole('button',{name:'How do I make my first API request?'})).toBeFocused();
});

test('mocked SDK connects, displays client tools, mutes and ends', async ({page}) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'mediaDevices', {value:{getUserMedia:()=>Promise.resolve({getTracks:()=>[]})}}); });
  await page.route('**/api/conversation-token', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({token:'mock-token'})}));
  await page.goto('/');
  await page.getByRole('button',{name:'Start voice conversation'}).click();
  await expect(page.getByText('Listening',{exact:true})).toBeVisible();
  await expect(page.getByText('How can I help?')).toBeVisible();
  await expect(page.getByText('How do I get started?')).toBeVisible();
  await expect(page.getByText('Start with authentication.')).toBeVisible();
  await expect(page.getByText('print("hello")')).toBeVisible();
  await expect(page.getByRole('link',{name:/Agent quickstart/})).toHaveAttribute('href','https://elevenlabs.io/docs/eleven-agents/quickstart');
  await expect(page.getByText('Unknown question?')).toBeVisible();
  await page.getByRole('button',{name:'Mute microphone'}).click();
  await expect(page.getByRole('button',{name:'Unmute microphone'})).toBeVisible();
  await page.getByRole('button',{name:'End conversation'}).click();
  await expect(page.getByText('Not connected')).toBeVisible();
});

test('reports missing server credentials without contacting ElevenLabs', async ({request}) => {
  const response = await request.post('/api/conversation-token', {headers:{origin:'http://127.0.0.1:3001'}});
  expect(response.status()).toBe(503);
  expect(await response.json()).toMatchObject({error:expect.stringContaining('configuration')});
});
