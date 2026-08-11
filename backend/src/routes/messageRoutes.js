const express = require("express");
const Message = require("../models/Message");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: 1 }).limit(500);
    res.json(messages);
  } catch (error) {
    console.error("Fetch messages error:", error);
    res.status(500).json({ error: "Unable to fetch chat history." });
  }
});

router.post("/", async (req, res) => {
  try {
    const username = String(req.body.username || "").trim();
    const message = String(req.body.message || "").trim();

    if (!username || !message) {
      return res.status(400).json({ error: "Username and message are required." });
    }

    if (username.length > 30 || message.length > 1000) {
      return res.status(400).json({ error: "Username or message is too long." });
    }

    const savedMessage = await Message.create({ username, message });
    res.status(201).json(savedMessage);
  } catch (error) {
    console.error("Create message error:", error);
    res.status(500).json({ error: "Unable to save message." });
  }
});

module.exports = router;
