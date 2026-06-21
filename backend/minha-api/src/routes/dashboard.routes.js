const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');
const dashboardController = require('../controllers/dashboard.controller');

router.use(authMiddleware);

// Dashboard principal - redireciona baseado no tipo
router.get('/', (req, res) => {
    const { tipo } = req.user;
    
    const redirectMap = {
        'admin': '/api/admin/dashboard',
        'educador': '/api/educador/dashboard',
        'funcionario': '/api/educador/dashboard',
        'responsavel': '/api/responsaveis/dashboard'
    };
    
    res.json({
        message: 'Redirecione para o dashboard específico',
        redirect: redirectMap[tipo] || '/api/admin/dashboard',
        tipo: tipo,
        user: {
            id: req.user._id,
            nome: req.user.nome,
            email: req.user.email
        }
    });
});

// Stats - apenas admin
router.get('/stats', roleMiddleware(['admin']), dashboardController.getStats);

module.exports = router;