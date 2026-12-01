
import { Router } from "express";

import {
  listarTodasDenuncias,
  buscarDenuncia,
  cadastrarDenuncia,
  atualizarDadosDenuncia,
  excluirDadosDenuncia
} from "../controllers/denuncias.controller.js";

import {
  autenticarToken,
  autorizarAdmin
} from "../middlewares/auth.middleware.js";

const router = Router();

// Todas as operações exigem autenticação JWT.
router.use(autenticarToken);

// POST - Cidadão autenticado pode registrar uma denúncia.
router.post("/", cadastrarDenuncia);

// A partir daqui, somente administradores podem acessar.
router.use(autorizarAdmin);

// GET - Listar denúncias.
router.get("/", listarTodasDenuncias);

// GET - Buscar denúncia por ID.
router.get("/:id", buscarDenuncia);

// PUT - Atualizar denúncia.
router.put("/:id", atualizarDadosDenuncia);

// DELETE - Arquivar denúncia.
router.delete("/:id", excluirDadosDenuncia);

export default router;
