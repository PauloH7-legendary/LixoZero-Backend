
import {
  listarUsuarios,
  buscarUsuarioPorId,
  criarUsuario,
  atualizarUsuario,
  excluirUsuario
} from "../services/usuarios.service.js";

function validarId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

function validarEmail(email) {
  return typeof email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validarCamposExtras(dados) {
  const camposPermitidos = ["nome", "email", "senha"];

  return Object.keys(dados).every(campo =>
    camposPermitidos.includes(campo)
  );
}

// GET - Listar todos os usuários
export async function listarTodosUsuarios(req, res) {
  try {
    const usuarios = await listarUsuarios();

    return res.status(200).json({
      total: usuarios.length,
      usuarios
    });
  } catch (error) {
    console.error("Erro ao listar usuários:", error);

    return res.status(500).json({
      mensagem: "Erro ao buscar usuários."
    });
  }
}

// GET - Buscar usuário por ID
export async function buscarUsuario(req, res) {
  try {
    const id = Number(req.params.id);

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const usuario = await buscarUsuarioPorId(id);

    if (!usuario) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    return res.status(200).json(usuario);
  } catch (error) {
    console.error("Erro ao buscar usuário:", error);

    return res.status(500).json({
      mensagem: "Erro ao buscar usuário."
    });
  }
}

// POST - Cadastrar usuário
export async function cadastrarUsuario(req, res) {
  try {
    const dados = req.body;

    if (
      !dados ||
      typeof dados !== "object" ||
      Array.isArray(dados) ||
      !validarCamposExtras(dados)
    ) {
      return res.status(400).json({
        mensagem: "Dados inválidos ou campos não permitidos."
      });
    }

    const { nome, email, senha } = dados;

    if (
      typeof nome !== "string" ||
      !nome.trim() ||
      !validarEmail(email) ||
      typeof senha !== "string" ||
      senha.length < 8
    ) {
      return res.status(400).json({
        mensagem: "Informe nome, e-mail válido e senha com pelo menos 8 caracteres."
      });
    }

    const usuario = await criarUsuario({
      nome,
      email,
      senha
    });

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso!",
      usuario
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    console.error("Erro ao cadastrar usuário:", error);

    return res.status(500).json({
      mensagem: "Erro ao cadastrar usuário."
    });
  }
}

// PUT - Atualizar usuário
export async function atualizarDadosUsuario(req, res) {
  try {
    const id = Number(req.params.id);
    const dados = req.body;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    if (
      !dados ||
      typeof dados !== "object" ||
      Array.isArray(dados) ||
      !validarCamposExtras(dados)
    ) {
      return res.status(400).json({
        mensagem: "Dados inválidos ou campos não permitidos."
      });
    }

    const { nome, email, senha } = dados;

    if (
      nome === undefined &&
      email === undefined &&
      senha === undefined
    ) {
      return res.status(400).json({
        mensagem: "Informe pelo menos um campo para atualizar."
      });
    }

    if (
      nome !== undefined &&
      (typeof nome !== "string" || !nome.trim())
    ) {
      return res.status(400).json({
        mensagem: "O nome não pode estar vazio."
      });
    }

    if (email !== undefined && !validarEmail(email)) {
      return res.status(400).json({
        mensagem: "Informe um e-mail válido."
      });
    }

    if (
      senha !== undefined &&
      (typeof senha !== "string" || senha.length < 8)
    ) {
      return res.status(400).json({
        mensagem: "A senha deve ter pelo menos 8 caracteres."
      });
    }

    const usuarioExistente = await buscarUsuarioPorId(id);

    if (!usuarioExistente) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    const usuario = await atualizarUsuario(id, dados);

    return res.status(200).json({
      mensagem: "Usuário atualizado com sucesso!",
      usuario
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    console.error("Erro ao atualizar usuário:", error);

    return res.status(500).json({
      mensagem: "Erro ao atualizar usuário."
    });
  }
}

// DELETE - Excluir usuário
export async function excluirDadosUsuario(req, res) {
  try {
    const id = Number(req.params.id);

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const resultado = await excluirUsuario(id);

    if (resultado.status === "not_found") {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    if (resultado.status === "has_denuncias") {
      return res.status(409).json({
        mensagem: "Não é possível excluir um usuário que possui denúncias vinculadas.",
        totalDenuncias: resultado.total
      });
    }

    return res.status(200).json({
      mensagem: "Usuário excluído com sucesso!"
    });
  } catch (error) {
    console.error("Erro ao excluir usuário:", error);

    return res.status(500).json({
      mensagem: "Erro ao excluir usuário."
    });
  }
}
