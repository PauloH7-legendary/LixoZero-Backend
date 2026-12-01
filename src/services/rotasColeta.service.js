import { prisma } from "../config/prisma.js";

// Cadastra uma nova rota de coleta.
export async function criarRotaColeta(dados) {
  return await prisma.rotasColeta.create({
    data: dados
  });
}

// Lista todas as rotas de coleta.
export async function listarRotasColeta() {
  return await prisma.rotasColeta.findMany({
    orderBy: {
      data_criacao: "desc"
    }
  });
}

// Busca uma rota de coleta pelo ID.
export async function obterRotaColetaPorId(id) {
  return await prisma.rotasColeta.findUnique({
    where: {
      id: id
    }
  });
}

// Atualiza os dados de uma rota de coleta.
export async function atualizarRotaColeta(id, dados) {
  return await prisma.rotasColeta.update({
    where: {
      id: id
    },
    data: dados
  });
}

// Exclui uma rota de coleta.
export async function excluirRotaColeta(id) {
  return await prisma.rotasColeta.delete({
    where: {
      id: id
    }
  });
}