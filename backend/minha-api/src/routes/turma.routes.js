const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');
const turmacontroller = require('../controllers/turma.controller');

router.use(authMiddleware);

// Rotas para todos autenticados
router.get('/', turmacontroller.getAll);
router.get('/:id', turmacontroller.getById);

// Rotas apenas para admin
router.post('/', roleMiddleware(['admin']), turmacontroller.create);
router.put('/:id', roleMiddleware(['admin']), turmacontroller.update);
router.delete('/:id', roleMiddleware(['admin']), turmacontroller.delete);

module.exports = router;