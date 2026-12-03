import type { Metadata } from 'next';
import WaterBackground from '../components/water-background';
import './globals.css';
export const metadata: Metadata = { title: 'VoiceDev — Developer onboarding, spoken', description: 'A voice-powered guide to the ElevenLabs developer platform.' };
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  // Browser extensions can add attributes to <html> and <body> before hydration.
  return <html lang="en" suppressHydrationWarning><body suppressHydrationWarning><WaterBackground />{children}</body></html>;
}
