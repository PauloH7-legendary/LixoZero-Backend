
import jwt from "jsonwebtoken";

// Verifica se a requisição possui um token JWT válido.
export function autenticarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  // Verifica se o cabeçalho Authorization foi enviado.
  if (!authHeader) {
    return res.status(401).json({
      message: "Token de autenticação não informado."
    });
  }

  // O formato esperado é: Bearer token
  const partes = authHeader.split(" ");

  if (
    partes.length !== 2 ||
    partes[0].toLowerCase() !== "bearer" ||
    !partes[1]
  ) {
    return res.status(401).json({
      message: "Formato do token inválido. Utilize Bearer."
    });
  }

  const token = partes[1];

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error("JWT_SECRET não configurado.");

    return res.status(500).json({
      message: "Erro na configuração da autenticação."
    });
  }

  try {
    // Verifica a assinatura e a validade do token.
    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === "string" ||
      !decoded.sub ||
      !Number.isSafeInteger(Number(decoded.sub)) ||
      Number(decoded.sub) <= 0
    ) {
      return res.status(401).json({
        message: "Token inválido."
      });
    }

    // Disponibiliza os dados do usuário para as próximas etapas.
    req.usuario = {
      id: Number(decoded.sub),
      is_admin: decoded.is_admin === true
    };

    return next();

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Token expirado. Faça login novamente."
      });
    }

    return res.status(401).json({
      message: "Token inválido ou não autorizado."
    });
  }
}

export function autorizarAdmin(req, res, next) {
  if (!req.usuario) {
    return res.status(401).json({
      mensagem: "Autenticação necessária."
    });
  }

  if (req.usuario.is_admin !== true) {
    return res.status(403).json({
      mensagem: "Acesso permitido somente a administradores."
    });
  }

  return next();
}
