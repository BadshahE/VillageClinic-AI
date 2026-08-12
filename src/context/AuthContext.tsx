import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, Profile } from '../lib/supabase';

export type UserRole = 'health_worker' | 'doctor' | 'admin';

interface AuthContextType {
  currentUser: Profile | null;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  isLoading: boolean;
  demoProfiles: Profile[];
  switchDemoUser: (profileId: string) => void;
  signOut: () => Promise<void>;
  signInUser: (email: string, password?: string) => Promise<boolean>;
  signUpUser: (fullName: string, email: string, role: UserRole, phone?: string, specialization?: string, healthCentreId?: string) => Promise<boolean>;
}

const DEFAULT_DEMO_PROFILES: Profile[] = [
  {
    id: '20000000-0000-0000-0000-000000000001',
    full_name: 'Anita Devi',
    email: 'anita.worker@villageclinic.org',
    role: 'health_worker',
    phone: '+91 91234 56789',
    health_centre_id: '10000000-0000-0000-0000-000000000001',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: '20000000-0000-0000-0000-000000000003',
    full_name: 'Dr. Rajesh Sharma',
    email: 'dr.rajesh@villageclinic.org',
    role: 'doctor',
    phone: '+91 99887 76655',
    health_centre_id: '10000000-0000-0000-0000-000000000001',
    specialization: 'General Medicine & Infectious Diseases',
    avatar_url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: '20000000-0000-0000-0000-000000000005',
    full_name: 'Admin User',
    email: 'admin@villageclinic.org',
    role: 'admin',
    phone: '+91 90000 11111',
    specialization: 'Chief Health Administrator',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
  }
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [demoProfiles, setDemoProfiles] = useState<Profile[]>(DEFAULT_DEMO_PROFILES);
  const [currentUser, setCurrentUser] = useState<Profile | null>(DEFAULT_DEMO_PROFILES[0]);
  const [activeRole, setActiveRole] = useState<UserRole>('health_worker');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchProfilesFromSupabase();
  }, []);

  const fetchProfilesFromSupabase = async () => {
    try {
      const { data, error } = await supabase.from('profiles').select('*');
      if (!error && data && data.length > 0) {
        setDemoProfiles(data as Profile[]);
        const defaultWorker = data.find(p => p.role === 'health_worker') || data[0];
        setCurrentUser(defaultWorker);
        setActiveRole(defaultWorker.role);
      }
    } catch (err) {
      console.warn('Using default fallback demo profiles:', err);
    }
  };

  const switchDemoUser = (profileId: string) => {
    const target = demoProfiles.find(p => p.id === profileId);
    if (target) {
      setCurrentUser(target);
      setActiveRole(target.role);
    }
  };

  const handleSetActiveRole = (role: UserRole) => {
    setActiveRole(role);
    const matching = demoProfiles.find(p => p.role === role);
    if (matching) {
      setCurrentUser(matching);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  };

  const signInUser = async (email: string, password?: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      // 1. Check existing profiles list
      const matching = demoProfiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (matching) {
        setCurrentUser(matching);
        setActiveRole(matching.role);
        return true;
      }

      // 2. Fetch from Supabase
      const { data } = await supabase.from('profiles').select('*').eq('email', email).single();
      if (data) {
        const prof = data as Profile;
        setDemoProfiles(prev => [...prev, prof]);
        setCurrentUser(prof);
        setActiveRole(prof.role);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Sign in error', e);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signUpUser = async (
    fullName: string,
    email: string,
    role: UserRole,
    phone?: string,
    specialization?: string,
    healthCentreId?: string
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const newProfile: Profile = {
        id: crypto.randomUUID ? crypto.randomUUID() : `u-${Date.now()}`,
        full_name: fullName,
        email,
        role,
        phone,
        specialization,
        health_centre_id: healthCentreId,
        avatar_url: role === 'doctor'
          ? 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80'
          : role === 'admin'
          ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
      };

      const { data, error } = await supabase.from('profiles').insert([newProfile]).select().single();
      const saved = (!error && data) ? (data as Profile) : newProfile;

      setDemoProfiles(prev => [...prev, saved]);
      setCurrentUser(saved);
      setActiveRole(saved.role);
      return true;
    } catch (e) {
      console.error('Sign up error', e);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeRole,
        setActiveRole: handleSetActiveRole,
        isLoading,
        demoProfiles,
        switchDemoUser,
        signOut,
        signInUser,
        signUpUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
