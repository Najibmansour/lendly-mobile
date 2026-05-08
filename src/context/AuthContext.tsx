import { useRouter, useSegments } from "expo-router"; // Assuming expo-router structure
import * as SecureStore from "expo-secure-store";
import React, { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { setAuthToken } from "../api/client";
import { queryClient } from "../lib/react-query";
import { LoginDto, RegisterDto, User } from "../types/api";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signIn: (data: LoginDto) => Promise<void>;
  signUp: (data: RegisterDto) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = await SecureStore.getItemAsync("accessToken");
        if (token) {
          setAuthToken(token);
          // Verify token and get user data
          try {
            const userData = await authApi.getMe();
            setUser(userData);
          } catch (error) {
            console.error("Failed to fetch user", error);
            // If fetching user fails (e.g. invalid token), clear session
            await signOut();
          }
        }
      } catch (e) {
        console.error("Failed to load token", e);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  // Protected route logic
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated and trying to access protected route
      router.push("/(auth)/login");
    }
    // Navigation after sign in/up is handled in the respective components
  }, [user, segments, isLoading]);

  const signIn = async (data: LoginDto) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(data);
      // Save tokens first
      await SecureStore.setItemAsync("accessToken", response.accessToken);
      if (response.refreshToken) {
        await SecureStore.setItemAsync("refreshToken", response.refreshToken);
      }
      setAuthToken(response.accessToken);
      // Fetch user data using the new token
      const userData = await authApi.getMe();
      setUser(userData);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (data: RegisterDto) => {
    setIsLoading(true);
    try {
      const response = await authApi.register(data);
      // Save tokens first
      await SecureStore.setItemAsync("accessToken", response.accessToken);
      if (response.refreshToken) {
        await SecureStore.setItemAsync("refreshToken", response.refreshToken);
      }
      setAuthToken(response.accessToken);
      // Fetch user data using the new token
      const userData = await authApi.getMe();
      setUser(userData);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      // Ignore logout errors (e.g. token already invalid)
    }
    await SecureStore.deleteItemAsync("accessToken");
    await SecureStore.deleteItemAsync("refreshToken");
    setAuthToken(null);
    queryClient.removeQueries({ queryKey: ["bookings"] });
    queryClient.removeQueries({ queryKey: ["booking"] });
    queryClient.removeQueries({ queryKey: ["tos"] });
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
