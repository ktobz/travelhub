import { useEffect } from 'react';
import { SessionProvider, useSession } from 'next-auth/react';
import '../styles/globals.css';

function AuthTokenSync() {
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.apiToken) {
      localStorage.setItem('token', session.apiToken);
      if (session.user) {
        localStorage.setItem(
          'user',
          JSON.stringify({
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
            avatar: session.user.image,
          })
        );
      }
    }
  }, [session]);

  return null;
}

function MyApp({ Component, pageProps: { session, ...pageProps } }) {
  return (
    <SessionProvider session={session}>
      <AuthTokenSync />
      <Component {...pageProps} />
    </SessionProvider>
  );
}

export default MyApp;
