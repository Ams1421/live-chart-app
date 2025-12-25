// firebase.js

var firebaseConfig = {
  apiKey: "AIzaSyAE2WlehAAt4J6zFsX6Td6I9j0tVDWO2uw",
  authDomain: "chart-app-d826a.firebaseapp.com",
  projectId: "chart-app-d826a",
  storageBucket: "chart-app-d826a.firebasestorage.app",
  messagingSenderId: "223914474698",
  appId: "1:223914474698:web:ab1ea40185047fc3a40833",
  measurementId: "G-X1HZJNEC91"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Firestore reference
var db = firebase.firestore();
