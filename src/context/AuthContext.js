'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { verifyToken } from '@/lib/api-clients/auth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkToken = async () => {
    try {
      const response = await verifyToken();
      if (!response) {
        return null;
      }

      setUser(response.user);
    } catch (error) {
      return null;
    }
  };

  const refreshUser = useCallback(async () => {
    try {

      const response = await verifyToken();
      if (!response) {
        return null;
      }

      setUser(response.user);
    } catch (error) {
      return null;
    }
  })

  useEffect(() => {
    const validateToken = async () => {
      try {
        console.log("validateToken");
        const response = await verifyToken();
        if (!response) {
          return null;
        }
        setUser(response.data.user);
      } catch (error) {
        return null;
      } finally {
        setLoading(false);
      }
    }

    validateToken();

  }, [user])

  const value = {
    user,
    setUser,
    loading,
    checkToken,
    useAuth,
    refreshUser
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
