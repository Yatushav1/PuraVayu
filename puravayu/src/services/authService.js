import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const googleProvider = new GoogleAuthProvider();

export const registerUser = async (email, password, name, role = 'citizen') => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    await updateProfile(user, { displayName: name });

    const userProfile = {
      uid: user.uid,
      name,
      email,
      role,
      ecoPoints: 0,
      badge: 'Eco Starter',
      reportsCount: 0,
      resolvedCount: 0,
      createdAt: serverTimestamp(),
      area: '',
      avatar: name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
      notifications: true,
    };

    await setDoc(doc(db, 'users', user.uid), userProfile);

    return { user, profile: userProfile };
  } catch (error) {
    throw new Error(getAuthError(error.code));
  }
};

export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const profile = await getUserProfile(userCredential.user.uid);
    return { user: userCredential.user, profile };
  } catch (error) {
    throw new Error(getAuthError(error.code));
  }
};

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    let profile = await getUserProfile(user.uid);
    if (!profile) {
      profile = {
        uid: user.uid,
        name: user.displayName || 'User',
        email: user.email,
        role: 'citizen',
        ecoPoints: 0,
        badge: 'Eco Starter',
        reportsCount: 0,
        resolvedCount: 0,
        createdAt: serverTimestamp(),
        area: '',
        avatar: user.displayName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U',
      };
      await setDoc(doc(db, 'users', user.uid), profile);
    }

    return { user, profile };
  } catch (error) {
    throw new Error(getAuthError(error.code));
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    throw new Error('Failed to logout');
  }
};

export const getUserProfile = async (uid) => {
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
  } catch {
    return null;
  }
};

export const subscribeToAuth = (callback) => {
  return onAuthStateChanged(auth, callback);
};

const getAuthError = (code) => {
  const errors = {
    'auth/email-already-in-use': 'Email is already registered',
    'auth/invalid-email': 'Invalid email address',
    'auth/operation-not-allowed': 'Operation not allowed',
    'auth/weak-password': 'Password is too weak (min 6 characters)',
    'auth/user-disabled': 'Account has been disabled',
    'auth/user-not-found': 'No account found with this email',
    'auth/wrong-password': 'Incorrect password',
    'auth/invalid-credential': 'Invalid credentials. Check email and password.',
    'auth/too-many-requests': 'Too many attempts. Try again later.',
    'auth/network-request-failed': 'Network error. Check your connection.',
  };
  return errors[code] || 'Authentication failed. Try again.';
};
