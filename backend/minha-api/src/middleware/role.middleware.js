// middleware/roleMiddleware.js

module.exports = function rolesPermitidas(roles = []) {

  if (typeof roles === "string") {
    roles = [roles];
  }

  return (req, res, next) => {

    // 🔥 LOG PARA DEBUG
    console.log('🔍 [ROLE MIDDLEWARE] Verificando permissões...');
    console.log('  - Usuário:', req.user ? req.user.email || req.user._id : '❌ NÃO ENCONTRADO');
    console.log('  - Tipo do usuário (bruto):', req.user?.tipo);
    console.log('  - Roles permitidas:', roles);

    if (!req.user || !req.user.tipo) {
      console.warn('⚠️ Usuário sem tipo definido!');
      return res.status(401).json({ 
        message: "Não autenticado",
        debug: { 
          user: req.user ? 'Existe' : 'Não existe', 
          tipo: req.user?.tipo 
        }
      });
    }

    // 🔥 CORREÇÃO: Adiciona .trim() para remover espaços extras
    const userTipo = req.user.tipo.toLowerCase().trim();
    const allowedRoles = roles.map(r => r.toLowerCase().trim());

    console.log('  - Tipo normalizado (com trim):', userTipo);
    console.log('  - Roles permitidas (normalizadas):', allowedRoles);
    console.log('  - Tem permissão?', allowedRoles.includes(userTipo));

    if (!allowedRoles.includes(userTipo)) {
      console.warn(`⚠️ Acesso negado para tipo: "${userTipo}" (original: "${req.user.tipo}")`);
      return res.status(403).json({ 
        message: "Sem permissão",
        debug: { 
          required: roles, 
          received: req.user.tipo,
          normalized: userTipo,
          user: req.user.email || req.user._id,
          note: "Verifique se não há espaços extras no campo 'tipo' do usuário"
        }
      });
    }

    console.log('✅ Permissão concedida!');
    next();
  };
};