import React, { createContext, useContext, useEffect, useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, signInWithPopup, GoogleAuthProvider, setPersistence, browserLocalPersistence, sendPasswordResetEmail } from 'firebase/auth';
import { auth, db, doc, getDoc, setDoc, updateDoc } from '../lib/firebase';

interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  isAdmin?: boolean;
  role?: string; // admin, buyer, supplier, business_user
  companyName?: string;
  businessType?: string;
  country?: string;
  industry?: string;
  productCategories?: string;
  verificationStatus?: string;
  accountStatus?: string;
  subscriptionPlan: string;
  subscriptionStatus: string;
  createdAt?: string;
  lastLoginAt?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  loginWithEmail: (email: string, password?: string) => Promise<void>;
  registerWithEmail: (email: string, password?: string, extraFields?: Partial<AuthUser>) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  isPlatformAuthenticated: boolean;
  getToken: () => Promise<string | null>;
  updateUserSubscription: (plan: string, status: string) => void;
  updateUserFields: (fields: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  logout: async () => {},
  loginWithEmail: async () => {},
  registerWithEmail: async () => {},
  loginWithGoogle: async () => {},
  forgotPassword: async () => {},
  isPlatformAuthenticated: false,
  getToken: async () => null,
  updateUserSubscription: () => {},
  updateUserFields: () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isPlatformAuthenticated, setIsPlatformAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const updateUserSubscription = (plan: string, status: string) => {
    if (user) {
      setUser({ ...user, subscriptionPlan: plan, subscriptionStatus: status });
    }
  };

  const updateUserFields = (fields: Partial<AuthUser>) => {
    if (user) {
      setUser(prev => prev ? { ...prev, ...fields } : null);
    }
  };

  useEffect(() => {
    // Set persistence once
    try {
      setPersistence(auth, browserLocalPersistence).catch((err) => {
        console.error("Auth persistence initialization failed:", err);
      });
    } catch (err) {
      console.error("Auth persistence synchronous initialization failed:", err);
    }

    // Listen for Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Set basic user info immediately so the UI can unlock
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || 'User',
          photoURL: firebaseUser.photoURL || '',
          isAdmin: firebaseUser.email === 'nethsaraexport45@gmail.com',
          role: firebaseUser.email === 'nethsaraexport45@gmail.com' ? 'admin' : 'business_user',
          subscriptionPlan: 'STARTER',
          subscriptionStatus: 'ACTIVE',
          accountStatus: 'ACTIVE'
        });
        setIsPlatformAuthenticated(true);
      } else {
        setIsPlatformAuthenticated(false);
        setUser(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("onAuthStateChanged error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Background profile synchronization effect
  useEffect(() => {
    if (user?.uid) {
      const syncProfile = async () => {
        try {
          // Update last login time silently
          updateDoc(doc(db, 'users', user.uid), {
            lastLoginAt: new Date().toISOString()
          }).catch(() => {});

          // Fetch extended profile data
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const role = userData.role || (user.email === 'nethsaraexport45@gmail.com' ? 'admin' : 'business_user');
            const isAdmin = role === 'admin' || userData.isAdmin || user.email === 'nethsaraexport45@gmail.com';
            
            setUser(prev => prev ? {
              ...prev,
              displayName: userData.displayName || prev.displayName,
              photoURL: userData.photoURL || prev.photoURL,
              role,
              isAdmin,
              companyName: userData.companyName,
              businessType: userData.businessType,
              country: userData.country,
              industry: userData.industry,
              productCategories: userData.productCategories,
              verificationStatus: userData.verificationStatus,
              subscriptionPlan: userData.subscriptionPlan || 'STARTER',
              subscriptionStatus: userData.subscriptionStatus || 'ACTIVE',
              accountStatus: userData.accountStatus || 'ACTIVE'
            } : null);
          }
        } catch (e) {
          console.warn("[AuthContext] Background profile sync failed:", e);
        }
      };
      syncProfile();
    }
  }, [user?.uid]);

  const loginWithEmail = async (email: string, password?: string) => {
    if (!password) throw new Error("Password is required.");
    await signInWithEmailAndPassword(auth, email, password);
  };

  const registerWithEmail = async (email: string, password?: string, extraFields?: Partial<AuthUser>) => {
    if (!password) throw new Error("Password is required.");
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const role = extraFields?.role || (email === 'nethsaraexport45@gmail.com' ? 'admin' : 'business_user');
        const isAdmin = role === 'admin' || email === 'nethsaraexport45@gmail.com';
        
        const profileData = {
          uid: userCredential.user.uid,
          email,
          name: extraFields?.displayName || email.split('@')[0],
          displayName: extraFields?.displayName || email.split('@')[0],
          photoURL: extraFields?.photoURL || '',
          isAdmin,
          role,
          accountStatus: 'ACTIVE',
          subscriptionPlan: 'STARTER',
          subscriptionStatus: 'ACTIVE',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
          ...extraFields
        };

        // Create user doc in Firestore statically
        await setDoc(doc(db, 'users', userCredential.user.uid), profileData);
    } catch (error: any) {
        console.error("[AuthContext] Email registration error:", error.code, error.message);
        throw new Error(error.message || "Failed to register.");
    }
  };

  const loginWithGoogle = async () => {
    console.log("[AuthContext] Starting Google login...");
    try {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, provider);
        const firebaseUser = result.user;
        
        // Ensure user doc exists statically
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (!userDoc.exists()) {
          const role = firebaseUser.email === 'nethsaraexport45@gmail.com' ? 'admin' : 'business_user';
          const isAdmin = role === 'admin';
          
          const profileData = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            photoURL: firebaseUser.photoURL || '',
            isAdmin,
            role,
            accountStatus: 'ACTIVE',
            subscriptionPlan: 'STARTER',
            subscriptionStatus: 'ACTIVE',
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
          };
          
          await setDoc(doc(db, 'users', firebaseUser.uid), profileData);
        } else {
          // Update last login
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            lastLoginAt: new Date().toISOString()
          });
        }
    } catch (error: any) {
        console.error("[AuthContext] Google login error:", error.code, error.message);
        throw new Error("Failed to sign in with Google: " + error.message);
    }
  };

  const forgotPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    await signOut(auth);
    sessionStorage.removeItem('authenticated_session');
    setIsPlatformAuthenticated(false);
    setUser(null);
  };

  const getToken = async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken(true);
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, loginWithEmail, registerWithEmail, loginWithGoogle, forgotPassword, isPlatformAuthenticated, getToken, updateUserSubscription, updateUserFields }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
