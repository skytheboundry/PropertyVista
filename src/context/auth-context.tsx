
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { ref, set, get, child, update } from 'firebase/database';
import { auth, db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';

// Extend the Firebase User type to include our custom fields
export interface User extends FirebaseUser {
  walletBalance: number;
  phoneNumber: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string, phoneNumber: string, rechargeAmount: number) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserBalance: (uid: string, newBalance: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          const userRef = child(ref(db), `users/${firebaseUser.uid}`);
          const snapshot = await get(userRef);
          if (snapshot.exists()) {
            // Combine firebase user data with our custom data from RTDB
            const customData = snapshot.val();
            setUser({ ...firebaseUser, ...customData });
          } else {
            // This might happen if the user exists in Auth but not in DB.
            // We can decide how to handle this, for now, just set basic user.
            setUser({ ...firebaseUser, walletBalance: 0, phoneNumber: '' });
          }
        } else {
          setUser(null);
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateUserBalance = async (uid: string, newBalance: number) => {
    const userRef = ref(db, 'users/' + uid);
    await update(userRef, { walletBalance: newBalance });
    if (user && user.uid === uid) {
      setUser({ ...user, walletBalance: newBalance });
    }
  };

  const signUp = async (email: string, password: string, displayName: string, phoneNumber: string, rechargeAmount: number) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;
        await updateProfile(firebaseUser, { displayName });
        
        const userRef = ref(db, 'users/' + firebaseUser.uid);
        const userData = {
        displayName,
        email,
        phoneNumber,
        walletBalance: rechargeAmount,
        };
        await set(userRef, userData);
        
        // Set the user state with the combined data
        setUser({ ...firebaseUser, ...userData });
    } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
            throw new Error('This email address is already in use by another account.');
        } else {
            throw error;
        }
    }
  };

  const signIn = async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    const snapshot = await get(child(ref(db), `users/${firebaseUser.uid}`));
    if (snapshot.exists()) {
        const customData = snapshot.val();
        setUser({ ...firebaseUser, ...customData });
    } else {
        // Handle case where user exists in Auth but not DB (e.g., old account)
        const userData = {
            displayName: firebaseUser.displayName,
            email: firebaseUser.email,
            phoneNumber: '',
            walletBalance: 0, // Default balance
        };
        await set(ref(db, 'users/' + firebaseUser.uid), userData);
        setUser({ ...firebaseUser, ...userData });
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUser(null);
  };

  if (loading) {
    return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="h-16 w-16 animate-spin" />
        </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, updateUserBalance }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
