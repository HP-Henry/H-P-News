'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en"><body style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f8f8f3', color: '#172521', fontFamily: 'system-ui, sans-serif' }}>
    <main style={{ width: 'min(100%, 520px)', padding: 32, background: '#fff', border: '1px solid #e4e8df', borderRadius: 12 }}>
      <p style={{ color: '#718638', fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>H/P NEWS</p>
      <h1>We hit a temporary snag.</h1>
      <p style={{ color: '#68736c', lineHeight: 1.6 }}>Please try loading the page again. If it continues, check the Vercel deployment logs.</p>
      <button onClick={reset} style={{ border: 0, borderRadius: 6, padding: '12px 18px', background: '#172521', color: '#fff', cursor: 'pointer' }}>Try again</button>
    </main>
  </body></html>;
}
