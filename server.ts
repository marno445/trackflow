import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  deleteDoc, 
  onSnapshot, 
  query, 
  serverTimestamp, 
  updateDoc, 
  addDoc,
  where,
  orderBy,
  limit,
  increment
} from "firebase/firestore";

// Firebase Configuration from your original code
const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY || "AIzaSyAkrVw29aKYeQ-bVyO0vRc6nLyHQs9b-pw",
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || "trackflow-55c18.firebaseapp.com",
    projectId: process.env.FIREBASE_PROJECT_ID || "trackflow-55c18",
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "trackflow-55c18.firebasestorage.app",
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "363965292605",
    appId: process.env.FIREBASE_APP_ID || "1:363965292605:web:f597f6b34a39710caf0a54"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // --- API ROUTES ---

  // Auth: Login
  app.post("/api/login", async (req, res) => {
    const { username, password } = req.body;
    try {
      const userDoc = await getDoc(doc(db, "users", username.toLowerCase()));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.pass === password) {
          if (userData.isBanned) {
            return res.status(403).json({ error: "Akses Ditolak: Akun diblokir." });
          }
          // In a real app, we'd use JWT here. For this conversion, we'll return user data.
          const { pass, ...safeUser } = userData;
          return res.json({ username: userDoc.id, ...safeUser });
        }
        return res.status(401).json({ error: "Password salah!" });
      }
      return res.status(404).json({ error: "Username tidak terdaftar!" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Links: Get all for user
  app.get("/api/links", async (req, res) => {
    const { username } = req.query;
    try {
      const q = query(collection(db, "links"), where("ownerId", "==", username));
      const querySnapshot = await getDocs(q);
      const links = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(links);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Links: Create
  app.post("/api/links", async (req, res) => {
    const { ownerId, targetUrl, modLoc, modPhotoFront, modPhotoBack, modVideoFront, modVideoBack, modAudio, modClipboard } = req.body;
    const shortCode = Math.random().toString(36).substring(2, 8);
    const shortUrl = `${process.env.APP_URL || `http://localhost:${PORT}`}/t/${shortCode}`;

    try {
      const docRef = await addDoc(collection(db, "links"), {
        ownerId,
        targetUrl,
        shortCode,
        shortUrl,
        createdAt: serverTimestamp(),
        clicks: 0,
        modLoc, modPhotoFront, modPhotoBack, modVideoFront, modVideoBack, modAudio, modClipboard
      });
      res.json({ id: docRef.id, shortUrl, shortCode });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Links: Delete
  app.delete("/api/links/:id", async (req, res) => {
    try {
      await deleteDoc(doc(db, "links", req.params.id));
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Logs: Get all for user
  app.get("/api/logs", async (req, res) => {
    const { username } = req.query;
    try {
      const q = query(collection(db, "tracking_logs"), where("ownerId", "==", username));
      const querySnapshot = await getDocs(q);
      const logs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(logs);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Logs: Delete
  app.delete("/api/logs/:id", async (req, res) => {
    try {
      await deleteDoc(doc(db, "tracking_logs", req.params.id));
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Chat: Get & Send
  app.get("/api/chats", async (req, res) => {
    try {
      const q = query(collection(db, "global_chats"), orderBy("timestamp", "asc"), limit(100));
      const querySnapshot = await getDocs(q);
      const chats = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(chats);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/chats", async (req, res) => {
    try {
      await addDoc(collection(db, "global_chats"), {
        ...req.body,
        timestamp: serverTimestamp()
      });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Notifications
  app.get("/api/notifications", async (req, res) => {
    try {
      const q = query(collection(db, "global_notifications"), orderBy("timestamp", "desc"));
      const querySnapshot = await getDocs(q);
      const notifs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(notifs);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Admin: Users
  app.get("/api/admin/users", async (req, res) => {
    try {
      const querySnapshot = await getDocs(collection(db, "users"));
      const users = querySnapshot.docs.map(doc => ({ username: doc.id, ...doc.data() }));
      res.json(users);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/admin/users", async (req, res) => {
    const { username, ...data } = req.body;
    try {
      await setDoc(doc(db, "users", username.toLowerCase()), data);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch("/api/admin/users/:username", async (req, res) => {
    try {
      await updateDoc(doc(db, "users", req.params.username), req.body);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/admin/users/:username", async (req, res) => {
    try {
      await deleteDoc(doc(db, "users", req.params.username));
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Profile Update
  app.patch("/api/profile/:username", async (req, res) => {
    try {
      await updateDoc(doc(db, "users", req.params.username), req.body);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- TRACKING LOGIC ---
  
  // The "Capture" endpoint
  app.post("/api/track/capture", async (req, res) => {
    const { code, data } = req.body;
    try {
      // Find the link to get the ownerId
      const q = query(collection(db, "links"), where("shortCode", "==", code));
      const snap = await getDocs(q);
      if (snap.empty) return res.status(404).json({ error: "Link not found" });
      
      const linkDoc = snap.docs[0];
      const linkData = linkDoc.data();

      // Increment clicks
      await updateDoc(doc(db, "links", linkDoc.id), {
        clicks: increment(1)
      });

      // Save log
      await addDoc(collection(db, "tracking_logs"), {
        ...data,
        ownerId: linkData.ownerId,
        linkCode: code,
        timestamp: serverTimestamp()
      });

      res.json({ success: true, targetUrl: linkData.targetUrl });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Tracking Redirect Page
  app.get("/t/:code", async (req, res) => {
    const { code } = req.params;
    // Serve a minimal HTML that captures data and then redirects
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Redirecting...</title>
        <script>
          async function capture() {
            const data = {
              ipAddress: "Captured on Server", // In a real app, use req.ip
              timestamp: new Date(),
              hardware: {
                userAgent: navigator.userAgent,
                os: navigator.platform,
                batteryLevel: "Unknown"
              }
            };

            try {
              // Try to get battery
              if (navigator.getBattery) {
                const battery = await navigator.getBattery();
                data.hardware.batteryLevel = (battery.level * 100) + "%";
              }
              
              // Try to get location if requested (this is handled by the client-side script we'll inject)
              // For now, just send basic data
              const response = await fetch('/api/track/capture', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: '${code}', data })
              });
              const result = await response.json();
              window.location.href = result.targetUrl || 'https://google.com';
            } catch (e) {
              window.location.href = 'https://google.com';
            }
          }
          capture();
        </script>
      </head>
      <body>
        <p>Redirecting you to the destination...</p>
      </body>
      </html>
    `);
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
