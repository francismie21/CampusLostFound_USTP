import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '../types';
import { demoLogin, demoRegister } from '../services/storage';
import { isSupabaseConfigured, supabase } from '../services/supabase';

type AuthValue = { user: UserProfile | null; loading: boolean; signIn: (email:string,password:string)=>Promise<void>; signUp:(name:string,email:string,password:string)=>Promise<void>; signOut:()=>Promise<void> };
const AuthContext = createContext<AuthValue | null>(null);
const SESSION_KEY = 'campus_lf_session';
export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user,setUser] = useState<UserProfile|null>(null); const [loading,setLoading] = useState(true);
  useEffect(() => { (async()=>{
    try {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (data.session) setUser({ id:data.session.user.id, name:String(data.session.user.user_metadata?.name ?? 'Student'), email:data.session.user.email ?? '' });
        supabase.auth.onAuthStateChange((_event,session)=>setUser(session ? { id:session.user.id, name:String(session.user.user_metadata?.name ?? 'Student'), email:session.user.email ?? '' } : null));
      } else { const raw = await AsyncStorage.getItem(SESSION_KEY); if (raw) setUser(JSON.parse(raw) as UserProfile); }
    } finally { setLoading(false); }
  })(); },[]);
  const value: AuthValue = {
    user, loading,
    signIn: async(email,password)=>{
      if (isSupabaseConfigured && supabase) { const { data,error } = await supabase.auth.signInWithPassword({ email,password }); if(error) throw error; if(data.user) setUser({ id:data.user.id,name:String(data.user.user_metadata?.name ?? 'Student'),email:data.user.email ?? email }); }
      else { const u= email === 'demo@ustp.edu.ph' && password === 'demo123' ? {id:'demo-user',name:'Demo Student',email} : await demoLogin(email,password); setUser(u); await AsyncStorage.setItem(SESSION_KEY,JSON.stringify(u)); }
    },
    signUp: async(name,email,password)=>{
      if (isSupabaseConfigured && supabase) { const { data,error }=await supabase.auth.signUp({email,password,options:{data:{name}}}); if(error) throw error; if(data.user && data.session) setUser({id:data.user.id,name,email}); else throw new Error('Account created. Check your email to confirm, then sign in.'); }
      else { const u=await demoRegister(name,email,password); setUser(u); await AsyncStorage.setItem(SESSION_KEY,JSON.stringify(u)); }
    },
    signOut: async()=>{ if(isSupabaseConfigured && supabase) { const {error}=await supabase.auth.signOut(); if(error) throw error; } await AsyncStorage.removeItem(SESSION_KEY); setUser(null); }
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){ const value=useContext(AuthContext); if(!value) throw new Error('useAuth must be used inside AuthProvider'); return value; }
