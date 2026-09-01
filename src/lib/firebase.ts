import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore
const databaseId = (firebaseConfig as any).firestoreDatabaseId;
export const db = initializeFirestore(
  app,
  {
    ignoreUndefinedProperties: true,
  },
  databaseId && databaseId !== '(default)' ? databaseId : undefined
);

export { app };
