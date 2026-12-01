
import "dotenv/config";

import express from "express";
import { prisma } from "./config/prisma.js";

import authRoutes from "./routes/auth.routes.js";
import denunciasRoutes from "./routes/denuncias.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import conteineresRoutes from "./routes/conteineres.routes.js";
import rotasColetaRoutes from "./routes/rotasColeta.routes.js";

const app = express();

app.use(express.json());

// Rotas de autenticação.
app.use("/auth", authRoutes);

// Rotas dos CRUDs.
app.use("/conteineres", conteineresRoutes);
app.use("/rotas-coleta", rotasColetaRoutes);
app.use("/usuarios", usuariosRoutes);
app.use("/denuncias", denunciasRoutes);

// Verifica se a API está funcionando.
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "API LixoZero funcionando!"
  });
});

// Verifica a conexão com o banco SQLite.
app.get("/health/db", async (req, res) => {
  try {
    const totalConteineres = await prisma.conteineres.count();

    res.status(200).json({
      status: "ok",
      message: "Conexão com o banco SQLite realizada com sucesso!",
      totalConteineres
    });
  } catch (error) {
    console.error("Erro ao consultar banco SQLite:", error);

    res.status(500).json({
      status: "error",
      message: "Não foi possível conectar ao banco de dados."
    });
  }
});

// Resposta para rotas inexistentes.
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Rota não encontrada."
  });
});

export default app;
