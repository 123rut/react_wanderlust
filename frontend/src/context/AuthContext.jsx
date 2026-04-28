import { useEffect, useState } from "react";
import api from "../api/axios";
import AuthContext from "./auth-context";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthResolved, setIsAuthResolved] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const response = await api.get("/users/me");

        if (!isMounted) {
          return;
        }

        setUser(response.data);
        setIsAuthenticated(true);
      } catch {
        if (!isMounted) {
          return;
        }

        setUser(null);
        setIsAuthenticated(false);
      } finally {
        if (isMounted) {
          setIsAuthResolved(true);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = ({ user: authenticatedUser }) => {
    setUser(authenticatedUser);
    setIsAuthenticated(true);
    setIsAuthResolved(true);
  };

  const logout = async () => {
    try {
      await api.post("/users/logout");
    } catch {
      // We still clear local auth state even if the cookie is already gone.
    }

    setUser(null);
    setIsAuthenticated(false);
    setIsAuthResolved(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAuthResolved,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
