const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');
const educadorController = require('../controllers/educador.controller');

// 🔥 TODAS AS ROTAS PRECISAM DE AUTENTICAÇÃO E SER EDUCADOR
router.use(authMiddleware);
router.use(roleMiddleware(['educador', 'funcionario']));

// ===== DASHBOARD =====
router.get('/dashboard', educadorController.getDashboard);

// ===== ALUNOS =====
router.get('/alunos', educadorController.getAlunos);

// ===== FREQUÊNCIA =====
router.get('/frequencia', educadorController.getFrequencia);
router.post('/frequencia/marcar', educadorController.marcarFrequencia);

// ===== TURMAS =====
router.get('/turmas', educadorController.getTurmas);

module.exports = router;