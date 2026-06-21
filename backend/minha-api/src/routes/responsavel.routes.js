const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');
const responsavelController = require('../controllers/responsavel.controller');

// Todas as rotas precisam de autenticação e ser responsável
router.use(authMiddleware);
router.use(roleMiddleware(['responsavel']));

// ===== DASHBOARD =====
router.get('/dashboard', responsavelController.getDashboard);

// ===== FILHOS =====
router.get('/filhos', responsavelController.getFilhos);
router.get('/filhos/:id', responsavelController.getFilhoById);

// ===== FREQUÊNCIA =====
router.get('/frequencia', responsavelController.getFrequencia);

// ===== PAGAMENTOS =====
router.get('/pagamentos', responsavelController.getPagamentos);

module.exports = router;