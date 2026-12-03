import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir:'./tests', timeout:30000,
  use:{baseURL:'http://127.0.0.1:3001', ...devices['Desktop Chrome']}, reporter:'list',
  webServer:{command:'npx next dev --webpack --hostname 127.0.0.1 --port 3001', url:'http://127.0.0.1:3001', reuseExistingServer:false, timeout:60000, env:{VOICEDEV_MOCK_SDK:'1',ELEVENLABS_API_KEY:'',ELEVENLABS_AGENT_ID:''}},
});
