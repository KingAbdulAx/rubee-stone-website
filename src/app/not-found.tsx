import Link from "next/link";

export default function NotFound() {
  return (
    <main data-theme="company" className="flex min-h-screen flex-col items-center justify-center bg-bg px-6 text-center text-ink">
      <p className="eyebrow text-accent">Page not found</p>
      <h1 className="mt-4 font-serif text-5xl text-primary">This page doesn’t exist</h1>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="eyebrow rounded-full bg-primary px-6 py-4 text-on-primary">Home</Link>
        <Link href="/beyond-the-sacred-days" className="eyebrow rounded-full border border-line px-6 py-4">Beyond the Sacred Days</Link>
      </div>
    </main>
  );
}
