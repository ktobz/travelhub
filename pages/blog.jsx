import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../lib/api';
import PageShell from '../components/PageShell';
import Pagination from '../components/Pagination';

const PAGE_SIZE = 6;

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [category, setCategory] = useState('All');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (cat = category, page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page, pageSize: PAGE_SIZE });
      if (cat && cat !== 'All') params.set('category', cat);
      const { data } = await api.get(`/api/blog?${params.toString()}`);
      setPosts(data.posts);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
    } catch {
      setError('Unable to load articles right now.');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load('All', 1);
  }, []);

  useEffect(() => {
    const found = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    if (found.length) setCategories((prev) => Array.from(new Set([...prev, ...found])));
  }, [posts]);

  const pick = (cat) => {
    setCategory(cat);
    load(cat, 1);
  };

  return (
    <PageShell
      title="Travel Journal — TravelHub"
      description="Guides, tips and inspiration for smarter travel."
      eyebrow="Editorial"
      heading="The Travel Journal"
      subheading="Field-tested guides on flights, hotels, rail and everything in between."
      wide
    >
      <div className="mb-8 flex flex-wrap gap-2">
        {['All', ...categories].map((cat) => (
          <button
            key={cat}
            onClick={() => pick(cat)}
            className={`rounded-full border-2 px-4 py-2 text-sm font-medium transition-all ${
              category === cat
                ? 'border-primary-600 bg-primary-600 text-white shadow'
                : 'border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {error ? <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div> : null}

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6">
              <div className="mb-4 h-40 rounded-xl bg-gray-100" />
              <div className="mb-2 h-4 w-2/3 rounded bg-gray-100" />
              <div className="h-3 w-1/2 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center text-gray-500">No articles yet.</div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-44 overflow-hidden bg-gradient-to-br from-slate-800 to-indigo-900">
                  {post.cover_image ? (
                    <img src={post.cover_image} alt={post.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-3xl font-serif text-white/80">TravelHub</div>
                  )}
                  {post.category ? (
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-700">
                      {post.category}
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="mb-2 text-lg font-bold leading-snug text-gray-900 group-hover:text-primary-700">{post.title}</h2>
                  <p className="mb-4 flex-1 text-sm text-gray-500">{post.excerpt}</p>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{post.author}</span>
                    <span>{post.reading_minutes} min read</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <Pagination page={meta.page} pages={meta.pages} total={meta.total} pageSize={PAGE_SIZE} onPageChange={(p) => load(category, p)} />
        </>
      )}
    </PageShell>
  );
}
