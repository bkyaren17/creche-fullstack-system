const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "Sem token" });
    }

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Formato inválido (use Bearer token)" });
    }

    const token = authHeader.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      console.error("❌ JWT_SECRET não definido");
      return res.status(500).json({ message: "Erro interno do servidor" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 🔥 LOG PARA DEBUG
    console.log('🔍 [AUTH MIDDLEWARE] Token decodificado:', {
      id: decoded.id,
      email: decoded.email,
      tipo: decoded.tipo
    });

    // Buscar usuário completo no banco
    const user = await User.findById(decoded.id).select('-senha');
    
    if (!user) {
      console.warn('⚠️ Usuário não encontrado no banco:', decoded.id);
      return res.status(401).json({ message: "Usuário não encontrado" });
    }

    // 🔥 LOG DO USUÁRIO ENCONTRADO
    console.log('✅ Usuário encontrado:', {
      id: user._id,
      email: user.email,
      tipo: user.tipo,
      nome: user.nome
    });

    if (user.status === 'inativo') {
      console.warn('⚠️ Usuário inativo:', user.email);
      return res.status(401).json({ message: "Usuário inativo" });
    }

    req.user = user;
    next();

  } catch (err) {
    console.error("❌ Erro auth middleware:", err.message);

    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expirado" });
    }

    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Token inválido" });
    }

    return res.status(401).json({ message: "Erro ao autenticar" });
  }
};