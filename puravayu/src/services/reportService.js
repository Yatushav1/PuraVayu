import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { dummyReports } from '../data/dummyData';

// Use demo data if Firebase is not configured
const IS_DEMO = import.meta.env.VITE_FIREBASE_API_KEY === undefined || 
               import.meta.env.VITE_FIREBASE_API_KEY === 'demo-api-key';

export const createReport = async (reportData, imageFile) => {
  try {
    let imageUrl = reportData.imageUrl || null;

    if (imageFile && !IS_DEMO) {
      const storageRef = ref(storage, `reports/${Date.now()}_${imageFile.name}`);
      const snapshot = await uploadBytes(storageRef, imageFile);
      imageUrl = await getDownloadURL(snapshot.ref);
    }

    const report = {
      ...reportData,
      imageUrl,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      upvotes: 0,
      comments: [],
    };

    if (IS_DEMO) {
      const demoReport = {
        ...report,
        id: `rpt_${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      return demoReport;
    }

    const docRef = await addDoc(collection(db, 'reports'), report);
    return { id: docRef.id, ...report };
  } catch (error) {
    console.error('Error creating report:', error);
    throw error;
  }
};

export const getReports = async (filters = {}) => {
  if (IS_DEMO) {
    let reports = [...dummyReports];
    if (filters.status) reports = reports.filter(r => r.status === filters.status);
    if (filters.severity) reports = reports.filter(r => r.severity === filters.severity);
    if (filters.area) reports = reports.filter(r => r.area?.toLowerCase().includes(filters.area.toLowerCase()));
    return reports;
  }

  try {
    let q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));

    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }
    if (filters.severity) {
      q = query(q, where('severity', '==', filters.severity));
    }
    if (filters.reporterId) {
      q = query(q, where('reporterId', '==', filters.reporterId));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().createdAt?.toDate() || new Date(),
    }));
  } catch (error) {
    console.error('Error fetching reports:', error);
    return dummyReports;
  }
};

export const getReportById = async (id) => {
  if (IS_DEMO) {
    return dummyReports.find(r => r.id === id) || null;
  }

  try {
    const docRef = doc(db, 'reports', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error fetching report:', error);
    return null;
  }
};

export const updateReportStatus = async (id, status, officerComment = '') => {
  if (IS_DEMO) {
    return { success: true };
  }

  try {
    const docRef = doc(db, 'reports', id);
    await updateDoc(docRef, {
      status,
      officerComment,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating report:', error);
    throw error;
  }
};

export const subscribeToReports = (callback, filters = {}) => {
  if (IS_DEMO) {
    callback(dummyReports);
    return () => {};
  }

  const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const reports = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().createdAt?.toDate() || new Date(),
    }));
    callback(reports);
  });
};

export const upvoteReport = async (reportId, userId) => {
  if (IS_DEMO) return { success: true };

  try {
    const docRef = doc(db, 'reports', reportId);
    await updateDoc(docRef, { upvotes: increment(1) });
    return { success: true };
  } catch (error) {
    throw error;
  }
};
