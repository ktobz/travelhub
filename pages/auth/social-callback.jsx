import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import api from '../../lib/api';

export default function SocialCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    if (!router.isReady) return;

    const { code, token, user, error: urlError, error_description } = router.query;

    if (urlError) {
      const displayMsg =
        urlError === 'OAuthSetup'
          ? 'Social sign-in is not configured. Add provider credentials to your .env file and restart the backend.'
          : error_description || urlError;
      setError(displayMsg);
      setTimeout(() => router.replace(`/auth/signin?error=${encodeURIComponent(displayMsg)}`), 2500);
      return;
    }

    // Direct token + user handoff (Section 5.2 of GOOGLE_OAUTH_FIX_GUIDE.md)
    if (token && user) {
      try {
        const userObj = typeof user === 'string' ? JSON.parse(user) : user;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userObj));
        router.replace('/');
        return;
      } catch {
        localStorage.setItem('token', token);
        localStorage.setItem('user', typeof user === 'string' ? user : JSON.stringify(user));
        router.replace('/');
        return;
      }
    }

    if (!code) {
      setError('Missing sign-in code.');
      setTimeout(() => router.replace('/auth/signin'), 2500);
      return;
    }

    const complete = async () => {
      try {
        const { data } = await api.post('/api/auth/exchange', { code });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        router.replace('/');
      } catch (err) {
        setError(err.response?.data?.error || 'Social sign-in failed. Please try again.');
        setTimeout(() => router.replace('/auth/signin'), 2500);
      }
    };

    complete();
  }, [router.isReady, router.query]);

  return (
    <>
      <Head>
        <title>Signing In — TravelHub</title>
      </Head>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        {error ? (
          <p className="text-red-600 text-sm">{error}</p>
        ) : (
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>
    </>
  );
}
