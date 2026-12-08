import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Restore session from localStorage so a refresh keeps you logged in
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('customer');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (tokenValue, customerValue) => {
    setToken(tokenValue);
    setCustomer(customerValue);
    localStorage.setItem('token', tokenValue);
    localStorage.setItem('customer', JSON.stringify(customerValue));
  };

  const logout = () => {
    setToken(null);
    setCustomer(null);
    localStorage.removeItem('token');
    localStorage.removeItem('customer');
  };

  const role = customer ? customer.role : null;

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
