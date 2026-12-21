
import { createContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext(null);

// Authentication Provider
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore User Session
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await API.get('/auth/me');
        setUser(response.data.user);
      } catch (error) {
        localStorage.removeItem('token');
        setUser(null);
        console.error('Session Restore Error:', error.message);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Login User
  const login = async (email, password) => {
    const response = await API.post('/auth/login', {
      email,
      password,
    });

    localStorage.setItem('token', response.data.token);

    // Get Updated User Data Including Role
    const userResponse = await API.get('/auth/me');

    setUser(userResponse.data.user);

    return {
      ...response.data,
      user: userResponse.data.user,
    };
  };

  // Register New User
  const register = async (name, email, password) => {
    const response = await API.post('/auth/register', {
      name,
      email,
      password,
    });

    return response.data;
  };

  // Logout User
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
