
import {
  listarDenuncias,
  buscarDenunciaPorId,
  criarDenuncia,
  atualizarDenuncia,
  arquivarDenuncia
} from "../services/denuncias.service.js";

function validarId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

function validarObjeto(dados) {
  return (
    dados !== null &&
    typeof dados === "object" &&
    !Array.isArray(dados)
  );
}

// GET - Listar denúncias
export async function listarTodasDenuncias(req, res) {
  try {
    const denuncias = await listarDenuncias();

    return res.status(200).json({
      total: denuncias.length,
      denuncias
    });
  } catch (error) {
    console.error("Erro ao listar denúncias:", error);

    return res.status(500).json({
      mensagem: "Erro ao buscar denúncias."
    });
  }
}

// GET - Buscar denúncia por ID
export async function buscarDenuncia(req, res) {
  try {
    const id = Number(req.params.id);

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const denuncia = await buscarDenunciaPorId(id);

    if (!denuncia) {
      return res.status(404).json({
        mensagem: "Denúncia não encontrada."
      });
    }

    return res.status(200).json(denuncia);
  } catch (error) {
    console.error("Erro ao buscar denúncia:", error);

    return res.status(500).json({
      mensagem: "Erro ao buscar denúncia."
    });
  }
}

// POST - Cadastrar denúncia
export async function cadastrarDenuncia(req, res) {
  try {
    const dados = req.body;

    if (
      !validarObjeto(dados) ||
      !Object.keys(dados).every(campo =>
        ["localizacao", "foto", "descricao"].includes(campo)
      )
    ) {
      return res.status(400).json({
        mensagem: "Dados inválidos ou campos não permitidos."
      });
    }

    const { localizacao, foto, descricao } = dados;

    if (
      typeof localizacao !== "string" ||
      !localizacao.trim() ||
      typeof descricao !== "string" ||
      !descricao.trim()
    ) {
      return res.status(400).json({
        mensagem: "Localização e descrição são obrigatórias."
      });
    }

    if (
      foto !== undefined &&
      foto !== null &&
      typeof foto !== "string"
    ) {
      return res.status(400).json({
        mensagem: "A foto deve ser um texto ou nula."
      });
    }

    const denuncia = await criarDenuncia({
      usuarioId: req.usuario.id,
      localizacao: localizacao.trim(),
      foto: foto ? foto.trim() || null : null,
      descricao: descricao.trim()
    });

    return res.status(201).json({
      mensagem: "Denúncia cadastrada com sucesso!",
      denuncia
    });
  } catch (error) {
    console.error("Erro ao cadastrar denúncia:", error);

    return res.status(500).json({
      mensagem: "Erro ao cadastrar denúncia."
    });
  }
}

// PUT - Atualizar denúncia
export async function atualizarDadosDenuncia(req, res) {
  try {
    const id = Number(req.params.id);
    const dados = req.body;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const camposPermitidos = [
      "localizacao",
      "foto",
      "descricao",
      "status",
      "dataColeta"
    ];

    if (
      !validarObjeto(dados) ||
      !Object.keys(dados).every(campo =>
        camposPermitidos.includes(campo)
      )
    ) {
      return res.status(400).json({
        mensagem: "Dados inválidos ou campos não permitidos."
      });
    }

    const {
      localizacao,
      foto,
      descricao,
      status,
      dataColeta
    } = dados;

    if (Object.keys(dados).length === 0) {
      return res.status(400).json({
        mensagem: "Informe pelo menos um campo para atualizar."
      });
    }

    if (
      localizacao !== undefined &&
      (typeof localizacao !== "string" || !localizacao.trim())
    ) {
      return res.status(400).json({
        mensagem: "A localização não pode estar vazia."
      });
    }

    if (
      descricao !== undefined &&
      (typeof descricao !== "string" || !descricao.trim())
    ) {
      return res.status(400).json({
        mensagem: "A descrição não pode estar vazia."
      });
    }

    if (
      foto !== undefined &&
      foto !== null &&
      typeof foto !== "string"
    ) {
      return res.status(400).json({
        mensagem: "A foto deve ser um texto ou nula."
      });
    }

    if (
      status !== undefined &&
      (typeof status !== "string" || !status.trim())
    ) {
      return res.status(400).json({
        mensagem: "Informe um status válido."
      });
    }

    if (
      dataColeta !== undefined &&
      dataColeta !== null &&
      (
        typeof dataColeta !== "string" ||
        Number.isNaN(Date.parse(dataColeta))
      )
    ) {
      return res.status(400).json({
        mensagem: "Informe uma data de coleta válida."
      });
    }

    const denunciaExistente = await buscarDenunciaPorId(id);

    if (!denunciaExistente) {
      return res.status(404).json({
        mensagem: "Denúncia não encontrada."
      });
    }

    const dadosAtualizados = {};

    if (localizacao !== undefined) {
      dadosAtualizados.localizacao = localizacao.trim();
    }

    if (descricao !== undefined) {
      dadosAtualizados.descricao = descricao.trim();
    }

    if (foto !== undefined) {
      dadosAtualizados.foto = foto ? foto.trim() || null : null;
    }

    if (status !== undefined) {
      dadosAtualizados.status = status.trim();
    }

    if (dataColeta !== undefined) {
      dadosAtualizados.dataColeta =
        dataColeta === null ? null : new Date(dataColeta);
    }

    const denuncia = await atualizarDenuncia(
      id,
      dadosAtualizados
    );

    return res.status(200).json({
      mensagem: "Denúncia atualizada com sucesso!",
      denuncia
    });
  } catch (error) {
    console.error("Erro ao atualizar denúncia:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        mensagem: "Denúncia não encontrada."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao atualizar denúncia."
    });
  }
}

// DELETE - Arquivar denúncia
export async function excluirDadosDenuncia(req, res) {
  try {
    const id = Number(req.params.id);

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const denunciaExistente = await buscarDenunciaPorId(id);

    if (!denunciaExistente) {
      return res.status(404).json({
        mensagem: "Denúncia não encontrada."
      });
    }

    await arquivarDenuncia(id);

    return res.status(200).json({
      mensagem: "Denúncia arquivada com sucesso!"
    });
  } catch (error) {
    console.error("Erro ao arquivar denúncia:", error);

    return res.status(500).json({
      mensagem: "Erro ao arquivar denúncia."
    });
  }
}
