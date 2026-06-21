const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');
const pagamentoController = require('../controllers/pagamento.controller');

router.use(authMiddleware);

// Rotas existentes
router.get('/resumo', pagamentoController.resumo);
router.get('/', pagamentoController.listar);
router.post('/', roleMiddleware(['admin', 'secretario']), pagamentoController.criar);
router.put('/:id', roleMiddleware(['admin', 'secretario']), pagamentoController.atualizar);
router.delete('/:id', roleMiddleware(['admin', 'secretario']), pagamentoController.deletar);

// 🔥 NOVAS ROTAS
router.get('/aluno/:alunoId', pagamentoController.getByAluno);
router.get('/stats/tipo', pagamentoController.getStatsByType);

module.exports = router;