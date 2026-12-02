import { createContext } from 'react';

const AuthContext = createContext({
  user: null,
  token: null,
  ready: false,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

export default AuthContext;
