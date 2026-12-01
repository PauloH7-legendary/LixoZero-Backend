
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";

const camposPublicos = {
  id: true,
  nome: true,
  email: true,
  is_admin: true,
  data_criacao: true
};

// GET - Listar usuários
export async function listarUsuarios() {
  return await prisma.usuarios.findMany({
    select: camposPublicos,
    orderBy: {
      data_criacao: "desc"
    }
  });
}

// GET - Buscar usuário por ID
export async function buscarUsuarioPorId(id) {
  return await prisma.usuarios.findUnique({
    where: { id },
    select: camposPublicos
  });
}

// POST - Cadastrar usuário
export async function criarUsuario(dados) {
  const senha_hash = await bcrypt.hash(dados.senha, 10);

  return await prisma.usuarios.create({
    data: {
      nome: dados.nome.trim(),
      email: dados.email.trim().toLowerCase(),
      senha_hash
    },
    select: camposPublicos
  });
}

// PUT - Atualizar usuário
export async function atualizarUsuario(id, dados) {
  const dadosAtualizados = {};

  if (dados.nome !== undefined) {
    dadosAtualizados.nome = dados.nome.trim();
  }

  if (dados.email !== undefined) {
    dadosAtualizados.email = dados.email.trim().toLowerCase();
  }

  if (dados.senha !== undefined) {
    dadosAtualizados.senha_hash = await bcrypt.hash(dados.senha, 10);
  }

  return await prisma.$transaction(async (tx) => {
    const usuario = await tx.usuarios.update({
      where: { id },
      data: dadosAtualizados,
      select: camposPublicos
    });

    // Invalida tokens de recuperação anteriores
    // caso a senha tenha sido alterada.
    if (dados.senha !== undefined) {
      await tx.tokensRecuperacaoSenha.updateMany({
        where: {
          usuario_id: id,
          usado: false
        },
        data: {
          usado: true
        }
      });
    }

    return usuario;
  });
}

// DELETE - Excluir usuário
export async function excluirUsuario(id) {
  const usuario = await prisma.usuarios.findUnique({
    where: { id },
    select: { id: true }
  });

  if (!usuario) {
    return { status: "not_found" };
  }

  const denunciasVinculadas = await prisma.denuncia.count({
    where: { usuarioId: id }
  });

  if (denunciasVinculadas > 0) {
    return {
      status: "has_denuncias",
      total: denunciasVinculadas
    };
  }

  await prisma.usuarios.delete({
    where: { id }
  });

  return { status: "deleted" };
}
