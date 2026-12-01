
import {
  cadastrarUsuario,
  autenticarUsuario
} from "../services/auth.service.js";

// Controlador de cadastro.
export async function registrar(req, res) {
  try {
    const { nome, email, senha } = req.body ?? {};

    // Verifica os campos obrigatórios.
    if (
      typeof nome !== "string" ||
      typeof email !== "string" ||
      typeof senha !== "string" ||
      !nome.trim() ||
      !email.trim() ||
      !senha
    ) {
      return res.status(400).json({
        message: "Nome, e-mail e senha são obrigatórios."
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    // Valida o formato do e-mail.
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoEmail.test(emailNormalizado)) {
      return res.status(400).json({
        message: "Informe um e-mail válido."
      });
    }

    // Verifica o tamanho mínimo da senha.
    if (senha.length < 8) {
      return res.status(400).json({
        message: "A senha deve possuir pelo menos 8 caracteres."
      });
    }

    const usuario = await cadastrarUsuario({
      nome: nome.trim(),
      email: emailNormalizado,
      senha
    });

    return res.status(201).json({
      message: "Usuário cadastrado com sucesso!",
      usuario
    });

  } catch (error) {
    // E-mail já cadastrado.
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Este e-mail já está cadastrado."
      });
    }

    console.error("Erro ao cadastrar usuário:", error);

    return res.status(500).json({
      message: "Erro interno ao cadastrar usuário."
    });
  }
}

// Controlador de login.
export async function login(req, res) {
  try {
    const { email, senha } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof senha !== "string" ||
      !email.trim() ||
      !senha
    ) {
      return res.status(400).json({
        message: "E-mail e senha são obrigatórios."
      });
    }

    const resultado = await autenticarUsuario({
      email: email.trim().toLowerCase(),
      senha
    });

    if (!resultado) {
      return res.status(401).json({
        message: "E-mail ou senha incorretos."
      });
    }

    return res.status(200).json({
      message: "Login realizado com sucesso!",
      token: resultado.token,
      usuario: resultado.usuario
    });

  } catch (error) {
    console.error("Erro ao realizar login:", error);

    return res.status(500).json({
      message: "Erro interno ao realizar login."
    });
  }
}
