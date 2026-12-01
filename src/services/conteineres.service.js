import { prisma } from "../config/prisma.js";

export async function criarConteiner(dados) {
  return await prisma.conteineres.create({
    data: dados
  });
}

export async function listarConteineres() {
  return await prisma.conteineres.findMany({
    orderBy: {
      data_criacao: "desc"
    }
  });
}

export async function obterConteinerPorId(id) {
  return await prisma.conteineres.findUnique({
    where: {
      id: id
    }
  });
}

export async function atualizarConteiner(id, dados) {
  return await prisma.conteineres.update({
    where: {
      id: id
    },
    data: dados
  });
}

export async function excluirConteiner(id) {
  return await prisma.conteineres.delete({
    where: {
      id: id
    }
  });
}