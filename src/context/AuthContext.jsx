import { createContext, useContext, useState, useEffect } from 'react';
import client from '../api/client';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      localStorage.removeItem('token');
      delete client.defaults.headers.common['Authorization'];
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await client.get('/auth/me');
      setUser(response.data.data);
    } catch (error) {
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    const response = await client.post('/auth/login', { username, password });
    const payload = response.data.data;
    setToken(payload.access_token);
    setUser(payload.user);
    return payload.user;
  };

  const register = async (userData) => {
    await client.post('/auth/register', userData);
    // After successful registration, log them in
    return await login(userData.username, userData.password);
  };

  const logout = async () => {
    try {
      await client.post('/auth/logout');
    } catch (e) {}
    setToken(null);
    setUser(null);
  };

  const hasRole = (role) => {
    return user?.roles?.some(r => r.name === role) || false;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token,
      login, 
      register, 
      logout, 
      loading, 
      isAuthenticated: !!user,
      hasRole
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
