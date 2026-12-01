
import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";

// Gera um hash SHA-256 para o token de recuperação.
function gerarHashToken(token) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

// Solicita um novo token de recuperação de senha.
export async function solicitarRecuperacaoSenha(email) {
  const usuario = await prisma.usuarios.findUnique({
    where: { email }
  });

  if (!usuario) {
    return null;
  }

  // Invalida tokens anteriores ainda não utilizados.
  await prisma.tokensRecuperacaoSenha.updateMany({
    where: {
      usuario_id: usuario.id,
      usado: false
    },
    data: {
      usado: true
    }
  });

  // Gera um token aleatório e seguro.
  const token = randomBytes(32).toString("hex");

  // Armazena somente o hash do token.
  const token_hash = gerarHashToken(token);

  const configuracaoMinutos = Number(
    process.env.PASSWORD_RESET_TOKEN_TTL_MINUTES
  );

  const validadeMinutos =
    Number.isInteger(configuracaoMinutos) &&
    configuracaoMinutos > 0
      ? configuracaoMinutos
      : 15;

  const expires_at = new Date(
    Date.now() + validadeMinutos * 60 * 1000
  );

  await prisma.tokensRecuperacaoSenha.create({
    data: {
      token_hash,
      usuario_id: usuario.id,
      expires_at
    }
  });

  return {
    token,
    expires_at
  };
}

// Redefine a senha utilizando um token válido.
export async function redefinirSenha({ token, novaSenha }) {
  const token_hash = gerarHashToken(token);
  const senha_hash = await bcrypt.hash(novaSenha, 10);

  return await prisma.$transaction(async (tx) => {
    const registro = await tx.tokensRecuperacaoSenha.findUnique({
      where: { token_hash }
    });

    // Verifica se o token existe, não foi utilizado e não expirou.
    if (
      !registro ||
      registro.usado ||
      registro.expires_at.getTime() <= Date.now()
    ) {
      return false;
    }

    // Atualiza a senha do usuário.
    await tx.usuarios.update({
      where: {
        id: registro.usuario_id
      },
      data: {
        senha_hash
      }
    });

    // Invalida todos os tokens de recuperação pendentes do usuário.
    await tx.tokensRecuperacaoSenha.updateMany({
      where: {
        usuario_id: registro.usuario_id,
        usado: false
      },
      data: {
        usado: true
      }
    });

    return true;
  });
}
