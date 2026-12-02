import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Skeleton from '../../components/ui/Skeleton';
import useAuth from './useAuth';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const { isAuthenticated, ready } = useAuth();

  useEffect(() => {
    if (!ready || isAuthenticated) return;
    const callbackUrl = router.asPath;
    router.replace(`/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }, [ready, isAuthenticated, router]);

  if (!ready || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <Skeleton className="mb-4 h-8 w-48" />
        <Skeleton className="mb-3 h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <p className="mt-6 text-center text-sm text-gray-500">Checking your session…</p>
      </div>
    );
  }

  return children;
}
