import { autenticarToken } from "../middlewares/auth.middleware.js";
import { Router } from "express";

import {
  cadastrarConteiner,
  listarTodosConteineres,
  buscarConteinerPorId,
  atualizarDadosConteiner,
  excluirDadosConteiner
} from "../controllers/conteineres.controller.js";

const router = Router();
router.use(autenticarToken);

router.post("/", cadastrarConteiner);
router.get("/", listarTodosConteineres);
router.get("/:id", buscarConteinerPorId);
router.put("/:id", atualizarDadosConteiner);
router.delete("/:id", excluirDadosConteiner);

export default router;