'use client';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f8f8f3', color: '#172521', fontFamily: 'system-ui, sans-serif' }}>
    <section style={{ width: 'min(100%, 520px)', padding: 32, background: '#fff', border: '1px solid #e4e8df', borderRadius: 12 }}>
      <p style={{ color: '#718638', fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>H/P NEWS</p>
      <h1 style={{ fontSize: 28 }}>That page hit a snag.</h1>
      <p style={{ color: '#68736c', lineHeight: 1.6 }}>The site is still running. You can try loading this page again.</p>
      {error.digest && <p style={{ color: '#879188', fontSize: 12 }}>Reference: {error.digest}</p>}
      <button onClick={reset} style={{ border: 0, borderRadius: 6, padding: '12px 18px', background: '#172521', color: '#fff', cursor: 'pointer' }}>Try again</button>
    </section>
  </main>;
}
