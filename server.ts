import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();



const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "meshaid-emergency-response-secure-token-123456";

// Ensure database file exists
const DB_FILE = process.env.DATABASE_FILE || path.join(process.cwd(), "db.json");

interface LocalDatabase {
  users: any[];
  sosReports: any[];
  medicalProfiles: Record<string, any>;
  resources: any[];
  alerts: any[];
  missingPersons: any[];
  notes: Record<string, any[]>;
}

const DEFAULT_DB: LocalDatabase = {
  users: [],
  sosReports: [],
  medicalProfiles: {},
  resources: [],
  alerts: [
    {
      id: "alert_1",
      title: "Severe Waterlogging on Outer Ring Road",
      category: "Flood Warning",
      severity: "HIGH",
      description: "Outer Ring Road (ORR) near Silk Board and HSR Layout has severe waterlogging. Traffic is diverted. Avoid this route.",
      area: "ORR Silk Board, Bengaluru",
      time: new Date().toISOString(),
      source: "Bengaluru Traffic Police"
    }
  ],
  missingPersons: [
    {
      id: "miss_1",
      name: "Aarav Sharma",
      age: 24,
      lastSeen: "Majestic Metro Station Gate A, Bengaluru",
      description: "Wearing a red jacket, blue jeans, black shoes. Height 5'9\", slim build, last seen boarding metro towards Indiranagar.",
      contactNumber: "+91 98765 43210",
      photo: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200' width='200' height='200'%3E%3Crect width='200' height='200' fill='%231e293b'/%3E%3Ccircle cx='100' cy='80' r='40' fill='%23ef4444'/%3E%3Cpath d='M40 160c0-30 25-50 60-50s60 20 60 50v10H40v-10z' fill='%23ef4444'/%3E%3C/svg%3E",
      status: "MISSING",
      time: new Date().toISOString()
    }
  ],
  notes: {}
};

// Database helper functions
function readDb(): LocalDatabase {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf8");
      return DEFAULT_DB;
    }
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to read database, returning default:", error);
    return DEFAULT_DB;
  }
}

function writeDb(data: LocalDatabase) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Failed to write to database:", error);
  }
}

// Lazy Gemini client builder
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Enable CORS for external frontend hosting
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      res.sendStatus(200);
      return;
    }
    next();
  });

  // Helper middleware to verify token
  const verifyToken = (req: express.Request, res: express.Response, next: express.NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "Access denied. No token provided." });
      return;
    }
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      (req as any).user = decoded;
      next();
    } catch (err) {
      res.status(400).json({ error: "Invalid token." });
    }
  };

  // --- API ROUTES ---

  // 1. User Authentication
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password, phone } = req.body;
      if (!name || !email || !password) {
        res.status(400).json({ error: "Please provide all required fields." });
        return;
      }

      const db = readDb();
      const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        res.status(400).json({ error: "A user with this email already exists." });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = {
        id: "usr_" + Math.random().toString(36).substr(2, 9),
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        phone: phone || "",
        createdAt: new Date().toISOString()
      };

      db.users.push(newUser);
      writeDb(db);

      const token = jwt.sign({ id: newUser.id, name: newUser.name, email: newUser.email }, JWT_SECRET, { expiresIn: "30d" });
      res.status(201).json({
        token,
        user: { id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: "Please provide email and password." });
        return;
      }

      const db = readDb();
      const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        res.status(400).json({ error: "Invalid email or password." });
        return;
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        res.status(400).json({ error: "Invalid email or password." });
        return;
      }

      const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "30d" });
      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, phone: user.phone }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Login failed" });
    }
  });

  // Get active profile details (with token)
  app.get("/api/auth/me", verifyToken, (req, res) => {
    const userPayload = (req as any).user;
    const db = readDb();
    const user = db.users.find((u) => u.id === userPayload.id);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      createdAt: user.createdAt
    });
  });

  // 2. SOS Module
  app.get("/api/sos", (req, res) => {
    const db = readDb();
    res.json(db.sosReports);
  });

  app.post("/api/sos", async (req, res) => {
    try {
      const { userId, name, phone, type, gps, time, battery, description, photo, voice } = req.body;

      const db = readDb();
      const reportId = "sos_" + Math.random().toString(36).substr(2, 9);

      // Default Severity Assessment
      let severity = 5;
      let priority = "MEDIUM";
      let summary = "Standard Emergency Incident reported.";

      // Check if text descriptions have urgent keywords
      const txt = (description || "").toLowerCase();
      if (txt.includes("cpr") || txt.includes("heart") || txt.includes("unconscious") || txt.includes("breathing") || txt.includes("bleeding") || txt.includes("trapped")) {
        severity = 9;
        priority = "CRITICAL";
      } else if (txt.includes("fire") || txt.includes("broken") || txt.includes("severe") || txt.includes("fracture")) {
        severity = 8;
        priority = "HIGH";
      }

      // Try calling Gemini to analyze details
      const ai = getGeminiClient();
      if (ai && description) {
        try {
          const aiResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Analyze this emergency SOS dispatch message: "${description}". Emergency category specified: "${type}".
            Provide response in JSON format matching this schema:
            {
              "severity": 1-10 integer score (10 is most severe life threat),
              "priority": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
              "summary": "Brief 1 sentence triage evaluation summary",
              "recommendedActions": ["immediate instruction 1", "instruction 2"]
            }`,
            config: {
              responseMimeType: "application/json"
            }
          });

          if (aiResponse.text) {
            const parsed = JSON.parse(aiResponse.text.trim());
            severity = parsed.severity || severity;
            priority = parsed.priority || priority;
            summary = parsed.summary || summary;
          }
        } catch (aiErr) {
          console.error("Gemini emergency assessment failed, falling back to heuristic:", aiErr);
        }
      }

      const newReport = {
        id: reportId,
        userId: userId || "anonymous",
        name: name || "Anonymous User",
        phone: phone || "Unknown Phone",
        type: type || "General Alert",
        gps: gps || { lat: 12.9716, lng: 77.5946 },
        time: time || new Date().toISOString(),
        battery: battery || 100,
        description: description || "",
        photo: photo || "",
        voice: voice || "",
        severity,
        priority,
        summary,
        status: "PENDING"
      };

      db.sosReports.unshift(newReport);
      writeDb(db);
      res.status(201).json(newReport);
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to submit SOS report" });
    }
  });

  // SOS Sync Endpoint (accepts bulk offline array from client IndexedDB)
  app.post("/api/sos/sync", async (req, res) => {
    try {
      const { reports } = req.body;
      if (!Array.isArray(reports) || reports.length === 0) {
        res.status(400).json({ error: "No reports to synchronize" });
        return;
      }

      const db = readDb();
      const syncedReports: any[] = [];
      const ai = getGeminiClient();

      for (const rep of reports) {
        // Skip duplicates based on local temporary id or time match
        const isDuplicate = db.sosReports.some(
          (existing) => existing.time === rep.time && existing.description === rep.description
        );
        if (isDuplicate) continue;

        let severity = rep.severity || 5;
        let priority = rep.priority || "MEDIUM";
        let summary = rep.summary || "Offline Sync report.";

        const txt = (rep.description || "").toLowerCase();
        if (txt.includes("cpr") || txt.includes("heart") || txt.includes("unconscious") || txt.includes("breathing") || txt.includes("bleeding") || txt.includes("trapped")) {
          severity = 9;
          priority = "CRITICAL";
        }

        // Call AI for sync analysis
        if (ai && rep.description) {
          try {
            const aiResponse = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: `Analyze this sync emergency SOS: "${rep.description}". emergency category: "${rep.type}".
              Output JSON: { "severity": 1-10, "priority": "CRITICAL"|"HIGH"|"MEDIUM"|"LOW", "summary": "1 sentence" }`,
              config: { responseMimeType: "application/json" }
            });
            if (aiResponse.text) {
              const parsed = JSON.parse(aiResponse.text.trim());
              severity = parsed.severity || severity;
              priority = parsed.priority || priority;
              summary = parsed.summary || summary;
            }
          } catch (e) {
            // ignore
          }
        }

        const synced = {
          ...rep,
          id: rep.id || "sos_" + Math.random().toString(36).substr(2, 9),
          severity,
          priority,
          summary,
          status: "PENDING"
        };

        db.sosReports.unshift(synced);
        syncedReports.push(synced);
      }

      writeDb(db);
      res.json({ success: true, count: syncedReports.length, reports: syncedReports });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Sync failed" });
    }
  });

  // 3. Medical Profiles (stored by user key)
  app.get("/api/medical/:userId", (req, res) => {
    const db = readDb();
    const profile = db.medicalProfiles[req.params.userId] || null;
    res.json(profile);
  });

  app.post("/api/medical/:userId", (req, res) => {
    const db = readDb();
    db.medicalProfiles[req.params.userId] = req.body;
    writeDb(db);
    res.json({ success: true, profile: req.body });
  });

  // 4. Shared Resources
  app.get("/api/resources", (req, res) => {
    const db = readDb();
    res.json(db.resources);
  });

  app.post("/api/resources", (req, res) => {
    const { userId, type, name, description, gps, quantity, contact } = req.body;
    if (!type || !name || !gps) {
      res.status(400).json({ error: "Please provide type, name, and gps location." });
      return;
    }

    const db = readDb();
    const newResource = {
      id: "res_" + Math.random().toString(36).substr(2, 9),
      userId: userId || "anonymous",
      type,
      name,
      description: description || "",
      gps,
      quantity: quantity || "N/A",
      contact: contact || "",
      time: new Date().toISOString()
    };

    db.resources.unshift(newResource);
    writeDb(db);
    res.status(201).json(newResource);
  });

  // 5. Emergency bulletins / warnings
  app.get("/api/alerts", (req, res) => {
    const db = readDb();
    res.json(db.alerts);
  });

  app.post("/api/alerts", (req, res) => {
    const { title, category, severity, description, area, source } = req.body;
    if (!title || !category || !severity || !description) {
      res.status(400).json({ error: "Missing required fields for bulletin alert." });
      return;
    }

    const db = readDb();
    const newAlert = {
      id: "alert_" + Math.random().toString(36).substr(2, 9),
      title,
      category,
      severity,
      description,
      area: area || "Citywide",
      time: new Date().toISOString(),
      source: source || "Emergency Operations Center"
    };

    db.alerts.unshift(newAlert);
    writeDb(db);
    res.status(201).json(newAlert);
  });

  // 6. Missing Persons
  app.get("/api/missing", (req, res) => {
    const db = readDb();
    res.json(db.missingPersons);
  });

  app.post("/api/missing", (req, res) => {
    const { name, age, lastSeen, description, contactNumber, photo } = req.body;
    if (!name || !lastSeen || !contactNumber) {
      res.status(400).json({ error: "Missing required fields for missing person listing." });
      return;
    }

    const db = readDb();
    const newListing = {
      id: "miss_" + Math.random().toString(36).substr(2, 9),
      name,
      age: parseInt(age) || 0,
      lastSeen,
      description: description || "",
      contactNumber,
      photo: photo || "",
      status: "MISSING",
      time: new Date().toISOString()
    };

    db.missingPersons.unshift(newListing);
    writeDb(db);
    res.status(201).json(newListing);
  });

  app.put("/api/missing/:id/found", (req, res) => {
    const { id } = req.params;
    const db = readDb();
    const person = db.missingPersons.find((m) => m.id === id);
    if (!person) {
      res.status(404).json({ error: "Missing person listing not found" });
      return;
    }
    person.status = "FOUND";
    writeDb(db);
    res.json({ success: true, person });
  });

  // 7. Offline Notes
  app.get("/api/notes/:userId", (req, res) => {
    const db = readDb();
    const notesList = db.notes[req.params.userId] || [];
    res.json(notesList);
  });

  app.post("/api/notes/:userId", (req, res) => {
    const db = readDb();
    db.notes[req.params.userId] = req.body.notes || [];
    writeDb(db);
    res.json({ success: true, notes: db.notes[req.params.userId] });
  });

  // 8. AI Translation service
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, targetLanguage } = req.body;
      if (!text || !targetLanguage) {
        res.status(400).json({ error: "Missing text or targetLanguage." });
        return;
      }

      // Check if key exists, otherwise simple fallback Mock translation
      const ai = getGeminiClient();
      if (!ai) {
        // Fallback translation
        const fallbacks: Record<string, string> = {
          "Spanish": `[Español]: ${text} (Translated offline fallback)`,
          "French": `[Français]: ${text} (Translated offline fallback)`,
          "Hindi": `[हिन्दी]: ${text} (Translated offline fallback)`,
          "Tagalog": `[Tagalog]: ${text} (Translated offline fallback)`,
          "Chinese": `[中文]: ${text} (Translated offline fallback)`,
          "Vietnamese": `[Tiếng Việt]: ${text} (Translated offline fallback)`
        };
        res.json({ translation: fallbacks[targetLanguage] || text });
        return;
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Translate the following text into exactly target language: "${targetLanguage}".
        Text: "${text}"
        Return ONLY the raw translated string response, nothing else. Do not add annotations, prefixes, or notes.`,
      });

      res.json({ translation: response.text?.trim() || text });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Translation failed" });
    }
  });

  app.post("/api/ai/translate", async (req, res) => {
    try {
      const { text, targetLanguage } = req.body;
      if (!text || !targetLanguage) {
        res.status(400).json({ error: "Missing text or targetLanguage." });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.json({ translatedText: `${text} (Offline Fallback)` });
        return;
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Translate the following text into exactly target language: "${targetLanguage}".
        Text: "${text}"
        Return ONLY the raw translated string response, nothing else.`,
      });

      res.json({ translatedText: response.text?.trim() || text });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Translation failed" });
    }
  });


  // --- VITE AND STATIC SERVING MIDDLEWARE ---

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
    console.log(`MeshAid Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
