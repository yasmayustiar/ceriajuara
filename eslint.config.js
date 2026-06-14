import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { User, Parent, Tutor, Role } from '../types';
import type { Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  profile: Parent | Tutor | null;
  role: Role | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string, roleName: string, phone?: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Parent | Tutor | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserData = useCallback(async (userId: string) => {
    try {
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*, role:roles(*)')
        .eq('id', userId)
        .single();

      if (userError) {
        throw userError;
      }

      if (userData) {
        const userRole = Array.isArray(userData.role) ? userData.role[0] : userData.role;
        setUser(userData);
        setRole(userRole);

        // Fetch profile based on role
        if (userRole?.name === 'parent') {
          const { data: parentData } = await supabase
            .from('parents')
            .select('*')
            .eq('id', userId)
            .single();
          setProfile(parentData);
        } else if (userRole?.name === 'tutor') {
          const { data: tutorData } = await supabase
            .from('tutors')
            .select('*')
            .eq('id', userId)
            .single();
          setProfile(tutorData);
        }

        // Update last login
        await supabase
          .from('users')
          .update({ last_login: new Date().toISOString() })
          .eq('id', userId);
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError('Gagal memuat data pengguna');
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) {
      await fetchUserData(session.user.id);
    }
  }, [session?.user?.id, fetchUserData]);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();

        if (!mounted) return;

        setSession(currentSession);

        if (currentSession?.user?.id) {
          await fetchUserData(currentSession.user.id);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        setError('Gagal menginisialisasi autentikasi');
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (!mounted) return;

        setSession(newSession);

        if (event === 'SIGNED_IN' && newSession?.user?.id) {
          await fetchUserData(newSession.user.id);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
          setRole(null);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchUserData]);

  const signIn = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        return { error: getAuthErrorMessage(signInError) };
      }

      if (data.session?.user?.id) {
        await fetchUserData(data.session.user.id);
      }

      return { error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan saat login';
      setError(errorMessage);
      return { error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    roleName: string,
    phone?: string
  ) => {
    try {
      setError(null);
      setLoading(true);

      // Sign up with Supabase Auth
      // The database trigger will automatically create:
      // 1. User record in public.users
      // 2. Parent or Tutor profile based on role
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: roleName,
            phone: phone || null,
          },
        },
      });

      if (signUpError) {
        return { error: getAuthErrorMessage(signUpError) };
      }

      // If user was created and phone is provided, update the user record
      if (data.user?.id && phone) {
        // Wait for trigger to complete
        await new Promise(resolve => setTimeout(resolve, 500));

        await supabase
          .from('users')
          .update({ phone: phone })
          .eq('id', data.user.id);
      }

      return { error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan saat pendaftaran';
      setError(errorMessage);
      return { error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
      setRole(null);
      setSession(null);
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    role,
    session,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function getAuthErrorMessage(error: { message: string }): string {
  const errorMessages: Record<string, string> = {
    'Invalid login credentials': 'Email atau password salah',
    'Email not confirmed': 'Email belum dikonfirmasi',
    'User already registered': 'Email sudah terdaftar',
    'Password should be at least 6 characters': 'Password minimal 6 karakter',
    'Invalid email': 'Format email tidak valid',
  };

  return errorMessages[error.message] || error.message;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
