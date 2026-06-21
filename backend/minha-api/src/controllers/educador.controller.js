const Aluno = require('../models/Aluno');
const Turma = require('../models/Turma');
const Frequencia = require('../models/Frequencia');
const Educador = require('../models/Educador'); // 🔥 ADICIONAR ESTA LINHA

/* ============================================
   ADMIN - GESTÃO DE EDUCADORES (NOVO)
============================================ */
/* ===================== LISTAR TODOS ===================== */
exports.getAll = async (req, res) => {
    try {
        const educadores = await Educador.find({ ativo: true }).sort({ nome: 1 });
        return res.json(educadores);
    } catch (err) {
        console.error('Erro ao buscar educadores:', err);
        return res.status(500).json({
            message: 'Erro ao buscar educadores',
            error: err.message
        });
    }
};

/* ===================== CRIAR EDUCADOR ===================== */
exports.create = async (req, res) => {
    try {
        const { nome, email, funcao, especialidade, telefone } = req.body;

        const exists = await Educador.findOne({ email });
        if (exists) {
            return res.status(400).json({ message: 'Email já cadastrado' });
        }

        const educador = new Educador({
            nome,
            email,
            funcao: funcao || 'Educador',
            especialidade,
            telefone
        });

        await educador.save();
        return res.status(201).json(educador);
    } catch (err) {
        console.error('Erro ao criar educador:', err);
        return res.status(500).json({
            message: 'Erro ao criar educador',
            error: err.message
        });
    }
};

/* ===================== ATUALIZAR EDUCADOR ===================== */
exports.update = async (req, res) => {
    try {
        const { nome, email, funcao, especialidade, telefone, ativo } = req.body;

        const educador = await Educador.findByIdAndUpdate(
            req.params.id,
            { nome, email, funcao, especialidade, telefone, ativo },
            { new: true, runValidators: true }
        );

        if (!educador) {
            return res.status(404).json({ message: 'Educador não encontrado' });
        }

        return res.json(educador);
    } catch (err) {
        console.error('Erro ao atualizar educador:', err);
        return res.status(500).json({
            message: 'Erro ao atualizar educador',
            error: err.message
        });
    }
};

/* ===================== DELETAR EDUCADOR ===================== */
exports.delete = async (req, res) => {
    try {
        const educador = await Educador.findByIdAndUpdate(
            req.params.id,
            { ativo: false },
            { new: true }
        );

        if (!educador) {
            return res.status(404).json({ message: 'Educador não encontrado' });
        }

        return res.json({ message: 'Educador deletado com sucesso' });
    } catch (err) {
        console.error('Erro ao deletar educador:', err);
        return res.status(500).json({
            message: 'Erro ao deletar educador',
            error: err.message
        });
    }
};

/* ============================================
   DASHBOARD - EDUCANDOR
============================================ */
exports.getDashboard = async (req, res) => {
    try {
        // Buscar turmas do educador
        const turmas = await Turma.find({ 
            educador: req.user._id,
            ativo: true 
        });

        // Buscar alunos das turmas
        const alunos = await Aluno.find({ 
            turma: { $in: turmas.map(t => t.nome) },
            ativo: true 
        });

        // Frequência do dia
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const amanha = new Date(hoje);
        amanha.setDate(amanha.getDate() + 1);

        const frequenciasHoje = await Frequencia.find({
            data: { $gte: hoje, $lt: amanha },
            aluno: { $in: alunos.map(a => a._id) }
        });

        let presentes = 0, faltas = 0;
        frequenciasHoje.forEach(f => {
            if (f.status === 'presente') presentes++;
            else if (f.status === 'falta') faltas++;
        });

        res.json({
            alunos: alunos.length,
            turmas: turmas.length,
            presentes,
            faltas
        });

    } catch (error) {
        console.error('Erro no dashboard educador:', error);
        res.status(500).json({ message: 'Erro ao carregar dashboard' });
    }
};

/* ============================================
   ALUNOS - EDUCANDOR
============================================ */
exports.getAlunos = async (req, res) => {
    try {
        // Buscar turmas do educador
        const turmas = await Turma.find({ 
            educador: req.user._id,
            ativo: true 
        });

        const nomesTurmas = turmas.map(t => t.nome);

        // Buscar alunos dessas turmas
        const alunos = await Aluno.find({ 
            turma: { $in: nomesTurmas },
            ativo: true 
        }).sort({ nome: 1 });

        res.json(alunos);
    } catch (error) {
        console.error('Erro ao buscar alunos:', error);
        res.status(500).json({ message: 'Erro ao buscar alunos' });
    }
};

/* ============================================
   TURMAS - EDUCANDOR
============================================ */
exports.getTurmas = async (req, res) => {
    try {
        const turmas = await Turma.find({ 
            educador: req.user._id,
            ativo: true 
        }).populate('alunos', 'nome');

        // Adicionar contagem de alunos
        const resultado = turmas.map(t => ({
            ...t.toObject(),
            totalAlunos: t.alunos?.length || 0
        }));

        res.json(resultado);
    } catch (error) {
        console.error('Erro ao buscar turmas:', error);
        res.status(500).json({ message: 'Erro ao buscar turmas' });
    }
};

/* ============================================
   FREQUÊNCIA - EDUCANDOR
============================================ */
exports.getFrequencia = async (req, res) => {
    try {
        const { data } = req.query;
        const date = data ? new Date(data) : new Date();
        date.setHours(0, 0, 0, 0);

        // Buscar turmas do educador
        const turmas = await Turma.find({ 
            educador: req.user._id,
            ativo: true 
        });

        const nomesTurmas = turmas.map(t => t.nome);

        // Buscar alunos das turmas
        const alunos = await Aluno.find({ 
            turma: { $in: nomesTurmas },
            ativo: true 
        });

        // Buscar frequências do dia
        const frequencias = await Frequencia.find({
            data: { $gte: date, $lt: new Date(date.getTime() + 24 * 60 * 60 * 1000) },
            aluno: { $in: alunos.map(a => a._id) }
        });

        // Combinar dados
        const resultado = alunos.map(aluno => {
            const freq = frequencias.find(f => 
                f.aluno.toString() === aluno._id.toString()
            );
            return {
                id: aluno._id,
                nome: aluno.nome,
                turma: aluno.turma,
                status: freq ? freq.status : null,
                justificativa: freq ? freq.justificativa : null
            };
        });

        res.json(resultado);
    } catch (error) {
        console.error('Erro ao buscar frequência:', error);
        res.status(500).json({ message: 'Erro ao buscar frequência' });
    }
};

exports.marcarFrequencia = async (req, res) => {
    try {
        const { aluno_id, status, data, justificativa } = req.body;

        // Verificar se o aluno existe
        const aluno = await Aluno.findById(aluno_id);
        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        // Verificar se o aluno está em uma turma do educador
        const turmas = await Turma.find({ 
            educador: req.user._id,
            ativo: true 
        });

        const nomesTurmas = turmas.map(t => t.nome);
        if (!nomesTurmas.includes(aluno.turma)) {
            return res.status(403).json({ 
                message: 'Este aluno não pertence a uma das suas turmas' 
            });
        }

        const date = data ? new Date(data) : new Date();
        date.setHours(0, 0, 0, 0);

        // Buscar ou criar frequência
        let frequencia = await Frequencia.findOne({
            aluno: aluno_id,
            data: { $gte: date, $lt: new Date(date.getTime() + 24 * 60 * 60 * 1000) }
        });

        if (frequencia) {
            frequencia.status = status;
            frequencia.justificativa = justificativa || frequencia.justificativa;
            frequencia.registrado_por = req.user._id;
            await frequencia.save();
        } else {
            frequencia = new Frequencia({
                aluno: aluno_id,
                data: date,
                status,
                justificativa,
                registrado_por: req.user._id
            });
            await frequencia.save();
        }

        res.json({ 
            message: 'Frequência registrada com sucesso', 
            frequencia 
        });

    } catch (error) {
        console.error('Erro ao marcar frequência:', error);
        res.status(500).json({ message: 'Erro ao marcar frequência' });
    }
};