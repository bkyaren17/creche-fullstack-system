const Aluno = require('../models/Aluno');

/* ===================== LISTAR TODOS ===================== */
exports.getAllAlunos = async (req, res) => {
    try {
        const alunos = await Aluno.find({ ativo: true }).sort({ nome: 1 });
        return res.json(alunos);
    } catch (err) {
        console.error('Erro ao buscar alunos:', err);
        return res.status(500).json({
            message: 'Erro ao buscar alunos',
            error: err.message
        });
    }
};

/* ===================== CRIAR ALUNO ===================== */
exports.createAluno = async (req, res) => {
    try {
        const { nome, data_nascimento, turma, responsavel, contato } = req.body;

        if (!nome || !data_nascimento) {
            return res.status(400).json({
                message: 'Nome e data de nascimento são obrigatórios'
            });
        }

        const aluno = new Aluno({
            nome,
            data_nascimento,
            turma: turma || 'Sem turma',
            responsavel,
            contato
        });

        await aluno.save();
        return res.status(201).json(aluno);
    } catch (err) {
        console.error('Erro ao criar aluno:', err);
        return res.status(500).json({
            message: 'Erro ao criar aluno',
            error: err.message
        });
    }
};

/* ===================== BUSCAR POR ID ===================== */
exports.getById = async (req, res) => {
    try {
        const aluno = await Aluno.findById(req.params.id);
        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }
        return res.json(aluno);
    } catch (err) {
        console.error('Erro ao buscar aluno:', err);
        return res.status(500).json({
            message: 'Erro ao buscar aluno',
            error: err.message
        });
    }
};

/* ===================== ATUALIZAR ALUNO ===================== */
exports.update = async (req, res) => {
    try {
        const { nome, data_nascimento, turma, responsavel, contato, ativo } = req.body;

        const aluno = await Aluno.findByIdAndUpdate(
            req.params.id,
            { nome, data_nascimento, turma, responsavel, contato, ativo },
            { new: true, runValidators: true }
        );

        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        return res.json(aluno);
    } catch (err) {
        console.error('Erro ao atualizar aluno:', err);
        return res.status(500).json({
            message: 'Erro ao atualizar aluno',
            error: err.message
        });
    }
};

/* ===================== DELETAR ALUNO (SOFT DELETE) ===================== */
exports.delete = async (req, res) => {
    try {
        const aluno = await Aluno.findByIdAndUpdate(
            req.params.id,
            { ativo: false },
            { new: true }
        );

        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        return res.json({ message: 'Aluno deletado com sucesso' });
    } catch (err) {
        console.error('Erro ao deletar aluno:', err);
        return res.status(500).json({
            message: 'Erro ao deletar aluno',
            error: err.message
        });
    }
};

/* ===================== MUDAR STATUS ===================== */
exports.changeStatus = async (req, res) => {
    try {
        const { ativo } = req.body;

        const aluno = await Aluno.findByIdAndUpdate(
            req.params.id,
            { ativo },
            { new: true }
        );

        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        return res.json({ message: 'Status atualizado com sucesso', aluno });
    } catch (err) {
        console.error('Erro ao mudar status:', err);
        return res.status(500).json({
            message: 'Erro ao mudar status do aluno',
            error: err.message
        });
    }
};