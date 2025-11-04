import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";

const app = express();
const PORT = 3000;
const ADMIN_EMAIL = "youremail@example.com"; // your admin email
const ADMIN_PASSWORD = "secret123"; // your password

app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// ensure folders
["uploads", "uploads/user", "uploads/replies"].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const userStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/user/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});

const replyStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/replies/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});

const uploadUser = multer({ storage: userStorage });
const uploadReply = multer({ storage: replyStorage });

let messages = [];

// --- USER VOICE MESSAGE ---
app.post("/upload", uploadUser.single("audio"), (req, res) => {
  const { name, email } = req.body;
  const msg = {
    id: Date.now(),
    name,
    email,
    file: req.file.filename,
    replyFile: null,
    date: new Date()
  };
  messages.push(msg);
  res.json({ success: true, message: "Voice received", msg });
});

// --- ADMIN LOGIN ---
app.post("/admin-login", (req, res) => {
  const { email, password } = req.body;
  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    res.json({ success: true });
  } else {
    res.status(403).json({ success: false });
  }
});

// --- ADMIN GET ALL MESSAGES ---
app.get("/messages", (req, res) => {
  res.json(messages);
});

// --- ADMIN UPLOAD REPLY ---
app.post("/reply/:id", uploadReply.single("reply"), (req, res) => {
  const id = parseInt(req.params.id);
  const msg = messages.find(m => m.id === id);
  if (msg) {
    msg.replyFile = req.file.filename;
    res.json({ success: true, message: "Reply uploaded" });
  } else {
    res.status(404).json({ success: false, message: "Message not found" });
  }
});

// --- USER CHECK REPLY ---
app.get("/check-reply", (req, res) => {
  const { email } = req.query;
  const userMsg = messages.filter(m => m.email === email && m.replyFile);
  res.json(userMsg);
});

app.listen(PORT, () =>
  console.log(`🦋 Server running at http://localhost:${PORT}`)
);
