import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAuaXAlCCRrBVcw9iF5VLLO09-Bo7Zld_Y",
  authDomain: "crud-reactnative-8bc83.firebaseapp.com",
  projectId: "crud-reactnative-8bc83",
  storageBucket: "crud-reactnative-8bc83.firebasestorage.app",
  messagingSenderId: "952924963836",
  appId: "1:952924963836:web:cda3e4b66d329e32a82879"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
