import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/api.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('careerlink_token');
    const storedUser = localStorage.getItem('careerlink_user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const res = await api.post('/auth/login', { username, password });
    const data = res.data.data;
    const { token, userId, username: uname, email, role } = data;
    const userObj = { userId, username: uname, email, role };
    setToken(token);
    setUser(userObj);
    localStorage.setItem('careerlink_token', token);
    localStorage.setItem('careerlink_user', JSON.stringify(userObj));
    return userObj;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const data = res.data.data;
    const { token, userId, username, email, role } = data;
    const userObj = { userId, username, email, role };
    setToken(token);
    setUser(userObj);
    localStorage.setItem('careerlink_token', token);
    localStorage.setItem('careerlink_user', JSON.stringify(userObj));
    return userObj;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('careerlink_token');
    localStorage.removeItem('careerlink_user');
  };

  const isRecruiter = () => user?.role === 'RECRUITER';
  const isJobSeeker = () => user?.role === 'JOB_SEEKER';

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isRecruiter, isJobSeeker }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
