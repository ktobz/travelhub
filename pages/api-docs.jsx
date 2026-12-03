import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || '';
const DOCS_URL = `${API_BASE_URL}/api/v1/docs/`;
const SCHEMA_URL = `${API_BASE_URL}/api/schema`;

export default function ApiDocsPage() {
  return (
    <>
      <Head>
        <title>API Reference — TravelHub</title>
        <meta
          name="description"
          content="Explore the TravelHub REST API with interactive Swagger UI documentation."
        />
      </Head>

      <div className="min-h-screen bg-surface">
        <Navbar />

        <section className="bg-gradient-to-br from-primary-700 to-primary-900 text-white">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="font-display text-3xl font-extrabold md:text-4xl">TravelHub API Reference</h1>
                <p className="mt-2 text-sm text-primary-100">
                  Interactive Swagger UI · OpenAPI 3.0 · Django REST Framework
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={SCHEMA_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Download schema
                </a>
                <a
                  href={DOCS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-lg bg-white px-4 py-2 text-sm font-bold text-primary-700 transition hover:bg-primary-50"
                >
                  Open fullscreen
                </a>
              </div>
            </div>
          </div>
        </section>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-navy-100/70 bg-white shadow-sm">
            <iframe
              title="TravelHub Swagger UI"
              src={DOCS_URL}
              className="h-[78vh] min-h-[560px] w-full border-0"
              loading="lazy"
            />
          </div>
          <p className="mt-3 text-center text-xs text-gray-400">
            Served by the TravelHub Django API. If the frame is blocked,{' '}
            <a href={DOCS_URL} className="font-semibold text-primary-700 hover:text-primary-800">
              open the reference in a new tab
            </a>
            .
          </p>
        </main>

        <Footer />
      </div>
    </>
  );
}
