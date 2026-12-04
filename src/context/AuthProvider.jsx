import { useEffect, useState } from "react";
import AuthContext from "./AuthContext";
import authService from "../features/auth/services/authService";
import Loading from "../components/ui/Loading";
import { useQueryClient } from "@tanstack/react-query";
import { SESSION_EXPIRED_EVENT } from "../services/apiClient";

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Clearing React auth state lets ProtectedRoute redirect to login immediately.
  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setLoading(false);
      queryClient.clear();
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, [queryClient]);
  //Check current user
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      // No token = not authenticated
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await authService.getCurrentUser();
        // Ignore an auth check that finishes after its session has expired.
        if (localStorage.getItem("token") === token) setUser(response.data);
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // const login = async (credentials) => {
  //   const response = await authService.login(credentials);
  //   const { user, token } = response.data;
  //   localStorage.setItem("token", token);
  //   setUser(user);

  //   return response;
  // };
  const login = async (credentials) => {
    const response = await authService.login(credentials);
    const userData = response.data;

    localStorage.setItem("token", userData.token);

    setUser({
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
    });

    return userData;
  };

  // Logout user
  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      localStorage.removeItem("token");
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateProfile: profile => setUser(current => current ? ({ ...current, ...profile,
          username: profile.name, profile: profile.profile_url }) : current),
      }}
    >
      {loading ? <Loading /> : children}
    </AuthContext.Provider>
  );
}
