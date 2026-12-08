import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { AdminStatus, AppRole, UserProfile } from '../types';

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  role: AppRole;
  adminStatus: AdminStatus;
  loading: boolean;
  isPasswordRecovery: boolean;
  isOwner: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  clearPasswordRecovery: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);
