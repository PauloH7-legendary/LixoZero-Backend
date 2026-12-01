
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";

// Cadastra um novo usuário com a senha protegida.
export async function cadastrarUsuario({ nome, email, senha }) {
  const senha_hash = await bcrypt.hash(senha, 10);

  return await prisma.usuarios.create({
    data: {
      nome,
      email,
      senha_hash
    },
    select: {
      id: true,
      nome: true,
      email: true,
      is_admin: true,
      data_criacao: true
    }
  });
}

// Autentica o usuário e gera um token JWT.
export async function autenticarUsuario({ email, senha }) {
  const usuario = await prisma.usuarios.findUnique({
    where: { email }
  });

  // Verifica se o usuário existe.
  if (!usuario) {
    return null;
  }

  // Compara a senha informada com o hash armazenado.
  const senhaValida = await bcrypt.compare(
    senha,
    usuario.senha_hash
  );

  if (!senhaValida) {
    return null;
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET não configurado.");
  }

  // Gera o token de autenticação.
  const token = jwt.sign(
    { is_admin: usuario.is_admin },
    secret,
    {
      subject: String(usuario.id),
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
  );

  return {
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      is_admin: usuario.is_admin
    }
  };
}
