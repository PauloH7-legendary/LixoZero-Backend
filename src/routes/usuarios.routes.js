
import { Router } from "express";

import {
  listarTodosUsuarios,
  buscarUsuario,
  cadastrarUsuario,
  atualizarDadosUsuario,
  excluirDadosUsuario
} from "../controllers/usuarios.controller.js";

import {
  autenticarToken,
  autorizarAdmin
} from "../middlewares/auth.middleware.js";

const router = Router();

// Todas as operações exigem autenticação JWT.
router.use(autenticarToken, autorizarAdmin);

// POST - Cadastrar usuário
router.post("/", cadastrarUsuario);

// GET - Listar todos os usuários
router.get("/", listarTodosUsuarios);

// GET - Buscar usuário por ID
router.get("/:id", buscarUsuario);

// PUT - Atualizar usuário
router.put("/:id", atualizarDadosUsuario);

// DELETE - Excluir usuário
router.delete("/:id", excluirDadosUsuario);

export default router;
