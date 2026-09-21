import { useEffect, useState } from 'react';
import api from '../lib/api';
import Markdown from './Markdown';
import PageShell from './PageShell';

/**
 * Renders a versioned legal document fetched from the API (`/api/legal/<slug>`).
 * Used by /terms, /privacy, /refund and /cookies so the text has a single source
 * of truth in the database.
 */
export default function LegalDocument({ slug, fallbackTitle }) {
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api
      .get(`/api/legal/${slug}`)
      .then(({ data }) => alive && setDoc(data.document))
      .catch(() => alive && setError('We could not load this document right now. Please try again shortly.'));
    return () => {
      alive = false;
    };
  }, [slug]);

  return (
    <PageShell
      title={`${doc?.title || fallbackTitle} — TravelHub`}
      description={doc?.summary || `${fallbackTitle} for TravelHub.`}
      eyebrow="Legal"
      heading={doc?.title || fallbackTitle}
      subheading={doc?.summary}
    >
      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div> : null}

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-10">
        <div className="mb-6 flex flex-wrap gap-x-6 gap-y-1 border-b border-gray-100 pb-4 text-xs text-gray-400">
          {doc?.version ? <span>Version {doc.version}</span> : null}
          {doc?.effective_date ? <span>Effective {doc.effective_date}</span> : null}
        </div>
        {doc ? (
          <Markdown content={doc.body} className="max-w-3xl" />
        ) : !error ? (
          <div className="space-y-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 animate-pulse rounded bg-gray-100" style={{ width: `${92 - i * 7}%` }} />
            ))}
          </div>
        ) : null}
      </div>
    </PageShell>
  );
}
