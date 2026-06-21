const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');
const frequenciaController = require('../controllers/frequencia.controller');

router.use(authMiddleware);

router.get('/', frequenciaController.getByDate);
router.post('/marcar', roleMiddleware(['educador', 'funcionario']), frequenciaController.marcar);
router.get('/aluno/:alunoId', frequenciaController.getByAluno);
router.get('/stats', roleMiddleware(['admin']), frequenciaController.getStats);

module.exports = router;