import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../lib/api';
import PageShell from '../../components/PageShell';
import Markdown from '../../components/Markdown';

export default function BlogPostPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    api
      .get(`/api/blog/${slug}`)
      .then(({ data }) => alive && setPost(data.post))
      .catch(() => alive && setError('Article not found.'));
    return () => {
      alive = false;
    };
  }, [slug]);

  return (
    <PageShell
      title={`${post?.title || 'Article'} — TravelHub`}
      description={post?.excerpt}
      eyebrow={post?.category || 'Journal'}
      heading={post?.title || (error ? 'Article not found' : 'Loading…')}
      subheading={post?.excerpt}
    >
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error} <Link href="/blog" className="font-semibold underline">Back to the journal</Link>.
        </div>
      ) : null}

      {post ? (
        <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-6 flex flex-wrap gap-x-6 gap-y-1 border-b border-gray-100 pb-4 text-xs text-gray-400">
            <span>{post.author}</span>
            <span>{post.reading_minutes} min read</span>
            {post.published_at ? <span>{new Date(post.published_at).toLocaleDateString()}</span> : null}
          </div>
          <Markdown content={post.content} className="max-w-3xl" />
          <div className="mt-10 border-t border-gray-100 pt-6">
            <Link href="/blog" className="text-sm font-semibold text-primary-600 hover:text-primary-700">← Back to the journal</Link>
          </div>
        </article>
      ) : !error ? (
        <div className="space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-4 animate-pulse rounded bg-gray-100" style={{ width: `${94 - i * 9}%` }} />
          ))}
        </div>
      ) : null}
    </PageShell>
  );
}
