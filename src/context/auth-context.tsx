

'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { ref, set, get, child, update, query, orderByChild, equalTo } from 'firebase/database';
import { auth, db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import type { User } from '@/lib/types';


interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, data: Omit<User, 'uid' | 'email' | 'photoURL' | 'walletBalance' | 'role'>) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserBalance: (uid: string, newBalance: number) => Promise<void>;
  updateUserProfile: (uid: string, data: Partial<Omit<User, 'uid' | 'email' | 'photoURL' | 'walletBalance' | 'role'>>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = 'admin@vistaproperty.com';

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
            const fullUser: User = { 
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName,
                photoURL: firebaseUser.photoURL,
                ...customData
            };
            setUser(fullUser);
          } else {
            // User exists in Auth, but not in DB. This can happen if they were deleted.
            // Sign them out to prevent access.
            await firebaseSignOut(auth);
            setUser(null);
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

  const updateUserProfile = async (uid: string, data: Partial<Omit<User, 'uid' | 'email' | 'photoURL' | 'walletBalance' | 'role'>>) => {
    if (!auth.currentUser || auth.currentUser.uid !== uid) {
        throw new Error("You can only update your own profile.");
    }
    
    // Update Firebase Auth profile if displayName is being changed
    if (data.displayName) {
        await updateProfile(auth.currentUser, { displayName: data.displayName });
    }

    // Update Realtime Database
    const userRef = ref(db, 'users/' + uid);
    await update(userRef, data);

    // Update local state
    if (user && user.uid === uid) {
        setUser({ ...user, ...data });
    }
  };

  const signUp = async (email: string, password: string, data: Omit<User, 'uid' | 'email' | 'photoURL' | 'walletBalance' | 'role'>) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;
        await updateProfile(firebaseUser, { displayName: data.displayName });
        
        const userRef = ref(db, 'users/' + firebaseUser.uid);
        const role = email === ADMIN_EMAIL ? 'admin' : 'user';

        const userData = {
            displayName: data.displayName,
            email,
            phoneNumber: data.phoneNumber,
            gender: data.gender,
            address: data.address,
            city: data.city,
            country: data.country,
            walletBalance: 0, 
            role,
        };
        await set(userRef, userData);
        
        setUser({ 
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL,
            ...userData 
        });
    } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
             throw new Error('This email address is already in use by another account.');
        } else {
            throw error;
        }
    }
  };

  const signIn = async (email: string, password:string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    const snapshot = await get(child(ref(db), `users/${firebaseUser.uid}`));
    if (snapshot.exists()) {
      const customData = snapshot.val();
       const fullUser: User = { 
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            ...customData
        };
      setUser(fullUser);
    } else {
      // If user exists in Auth but not DB, they have been deleted.
      // Sign them out immediately and throw an error.
      await firebaseSignOut(auth);
      throw new Error('This account no longer exists or has been deactivated.');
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
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, updateUserBalance, updateUserProfile }}>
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
