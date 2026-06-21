// routes/adminEducadores.js
const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware');
const User = require('../models/User');
const Aluno = require('../models/Aluno');

// 🔥 APENAS ADMIN PODE ACESSAR
router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

// ============================================
// 1. LISTAR TODOS OS EDUCARDORES
// ============================================
router.get('/educadores', async (req, res) => {
    try {
        const educadores = await User.find({ 
            tipo: 'educador'
        }).select('-senha -__v');

        res.json(educadores);
    } catch (error) {
        console.error('Erro ao listar educadores:', error);
        res.status(500).json({ 
            mensagem: 'Erro ao buscar educadores',
            erro: error.message 
        });
    }
});

// ============================================
// 2. LISTAR ALUNOS DE UM EDUCARDOR ESPECÍFICO
// ============================================
router.get('/educadores/:id/alunos', async (req, res) => {
    try {
        const educadorId = req.params.id;

        // Verificar se o educador existe
        const educador = await User.findOne({
            _id: educadorId,
            tipo: 'educador'
        });

        if (!educador) {
            return res.status(404).json({ 
                mensagem: 'Educador não encontrado' 
            });
        }

        // Buscar alunos vinculados a este educador
        // ATENÇÃO: Ajuste o campo conforme seu modelo!
        const alunos = await Aluno.find({ 
            educadorId: educadorId
        }).select('nome turma status');

        res.json(alunos);
    } catch (error) {
        console.error('Erro ao listar alunos do educador:', error);
        res.status(500).json({ 
            mensagem: 'Erro ao buscar alunos',
            erro: error.message 
        });
    }
});

module.exports = router;