import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyD-hFhQbejz27RkkG1fd2rnCQHu0SUXd4o",
  authDomain: "kakanj-eko-monitor.firebaseapp.com",
  databaseURL:
    "https://kakanj-eko-monitor-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "kakanj-eko-monitor",
  storageBucket: "kakanj-eko-monitor.appspot.com",
  messagingSenderId: "Tvoj_Sender_Id", // Nađi ga u Project Settings ako zatreba
  appId: "Tvoj_App_Id", // Nađi ga u Project Settings
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
