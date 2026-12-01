
import {
  solicitarRecuperacaoSenha,
  redefinirSenha
} from "../services/recuperacaoSenha.service.js";

// Solicita a recuperação de senha.
export async function solicitarRecuperacao(req, res) {
  try {
    const { email } = req.body ?? {};

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Informe um e-mail válido."
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoEmail.test(emailNormalizado)) {
      return res.status(400).json({
        message: "Informe um e-mail válido."
      });
    }

    const resultado = await solicitarRecuperacaoSenha(
      emailNormalizado
    );

    // Exibe o token somente durante o desenvolvimento local.
    if (resultado && process.env.NODE_ENV !== "production") {
      console.log("\n===== RECUPERAÇÃO DE SENHA =====");
      console.log("Token:", resultado.token);
      console.log("Validade:", resultado.expires_at);
      console.log("================================\n");
    }

    // Não revela se o e-mail está cadastrado.
    return res.status(200).json({
      message: "Se o e-mail estiver cadastrado, as instruções de recuperação estarão disponíveis."
    });

  } catch (error) {
    console.error("Erro ao solicitar recuperação:", error);

    return res.status(500).json({
      message: "Erro interno ao solicitar recuperação de senha."
    });
  }
}

// Redefine a senha utilizando o token de recuperação.
export async function redefinirSenhaUsuario(req, res) {
  try {
    const { token, novaSenha } = req.body ?? {};

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      typeof novaSenha !== "string" ||
      novaSenha.length < 8
    ) {
      return res.status(400).json({
        message: "Informe um token válido e uma nova senha com pelo menos 8 caracteres."
      });
    }

    const sucesso = await redefinirSenha({
      token,
      novaSenha
    });

    if (!sucesso) {
      return res.status(400).json({
        message: "Token inválido, expirado ou já utilizado."
      });
    }

    return res.status(200).json({
      message: "Senha redefinida com sucesso!"
    });

  } catch (error) {
    console.error("Erro ao redefinir senha:", error);

    return res.status(500).json({
      message: "Erro interno ao redefinir senha."
    });
  }
}
