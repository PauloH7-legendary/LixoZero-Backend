
import { prisma } from "../config/prisma.js";

// Dados públicos do usuário relacionado à denúncia.
const incluirUsuario = {
  usuario: {
    select: {
      id: true,
      nome: true,
      email: true
    }
  }
};

// GET - Listar denúncias não arquivadas
export async function listarDenuncias() {
  return await prisma.denuncia.findMany({
    where: {
      arquivada: false
    },
    orderBy: {
      dataCriacao: "desc"
    },
    include: incluirUsuario
  });
}

// GET - Buscar denúncia por ID
export async function buscarDenunciaPorId(id) {
  return await prisma.denuncia.findFirst({
    where: {
      id,
      arquivada: false
    },
    include: incluirUsuario
  });
}

// POST - Cadastrar denúncia
export async function criarDenuncia(dados) {
  return await prisma.denuncia.create({
    data: {
      usuarioId: dados.usuarioId,
      localizacao: dados.localizacao,
      foto: dados.foto ?? null,
      descricao: dados.descricao
    },
    include: incluirUsuario
  });
}

// PUT - Atualizar denúncia
export async function atualizarDenuncia(id, dados) {
  return await prisma.denuncia.update({
    where: { id },
    data: dados,
    include: incluirUsuario
  });
}

// DELETE - Arquivar denúncia
export async function arquivarDenuncia(id) {
  return await prisma.denuncia.update({
    where: { id },
    data: {
      arquivada: true
    },
    include: incluirUsuario
  });
}
