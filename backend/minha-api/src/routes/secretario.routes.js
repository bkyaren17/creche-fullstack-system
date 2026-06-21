const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');
const secretarioController = require('../controllers/secretario.controller');

// 🔥 TODAS AS ROTAS PRECISAM DE AUTENTICAÇÃO E SER SECRETÁRIO
router.use(authMiddleware);
router.use(roleMiddleware(['secretario', 'admin']));

// ===== DASHBOARD =====
router.get('/dashboard', secretarioController.getDashboard);

// ===== ALUNOS =====
router.get('/alunos', secretarioController.getAlunos);
router.post('/alunos', secretarioController.createAluno);
router.put('/alunos/:id', secretarioController.updateAluno);
router.delete('/alunos/:id', secretarioController.deleteAluno);

// ===== RESPONSÁVEIS =====
router.get('/responsaveis', secretarioController.getResponsaveis);
router.post('/responsaveis', secretarioController.createResponsavel);
router.put('/responsaveis/:id', secretarioController.updateResponsavel);
router.delete('/responsaveis/:id', secretarioController.deleteResponsavel);

// ===== EDUCACIONAIS =====
router.get('/educadores', secretarioController.getEducadores);
router.post('/educadores', secretarioController.createEducador);
router.put('/educadores/:id', secretarioController.updateEducador);
router.delete('/educadores/:id', secretarioController.deleteEducador);

// ===== TURMAS =====
router.get('/turmas', secretarioController.getTurmas);
router.post('/turmas', secretarioController.createTurma);
router.put('/turmas/:id', secretarioController.updateTurma);
router.delete('/turmas/:id', secretarioController.deleteTurma);

// ===== FREQUÊNCIA =====
router.get('/frequencia', secretarioController.getFrequencia);
router.post('/frequencia/marcar', secretarioController.marcarFrequencia);

// ===== FINANCEIRO =====
router.get('/financeiro/resumo', secretarioController.getResumoFinanceiro);
router.get('/financeiro/pagamentos', secretarioController.getPagamentos);
router.post('/financeiro/pagamentos', secretarioController.createPagamento);
router.put('/financeiro/pagamentos/:id', secretarioController.updatePagamento);
router.delete('/financeiro/pagamentos/:id', secretarioController.deletePagamento);

// ===== MENSALIDADES =====
router.get('/mensalidades', secretarioController.getMensalidades);
router.post('/mensalidades', secretarioController.createMensalidade);
router.put('/mensalidades/:id', secretarioController.updateMensalidade);

// ===== RELATÓRIOS =====
router.get('/relatorios/alunos', secretarioController.relatorioAlunos);
router.get('/relatorios/financeiro', secretarioController.relatorioFinanceiro);
router.get('/relatorios/frequencia', secretarioController.relatorioFrequencia);

module.exports = router;