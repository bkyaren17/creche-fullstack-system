const Turma = require('../models/Turma');

/* ===================== LISTAR TODAS ===================== */
exports.getAll = async (req, res) => {
    try {
        const turmas = await Turma.find({ ativo: true })
            .populate('educador', 'nome')
            .populate('alunos', 'nome');
        return res.json(turmas);
    } catch (err) {
        console.error('Erro ao buscar turmas:', err);
        return res.status(500).json({
            message: 'Erro ao buscar turmas',
            error: err.message
        });
    }
};

/* ===================== CRIAR TURMA ===================== */
exports.create = async (req, res) => {
    try {
        const { nome, descricao, educador, capacidade, sala, horario } = req.body;

        if (!nome) {
            return res.status(400).json({
                message: 'Nome da turma é obrigatório'
            });
        }

        const exists = await Turma.findOne({ nome });
        if (exists) {
            return res.status(400).json({ message: 'Nome de turma já existe' });
        }

        const turma = new Turma({
            nome,
            descricao,
            educador,
            capacidade: capacidade || 20,
            sala,
            horario,
            alunos: []
        });

        await turma.save();
        return res.status(201).json(turma);
    } catch (err) {
        console.error('Erro ao criar turma:', err);
        return res.status(500).json({
            message: 'Erro ao criar turma',
            error: err.message
        });
    }
};

/* ===================== BUSCAR POR ID ===================== */
exports.getById = async (req, res) => {
    try {
        const turma = await Turma.findById(req.params.id)
            .populate('educador', 'nome email')
            .populate('alunos', 'nome data_nascimento');
        
        if (!turma) {
            return res.status(404).json({ message: 'Turma não encontrada' });
        }
        return res.json(turma);
    } catch (err) {
        console.error('Erro ao buscar turma:', err);
        return res.status(500).json({
            message: 'Erro ao buscar turma',
            error: err.message
        });
    }
};

/* ===================== ATUALIZAR TURMA ===================== */
exports.update = async (req, res) => {
    try {
        const { nome, descricao, educador, capacidade, sala, horario, ativo } = req.body;

        const turma = await Turma.findByIdAndUpdate(
            req.params.id,
            { nome, descricao, educador, capacidade, sala, horario, ativo },
            { new: true, runValidators: true }
        );

        if (!turma) {
            return res.status(404).json({ message: 'Turma não encontrada' });
        }

        return res.json(turma);
    } catch (err) {
        console.error('Erro ao atualizar turma:', err);
        return res.status(500).json({
            message: 'Erro ao atualizar turma',
            error: err.message
        });
    }
};

/* ===================== DELETAR TURMA ===================== */
exports.delete = async (req, res) => {
    try {
        const turma = await Turma.findByIdAndUpdate(
            req.params.id,
            { ativo: false },
            { new: true }
        );

        if (!turma) {
            return res.status(404).json({ message: 'Turma não encontrada' });
        }

        return res.json({ message: 'Turma deletada com sucesso' });
    } catch (err) {
        console.error('Erro ao deletar turma:', err);
        return res.status(500).json({
            message: 'Erro ao deletar turma',
            error: err.message
        });
    }
};