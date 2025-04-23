'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react';



const AuthContext = createContext();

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
        const response = await verifyToken();
        if (!response) {
          return null;
        }
        setUser(response.user);
      } catch (error) {
        return null;
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      validateToken();
    }
  }, [user])

  const value = {
    user,
    setUser,
    loading,
    checkToken,
    clearUserSession,
    refreshUser
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
