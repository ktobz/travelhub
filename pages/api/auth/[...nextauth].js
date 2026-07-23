import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import axios from 'axios';

const API_URL = process.env.API_URL || 'http://localhost:5000';

function isConfigured(val) {
  return val && val.length > 8 && !val.startsWith('your-');
}

const googleConfigured = isConfigured(process.env.GOOGLE_CLIENT_ID) && isConfigured(process.env.GOOGLE_CLIENT_SECRET);
const githubConfigured = isConfigured(process.env.GITHUB_CLIENT_ID) && isConfigured(process.env.GITHUB_CLIENT_SECRET);

const providers = [];

if (googleConfigured) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

if (githubConfigured) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    })
  );
}

export const authOptions = {
  providers,
  callbacks: {
    async signIn({ user, account, profile }) {
      try {
        if (account?.provider === 'google') {
          const { data } = await axios.post(`${API_URL}/api/auth/google`, {
            idToken: account.id_token,
            googleId: profile?.sub,
            name: user.name,
            email: user.email,
            avatar: user.image,
          });
          user.apiToken = data.token;
          user.dbId = data.user?.id;
        } else if (account?.provider === 'github') {
          const { data } = await axios.post(`${API_URL}/api/auth/github`, {
            githubId: String(profile?.id ?? account.providerAccountId),
            name: user.name,
            email: user.email,
            avatar: user.image,
          });
          user.apiToken = data.token;
          user.dbId = data.user?.id;
        }
      } catch (error) {
        console.error(
          `Failed to sync ${account?.provider} user with API server:`,
          error.response?.data?.error || error.message
        );
      }
      return true;
    },
    async jwt({ token, account, user }) {
      if (account) {
        token.accessToken = account.access_token;
        token.provider = account.provider;
      }
      if (user) {
        token.id = user.dbId || user.id;
        if (user.apiToken) {
          token.apiToken = user.apiToken;
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.provider = token.provider;
      session.apiToken = token.apiToken;
      if (session.user) {
        session.user.id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
