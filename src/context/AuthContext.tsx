import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { AdminStatus, AppRole, UserProfile } from '../types';
import { AuthContext } from './authContext';

const COMPANY_OWNER_EMAIL = 'rajwardhan.patil242@vit.edu';

function parseAppRole(value: unknown): AppRole {
  if (value === 'owner' || value === 'admin' || value === 'customer') {
    return value;
  }
  return 'customer';
}

function parseAdminStatus(value: unknown): AdminStatus {
  if (
    value === 'none' ||
    value === 'pending' ||
    value === 'approved' ||
    value === 'revoked'
  ) {
    return value;
  }
  return 'none';
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<AppRole>('customer');
  const [adminStatus, setAdminStatus] = useState<AdminStatus>('none');
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const isMountedRef = useRef(true);
  const fetchSeqRef = useRef(0);
  const deferredTimerRef = useRef<number | null>(null);

  const clearAccountState = useCallback(() => {
    setProfile(null);
    setRole('customer');
    setAdminStatus('none');
  }, []);

  const loadAccountState = useCallback(
    async (activeSession: Session | null) => {
      const requestSeq = ++fetchSeqRef.current;

      if (!activeSession?.user) {
        if (isMountedRef.current) {
          clearAccountState();
        }
        return;
      }

      const userId = activeSession.user.id;

      try {
        const [profileResult, roleResult, userRoleResult] = await Promise.all([
          supabase
            .from('profiles')
            .select(
              'id, email, full_name, company_name, phone, account_type, created_at, updated_at'
            )
            .eq('id', userId)
            .maybeSingle(),
          supabase.rpc('current_user_role'),
          supabase
            .from('user_roles')
            .select('admin_status')
            .eq('user_id', userId)
            .maybeSingle(),
        ]);

        if (!isMountedRef.current || requestSeq !== fetchSeqRef.current) {
          return;
        }

        setProfile(
          !profileResult.error && profileResult.data
            ? (profileResult.data as UserProfile)
            : null
        );
        setRole(
          !roleResult.error ? parseAppRole(roleResult.data) : 'customer'
        );
        setAdminStatus(
          !userRoleResult.error && userRoleResult.data
            ? parseAdminStatus(userRoleResult.data.admin_status)
            : 'none'
        );
      } catch {
        if (!isMountedRef.current || requestSeq !== fetchSeqRef.current) {
          return;
        }
        clearAccountState();
      }
    },
    [clearAccountState]
  );

  useEffect(() => {
    isMountedRef.current = true;

    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!isMountedRef.current) {
          return;
        }

        const initialSession = error ? null : data.session;
        setSession(initialSession);
        await loadAccountState(initialSession);
      } catch {
        if (!isMountedRef.current) {
          return;
        }
        setSession(null);
        clearAccountState();
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    };

    void initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMountedRef.current) {
        return;
      }

      if (event === 'INITIAL_SESSION') {
        // Initial boot is handled cleanly by initializeAuth() above.
        return;
      }

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
      }

      setSession(nextSession);

      if (deferredTimerRef.current !== null) {
        window.clearTimeout(deferredTimerRef.current);
      }

      if (!nextSession?.user) {
        fetchSeqRef.current += 1;
        clearAccountState();
        setLoading(false);
        return;
      }

      // Defer Supabase data queries outside the GoTrue auth lock callback
      // to avoid lock contention or re-entrant auth state updates.
      deferredTimerRef.current = window.setTimeout(() => {
        deferredTimerRef.current = null;
        void loadAccountState(nextSession).finally(() => {
          if (isMountedRef.current) {
            setLoading(false);
          }
        });
      }, 0);
    });

    return () => {
      isMountedRef.current = false;
      if (deferredTimerRef.current !== null) {
        window.clearTimeout(deferredTimerRef.current);
        deferredTimerRef.current = null;
      }
      subscription.unsubscribe();
    };
  }, [clearAccountState, loadAccountState]);

  const refreshProfile = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();
    if (!isMountedRef.current) {
      return;
    }

    const currentSession = error ? null : data.session;
    setSession(currentSession);
    await loadAccountState(currentSession);
  }, [loadAccountState]);

  const signOut = useCallback(async () => {
    fetchSeqRef.current += 1;
    try {
      window.localStorage.removeItem('abss_demo_user');
    } catch {
      // Ignore storage access errors
    }

    await supabase.auth.signOut();

    if (isMountedRef.current) {
      setIsPasswordRecovery(false);
      setSession(null);
      clearAccountState();
    }
  }, [clearAccountState]);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const user = session?.user ?? null;
  const isEmailConfirmed = Boolean(user?.email_confirmed_at);
  const isOwner =
    role === 'owner' &&
    user?.email?.toLowerCase() === COMPANY_OWNER_EMAIL &&
    isEmailConfirmed;
  const isAdmin =
    role === 'admin' && adminStatus === 'approved' && isEmailConfirmed;
  const isStaff = isOwner || isAdmin;

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      role,
      adminStatus,
      loading,
      isPasswordRecovery,
      isOwner,
      isAdmin,
      isStaff,
      refreshProfile,
      signOut,
      clearPasswordRecovery,
    }),
    [
      session,
      user,
      profile,
      role,
      adminStatus,
      loading,
      isPasswordRecovery,
      isOwner,
      isAdmin,
      isStaff,
      refreshProfile,
      signOut,
      clearPasswordRecovery,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
