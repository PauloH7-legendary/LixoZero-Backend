import { autenticarToken } from "../middlewares/auth.middleware.js";
import { Router } from "express";

import {
  cadastrarRotaColeta,
  listarTodasRotasColeta,
  buscarRotaColetaPorId,
  atualizarDadosRotaColeta,
  excluirDadosRotaColeta
} from "../controllers/rotasColeta.controller.js";

const router = Router();
router.use(autenticarToken);

router.post("/", cadastrarRotaColeta);
router.get("/", listarTodasRotasColeta);
router.get("/:id", buscarRotaColetaPorId);
router.put("/:id", atualizarDadosRotaColeta);
router.delete("/:id", excluirDadosRotaColeta);

export default router;