
import { Router } from "express";

import {
  registrar,
  login
} from "../controllers/auth.controller.js";

import {
  solicitarRecuperacao,
  redefinirSenhaUsuario
} from "../controllers/recuperacaoSenha.controller.js";

import {
  autenticarToken
} from "../middlewares/auth.middleware.js";

const router = Router();

// Cadastro de usuário.
router.post("/cadastro", registrar);

// Login e geração do token JWT.
router.post("/login", login);

// Solicitação de recuperação de senha.
router.post("/recuperar-senha", solicitarRecuperacao);

// Redefinição de senha.
router.post("/redefinir-senha", redefinirSenhaUsuario);

// Rota protegida para verificar a autenticação.
router.get("/verificar", autenticarToken, (req, res) => {
  return res.status(200).json({
    message: "Token válido! Usuário autenticado com sucesso.",
    usuario: req.usuario
  });
});

export default router;
