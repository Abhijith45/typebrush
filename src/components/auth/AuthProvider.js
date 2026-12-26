"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  getSupabaseClient,
  isGoogleAuthEnabled,
  isSupabaseConfigured
} from "@/lib/sync/supabaseClient";
import { mapAuthError } from "@/lib/sync/authValidation";
import {
  deleteAllCloudData,
  getLastSyncedAt,
  pullAndMergeAll,
  pushMutation
} from "@/lib/sync/syncService";
import { storageService } from "@/lib/storage/storageService";
import {
  trackAuthSignInStart,
  trackAuthSignInSuccess,
  trackAuthSyncComplete
} from "@/lib/analytics/ga";

const AuthContext = createContext({
  user: null,
  isConfigured: false,
  googleAuthEnabled: false,
  isLoading: false,
  isSyncing: false,
  lastSyncedAt: null,
  syncError: null,
  signInWithGoogle: async () => ({ ok: false, error: null }),
  signInWithEmail: async () => ({ ok: false, error: null }),
  signUpWithEmail: async () => ({ ok: false, error: null, needsEmailConfirmation: false }),
  resetPassword: async () => ({ ok: false, error: null }),
  signOut: async () => {},
  syncNow: async () => {},
  deleteCloudData: async () => {}
});

export function useAuth() {
  return useContext(AuthContext);
}

export default function AuthProvider({ children }) {
  const configured = isSupabaseConfigured();
  const googleAuthEnabled = isGoogleAuthEnabled();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(configured);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [syncError, setSyncError] = useState(null);
  const syncedUserRef = useRef(null);

  const runSync = useCallback(async (userId) => {
    if (!userId) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const result = await pullAndMergeAll(userId);
      setLastSyncedAt(result.syncedAt);
      trackAuthSyncComplete({
        pushed: result.pushedCount,
        pulled: result.pulledCount
      });
    } catch (err) {
      console.warn("TypeBrush Sync failed:", err);
      setSyncError("Could not sync right now. Your results remain saved on this device.");
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;

    let active = true;

    const handleSession = (session, eventName) => {
      if (!active) return;
      const nextUser = session?.user || null;
      setUser(nextUser);
      setIsLoading(false);

      if (nextUser) {
        setLastSyncedAt(getLastSyncedAt());
        storageService.setSyncListener((mutation) => {
          pushMutation(nextUser.id, mutation).then((ok) => {
            if (ok) setLastSyncedAt(Date.now());
          });
        });

        if (syncedUserRef.current !== nextUser.id) {
          syncedUserRef.current = nextUser.id;
          if (eventName === "SIGNED_IN") {
            trackAuthSignInSuccess();
          }
          runSync(nextUser.id);
        }
      } else {
        syncedUserRef.current = null;
        storageService.setSyncListener(null);
      }
    };

    client.auth.getSession().then(({ data }) => {
      handleSession(data?.session || null, "INITIAL_SESSION");
    });

    const { data: listener } = client.auth.onAuthStateChange((event, session) => {
      handleSession(session, event);
    });

    return () => {
      active = false;
      storageService.setSyncListener(null);
      listener?.subscription?.unsubscribe();
    };
  }, [runSync]);

  const signInWithGoogle = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) return { ok: false, error: "Cloud sync is not configured." };
    trackAuthSignInStart();
    setSyncError(null);
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/` : undefined;
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo }
    });
    if (error) {
      const msg = mapAuthError(error);
      setSyncError(msg);
      return { ok: false, error: msg };
    }
    return { ok: true, error: null };
  }, []);

  const signInWithEmail = useCallback(async (email, password) => {
    const client = getSupabaseClient();
    if (!client) return { ok: false, error: "Cloud sync is not configured." };
    trackAuthSignInStart();
    setSyncError(null);
    const { error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    if (error) {
      const msg = mapAuthError(error);
      return { ok: false, error: msg };
    }
    return { ok: true, error: null };
  }, []);

  const signUpWithEmail = useCallback(async (email, password) => {
    const client = getSupabaseClient();
    if (!client) return { ok: false, error: "Cloud sync is not configured.", needsEmailConfirmation: false };
    trackAuthSignInStart();
    setSyncError(null);
    const emailRedirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;
    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo }
    });
    if (error) {
      const msg = mapAuthError(error);
      return { ok: false, error: msg, needsEmailConfirmation: false };
    }
    const needsEmailConfirmation = Boolean(data?.user && !data?.session);
    return { ok: true, error: null, needsEmailConfirmation };
  }, []);

  const resetPassword = useCallback(async (email) => {
    const client = getSupabaseClient();
    if (!client) return { ok: false, error: "Cloud sync is not configured." };
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (error) {
      return { ok: false, error: mapAuthError(error) };
    }
    return { ok: true, error: null };
  }, []);

  const signOut = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) return;
    storageService.setSyncListener(null);
    syncedUserRef.current = null;
    await client.auth.signOut();
    setUser(null);
    setSyncError(null);
  }, []);

  const syncNow = useCallback(async () => {
    if (!user) return;
    await runSync(user.id);
  }, [user, runSync]);

  const deleteCloudData = useCallback(async () => {
    if (!user) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      await deleteAllCloudData(user.id);
      setLastSyncedAt(null);
    } catch (err) {
      console.warn("TypeBrush Delete cloud data failed:", err);
      setSyncError("Could not delete cloud records. Please try again.");
      throw err;
    } finally {
      setIsSyncing(false);
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isConfigured: configured,
        googleAuthEnabled,
        isLoading,
        isSyncing,
        lastSyncedAt,
        syncError,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        signOut,
        syncNow,
        deleteCloudData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
