import { useRouter, useSegments } from "expo-router"; // Assuming expo-router structure
import * as SecureStore from "expo-secure-store";
import React, { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { setAuthToken } from "../api/client";
import { queryClient } from "../lib/react-query";
import { AuthResponse, LoginDto, RegisterDto, User } from "../types/api";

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

type AccessTokenPayload = {
  sub?: string;
  email?: string;
};

const decodeAccessToken = (token: string): AccessTokenPayload | null => {
  try {
    const payload = token.split(".")[1];
    if (!payload || typeof atob !== "function") return null;

    const normalizedPayload = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(payload.length / 4) * 4, "=");

    return JSON.parse(atob(normalizedPayload));
  } catch {
    return null;
  }
};

const createSessionUser = (
  response: AuthResponse,
  fallbackEmail: string,
  fallbackName?: Pick<RegisterDto, "firstName" | "lastName">,
): User => {
  if (response.user) return response.user;

  const payload = decodeAccessToken(response.accessToken);

  return {
    id: payload?.sub ?? "",
    email: payload?.email ?? fallbackEmail,
    firstName: fallbackName?.firstName ?? "",
    lastName: fallbackName?.lastName ?? "",
    role: "USER",
    createdAt: new Date().toISOString(),
  };
};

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
      router.replace("/login");
    } else if (user && inAuthGroup) {
      router.replace("/home");
    }
  }, [user, segments, isLoading, router]);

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
      setUser(createSessionUser(response, data.email));

      authApi
        .getMe()
        .then(setUser)
        .catch((error) => {
          console.error("Failed to fetch user", error);
        });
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
      setUser(
        createSessionUser(response, data.email, {
          firstName: data.firstName,
          lastName: data.lastName,
        }),
      );

      authApi
        .getMe()
        .then(setUser)
        .catch((error) => {
          console.error("Failed to fetch user", error);
        });
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await authApi.logout();
    } catch {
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
