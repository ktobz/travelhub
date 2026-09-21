import Head from 'next/head';
import Navbar from './Navbar';
import Footer from './Footer';

/**
 * Shared page shell: document head, navbar, a refined hero header and footer.
 * Keeps every secondary page visually consistent.
 */
export default function PageShell({
  title,
  description = '',
  eyebrow,
  heading,
  subheading,
  actions,
  children,
  wide = false,
}) {
  return (
    <>
      <Head>
        <title>{title}</title>
        {description ? <meta name="description" content={description} /> : null}
      </Head>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />

        <header className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white">
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-primary-500/10 blur-3xl" />
          <div className={`relative mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 ${wide ? 'max-w-7xl' : 'max-w-5xl'}`}>
            {eyebrow ? (
              <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-200">
                {eyebrow}
              </span>
            ) : null}
            <h1 className="mt-4 text-4xl md:text-5xl font-serif font-bold tracking-tight">{heading}</h1>
            {subheading ? <p className="mt-4 max-w-2xl text-lg text-slate-300">{subheading}</p> : null}
            {actions ? <div className="mt-6 flex flex-wrap gap-3">{actions}</div> : null}
          </div>
        </header>

        <main className="flex-1">
          <div className={`mx-auto px-4 sm:px-6 lg:px-8 py-12 ${wide ? 'max-w-7xl' : 'max-w-5xl'}`}>{children}</div>
        </main>

        <Footer />
      </div>
    </>
  );
}
