import { createContext, useContext, useState } from 'react';
const AuthContext = createContext();
const empty = { customer: null, token: null, role: null };
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => JSON.parse(localStorage.getItem('auth')) || empty);
  const login = ({ customer, token, role }) => {
    localStorage.setItem('auth', JSON.stringify({ customer, token, role }));
    setAuth({ customer, token, role });
  };
  const logout = () => { localStorage.removeItem('auth'); setAuth(empty); };
  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
