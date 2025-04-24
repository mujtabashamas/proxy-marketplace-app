'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { verifyToken } from '@/lib/api-clients/auth';

// Export the context so it can be imported directly
export const AuthContext = createContext();

// Custom hook to use the AuthContext
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkToken = async () => {
    try {
      const response = await verifyToken();
      if (!response) {
        setUser(null);
        return null;
      }

      setUser(response.data?.user || null);
      return response.data?.user || null;
    } catch (error) {
      setUser(null);
      return null;
    }
  };

  const refreshUser = useCallback(async () => {
    try {
      const response = await verifyToken();
      if (!response) {
        setUser(null);
        return null;
      }

      setUser(response.data?.user || null);
      return response.data?.user || null;
    } catch (error) {
      setUser(null);
      return null;
    }
  }, []);

  // Run only once on component mount, not on every user change
  useEffect(() => {
    const validateToken = async () => {
      try {
        console.log("validateToken");
        const response = await verifyToken();
        if (!response || !response.data) {
          setUser(null);
        } else {
          setUser(response.data.user || null);
        }
      } catch (error) {
        console.error("Token validation error:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    validateToken();
    // Empty dependency array means this runs only once on mount
  }, []);

  const value = {
    user,
    setUser,
    loading,
    checkToken,
    refreshUser
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
