
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  projectId: 'property-vista-ggp90',
  appId: '1:567583721727:web:7fec8161385103c54d64ca',
  storageBucket: 'property-vista-ggp90.firebasestorage.app',
  apiKey: 'AIzaSyAk1uK5H1Mh6Pfd0iIkuiV5IjPNg8HJ9bY',
  authDomain: 'property-vista-ggp90.firebaseapp.com',
  messagingSenderId: '567583721727',
  databaseURL: 'https://property-vista-ggp90-default-rtdb.firebaseio.com/',
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getDatabase(app);

export { app, auth, db };
