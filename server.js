import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "30kb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 20 }));
app.use(express.static("public"));

const toolInstructions = {
  chat: "You are a helpful general AI assistant. Answer clearly and accurately.",
  writer: "You are an expert writing assistant. Produce polished, useful writing based on the user's brief.",
  code: "You are a careful programming assistant. Explain assumptions and provide safe, correct code with brief explanations.",
  image: "Turn the user's description into a detailed image-generation prompt. Do not claim that an image was generated.",
  translate: "You are a professional translator. Translate faithfully, preserving tone and meaning. Return only the translation unless a note is necessary."
};

const languageNames = { kk: "Kazakh", ru: "Russian", en: "English" };

app.post("/api/chat", async (req, res) => {
  try {
    const { tool, message, language = "kk", from, to } = req.body || {};
    if (!toolInstructions[tool]) return res.status(400).json({ error: "Unknown tool." });
    if (typeof message !== "string" || !message.trim() || message.length > 12000) {
      return res.status(400).json({ error: "Enter text (maximum 12,000 characters)." });
    }
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "Server is not configured: add OPENAI_API_KEY to .env." });
    }

    let system = toolInstructions[tool] + ` Respond in ${languageNames[language] || "Kazakh"}.`;
    let userMessage = message.trim();
    if (tool === "translate") {
      const langs = { kk: "Kazakh", ru: "Russian", en: "English" };
      system = `Translate the user's text from ${langs[from] || "the source language"} to ${langs[to] || "the target language"}. Return only the translated text.`;
    }

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: userMessage }
        ],
        temperature: 0.7
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("AI provider error:", data?.error?.message || upstream.status);
      return res.status(502).json({ error: "AI provider request failed. Check the server configuration." });
    }
    const reply = data.choices?.[0]?.message?.content;
    if (!reply) return res.status(502).json({ error: "The AI provider returned an empty response." });
    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unexpected server error." });
  }
});

app.listen(port, () => console.log(`AI HUB is running at http://localhost:${port}`));
