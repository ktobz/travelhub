import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getValidToken } from '../lib/auth';
import 'swagger-ui-react/swagger-ui.css';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || '';
const SCHEMA_URL = `${API_BASE_URL}/api/schema`;

const SwaggerUI = dynamic(() => import('swagger-ui-react'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

// Auto-attach the app's stored JWT to every "Try it out" request, so authenticated
// endpoints work out-of-the-box once the user has signed in on the site.
const requestInterceptor = (req) => {
  try {
    if (typeof window === 'undefined') return req;
    // Never send credentials to the public schema/spec fetch.
    const url = req.url || '';
    if (url.includes('api-docs') || url.includes('/api/schema')) return req;

    const token = getValidToken();
    if (token) {
      req.headers = req.headers || {};
      if (!req.headers.Authorization && !req.headers.authorization) {
        req.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch {}
  return req;
};

const Spinner = () => (
  <div className="flex items-center justify-center py-32">
    <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function ApiDocsPage() {
  const [token, setToken] = useState(null);

  useEffect(() => {
    setToken(getValidToken());
  }, []);

  return (
    <>
      <Head>
        <title>API Documentation — TravelHub</title>
        <meta name="description" content="Explore the TravelHub REST API with interactive Swagger UI documentation." />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-serif font-bold">TravelHub API Reference</h1>
                <p className="text-sm text-slate-300 mt-2">
                  Interactive Swagger UI · OpenAPI 3.0 · Django REST Framework + drf-spectacular
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={SCHEMA_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-slate-100 text-sm font-semibold transition-colors"
                >
                  OpenAPI JSON
                </a>
                <a
                  href={`${API_BASE_URL}/api-docs`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-slate-100 text-sm font-semibold transition-colors"
                >
                  Django Swagger UI
                </a>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {token ? (
            <div className="mb-4 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span>
                You're signed in — your JWT is automatically attached to <strong>Try it out</strong> requests.
              </span>
            </div>
          ) : (
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m0 0v2m0-2h2m-2 0H8m4-8V6a2 2 0 10-4 0v1m6 6a6 6 0 11-12 0 6 6 0 0112 0z" />
              </svg>
              <span>
                Not signed in. Protected endpoints (e.g. <code className="font-mono">/api/auth/me</code>, bookings) require
                a Bearer token.
              </span>
              <Link href="/auth/signin" className="font-semibold underline underline-offset-2 hover:text-amber-800 shrink-0">
                Sign in to get a token
              </Link>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <SwaggerUI
              url={SCHEMA_URL}
              docExpansion="list"
              deepLinking={true}
              persistAuthorization={true}
              requestInterceptor={requestInterceptor}
              tryItOutEnabled={true}
              displayOperationId={false}
              filter={true}
              defaultModelsExpandDepth={1}
              defaultModelExpandDepth={1}
            />
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
}
