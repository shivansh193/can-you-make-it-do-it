import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ background: 'var(--bg)', color: 'var(--text)' }}
    >
      <div className="font-chat text-[11px] tracking-[0.15em] uppercase mb-4" style={{ color: 'var(--text-muted)' }}>
        {'>'} error 404
      </div>
      <h1 className="font-display text-[48px] leading-[1.1] mb-4" style={{ color: 'var(--accent)' }}>
        Access denied
      </h1>
      <p className="font-chat text-[13px] mb-8 max-w-[320px] text-center leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        This page doesn&apos;t exist. Maybe the AI outsmarted you this time.
      </p>
      <Link
        href="/"
        className="font-chat text-[12px] tracking-[0.08em] uppercase px-6 py-3 border transition-colors hover:bg-[var(--accent)] hover:text-[var(--bg)] hover:border-[var(--accent)]"
        style={{ borderColor: 'var(--border)', color: 'var(--text)', textDecoration: 'none' }}
      >
        {'>'} return_home
      </Link>
    </main>
  );
}
