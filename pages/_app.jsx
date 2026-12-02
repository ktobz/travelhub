import { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import '../styles/globals.css';
import { CartProvider } from '../lib/cart';
import { createQueryClient } from '../lib/queryClient';
import { CurrencyProvider } from '../lib/currency';
import AuthProvider from '../features/auth/AuthProvider';

function MyApp({ Component, pageProps }) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CurrencyProvider>
          <CartProvider>
            <Component {...pageProps} />
          </CartProvider>
        </CurrencyProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default MyApp;
