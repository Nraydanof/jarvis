import OpenAI from "openai";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import sqlite3 from "sqlite3";
import open from "open";
import { exec } from "child_process";


dotenv.config();

const app = express();
app.use(cors(), express.json());

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });


// ==========================
// 🧠 BANCO
// ==========================
const db = new sqlite3.Database("./memoria.db");

db.run(`
CREATE TABLE IF NOT EXISTS memoria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario TEXT,
  tipo TEXT,
  conteudo TEXT
)
`);

// ==========================
// 🧠 MEMÓRIA
// ==========================
function salvarMemoria(usuario, tipo, conteudo) {
  db.run(
    `INSERT INTO memoria (usuario, tipo, conteudo) VALUES (?, ?, ?)`,
    [usuario, tipo, conteudo]
  );
}

function carregarMemoria(usuario) {
  return new Promise((resolve) => {
    db.all(
      "SELECT tipo, conteudo FROM memoria WHERE usuario = ? ORDER BY id DESC LIMIT 20",
      [usuario],
      (err, rows) => {
        if (!rows) return resolve("");
        resolve(rows.map(r => `[${r.tipo}] ${r.conteudo}`).join("\n"));
      }
    );
  });
}

// ==========================
// 🌤️ CLIMA (API REAL)
// ==========================
async function getClima(cidade) {
  const apiKey = process.env.OPENWEATHER_KEY;

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${apiKey}&units=metric&lang=pt_br`;

  const res = await fetch(url);
  const data = await res.json();

  if (data.main) {
    return `Em ${cidade}: ${data.main.temp}°C, ${data.weather[0].description}, senhor.`;
  }

  return "Não consegui obter o clima, senhor.";
}

// ==========================
// 🧠 INTELIGÊNCIA
// ==========================
async function interpretar(mensagem, memoria) {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `
Responda em JSON:

{
 "tipo": "acao | resposta | memoria | clima",
 "acao": "abrir | digitar | mouse | nenhum",
 "conteudo": ""
}

Se for clima → tipo = clima
`
      },
      {
        role: "user",
        content: mensagem
      }
    ]
  });

  return JSON.parse(response.choices[0].message.content);
}

// ==========================
// 🛠️ AÇÕES
// ==========================
async function executar(acao, conteudo) {
  if (acao === "abrir") {
    await open(`https://${conteudo}`);
    return "Abrindo, senhor.";
  }

if (acao === "digitar") {
  return "Função disponível apenas localmente, senhor.";
}

if (acao === "mouse") {
  return "Controle de mouse indisponível em ambiente remoto, senhor.";
}

  return "Ação não reconhecida.";
}
// ==========================
// 🚀 ADICIONAR ROTA GET
// ==========================

import path from "path";

app.get("/", (req, res) => {
  res.sendFile(path.resolve("index.html"));
});

// ==========================
// 🚀 ROTA
// ==========================
app.post("/", async (req, res) => {
  try {
    const { mensagem, usuario = "default" } = req.body;

    // HARD PERSONALIDADE
    if (mensagem.toLowerCase().includes("fala")) {
      return res.json({ resposta: "À disposição, senhor." });
    }

    const memoria = await carregarMemoria(usuario);
    const interpretacao = await interpretar(mensagem, memoria);

    // 🌤️ CLIMA
    if (interpretacao.tipo === "clima") {
      const resposta = await getClima("São Paulo");
      return res.json({ resposta });
    }

    // 🧠 MEMÓRIA
    if (interpretacao.tipo === "memoria") {
      salvarMemoria(usuario, "usuario", interpretacao.conteudo);
      return res.json({ resposta: "Registrado, senhor." });
    }

    // ⚙️ AÇÃO
    if (interpretacao.tipo === "acao") {
      const resposta = await executar(
        interpretacao.acao,
        interpretacao.conteudo
      );
      return res.json({ resposta });
    }

    // 💬 RESPOSTA
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Você é JARVIS, elegante e direto." },
        { role: "system", content: memoria },
        { role: "user", content: mensagem }
      ]
    });

    res.json({ resposta: response.choices[0].message.content });

  } catch (err) {
    console.error(err);
    res.json({ resposta: "Erro no sistema, senhor." });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 JARVIS rodando na porta ${PORT}`);
});