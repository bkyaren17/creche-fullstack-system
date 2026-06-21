const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');

// 🔥 IMPORTAR CONTROLLERS
const alunoController = require('../controllers/aluno.controller');
const educadorController = require('../controllers/educador.controller');
const turmaController = require('../controllers/turma.controller'); // ← VERIFICAR ESTE
const pagamentoController = require('../controllers/pagamento.controller');
const dashboardController = require('../controllers/dashboard.controller');

console.log('👑 Admin routes carregadas');
console.log('📌 turmaController:', typeof turmaController?.getAll === 'function' ? '✅ OK' : '❌ ERRO');

// Todas as rotas precisam de autenticação e ser admin
router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

// ===== DASHBOARD =====
router.get('/dashboard', dashboardController.getStats);

// ===== GESTÃO DE ALUNOS =====
router.get('/alunos', alunoController.getAllAlunos);
router.post('/alunos', alunoController.createAluno);
router.put('/alunos/:id', alunoController.update);
router.delete('/alunos/:id', alunoController.delete);

// ===== GESTÃO DE EDUCADORES =====
router.get('/educadores', educadorController.getAll);
router.post('/educadores', educadorController.create);
router.put('/educadores/:id', educadorController.update);
router.delete('/educadores/:id', educadorController.delete);

// ===== GESTÃO DE TURMAS =====
router.get('/turmas', turmaController.getAll);
router.post('/turmas', turmaController.create);
router.put('/turmas/:id', turmaController.update);
router.delete('/turmas/:id', turmaController.delete);

// ===== GESTÃO FINANCEIRA =====
router.get('/pagamentos', pagamentoController.listar);
router.post('/pagamentos', pagamentoController.criar);
router.put('/pagamentos/:id', pagamentoController.atualizar);
router.delete('/pagamentos/:id', pagamentoController.deletar);

// ===== ESTATÍSTICAS =====
router.get('/stats', dashboardController.getStats);
router.get('/monthly', dashboardController.getMonthlyStats);

module.exports = router;