/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { runAnatomicalAnalysis } from "./src/services/geminiService.ts";

// Load local environment variables if any
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload limits for high-resolution base64 portrait photos
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const { heightCm, weightKg, regionContext, customNotes, faceImageBase64, bodyImageBase64 } = req.body;

      if (!heightCm || !weightKg) {
        res.status(400).json({ error: "Faltando parâmetros obrigatórios de Altura (heightCm) e Peso (weightKg)." });
        return;
      }

      console.log(`[SocieFor] Iniciando análise fenotípica para h:${heightCm}cm, w:${weightKg}kg...`);
      const report = await runAnatomicalAnalysis({
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        regionContext,
        customNotes,
        faceImageBase64,
        bodyImageBase64,
      });

      res.json({ success: true, report });
    } catch (err: any) {
      console.error("[SocieFor] Erro durante a análise:", err);
      res.status(500).json({
        success: false,
        error: err.message || "Ocorreu um erro interno ao processar a análise biomecânica com o Gemini.",
      });
    }
  });

  // Vite middleware for Asset & SPA routing
  if (process.env.NODE_ENV !== "production") {
    console.log("[SocieFor] Rodando em modo de DESENVOLVIMENTO com middleware do Vite.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[SocieFor] Rodando em modo de PRODUÇÃO para servir arquivos estáticos.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SocieFor] Servidor ativo em http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Falha ao inicializar o servidor Express:", error);
});
