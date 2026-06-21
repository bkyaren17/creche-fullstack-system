const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');
const alunoController = require('../controllers/aluno.controller');

// Verificar se o controller foi carregado
if (!alunoController || typeof alunoController.getAllAlunos !== 'function') {
    console.error('❌ Erro: aluno.controller não foi carregado corretamente');
}

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Rotas públicas para todos autenticados
router.get('/', alunoController.getAllAlunos);
router.get('/:id', alunoController.getById);

// Rotas apenas para admin
router.post('/', roleMiddleware(['admin']), alunoController.createAluno);
router.put('/:id', roleMiddleware(['admin']), alunoController.update);
router.delete('/:id', roleMiddleware(['admin']), alunoController.delete);
router.patch('/:id/status', roleMiddleware(['admin']), alunoController.changeStatus);

module.exports = router;