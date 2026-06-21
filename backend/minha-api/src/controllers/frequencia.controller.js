const Frequencia = require('../models/Frequencia');
const Aluno = require('../models/Aluno');

/* ===================== BUSCAR POR DATA ===================== */
exports.getByDate = async (req, res) => {
    try {
        const { data } = req.query;
        const date = data ? new Date(data) : new Date();
        date.setHours(0, 0, 0, 0);

        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);

        const frequencias = await Frequencia.find({
            data: { $gte: date, $lt: nextDay }
        }).populate('aluno', 'nome Turma');

        const alunos = await Aluno.find({ ativo: true });

        const resultado = alunos.map(aluno => {
            const freq = frequencias.find(f => 
                f.aluno._id.toString() === aluno._id.toString()
            );
            return {
                id: aluno._id,
                nome: aluno.nome,
                Turma: aluno.Turma,
                status: freq ? freq.status : null,
                justificativa: freq ? freq.justificativa : null
            };
        });

        return res.json(resultado);
    } catch (err) {
        console.error('Erro ao buscar frequências:', err);
        return res.status(500).json({
            message: 'Erro ao buscar frequências',
            error: err.message
        });
    }
};

/* ===================== MARCAR FREQUÊNCIA ===================== */
exports.marcar = async (req, res) => {
    try {
        const { aluno_id, status, data, justificativa } = req.body;

        if (!aluno_id || !status) {
            return res.status(400).json({
                message: 'Aluno e status são obrigatórios'
            });
        }

        const aluno = await Aluno.findById(aluno_id);
        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        const date = data ? new Date(data) : new Date();
        date.setHours(0, 0, 0, 0);

        let frequencia = await Frequencia.findOne({
            aluno: aluno_id,
            data: {
                $gte: date,
                $lt: new Date(date.getTime() + 24 * 60 * 60 * 1000)
            }
        });

        if (frequencia) {
            frequencia.status = status;
            frequencia.justificativa = justificativa || frequencia.justificativa;
            frequencia.registrado_por = req.user?._id;
            await frequencia.save();
        } else {
            frequencia = new Frequencia({
                aluno: aluno_id,
                data: date,
                status,
                justificativa,
                registrado_por: req.user?._id
            });
            await frequencia.save();
        }

        return res.json({
            message: 'Frequência registrada com sucesso',
            frequencia
        });
    } catch (err) {
        console.error('Erro ao marcar frequência:', err);
        return res.status(500).json({
            message: 'Erro ao marcar frequência',
            error: err.message
        });
    }
};

/* ===================== BUSCAR FREQUÊNCIA POR ALUNO ===================== */
exports.getByAluno = async (req, res) => {
    try {
        const { alunoId } = req.params;
        const { mes, ano } = req.query;

        let query = { aluno: alunoId };

        if (mes && ano) {
            const startDate = new Date(ano, mes - 1, 1);
            const endDate = new Date(ano, mes, 0);
            query.data = { $gte: startDate, $lte: endDate };
        }

        const frequencias = await Frequencia.find(query)
            .sort({ data: -1 })
            .populate('registrado_por', 'nome');

        return res.json(frequencias);
    } catch (err) {
        console.error('Erro ao buscar frequências do aluno:', err);
        return res.status(500).json({
            message: 'Erro ao buscar frequências do aluno',
            error: err.message
        });
    }
};

/* ===================== ESTATÍSTICAS DE FREQUÊNCIA ===================== */
exports.getStats = async (req, res) => {
    try {
        const { alunoId, mes, ano } = req.query;

        let match = {};

        if (alunoId) match.aluno = alunoId;

        if (mes && ano) {
            const startDate = new Date(ano, mes - 1, 1);
            const endDate = new Date(ano, mes, 0);
            match.data = { $gte: startDate, $lte: endDate };
        }

        const stats = await Frequencia.aggregate([
            { $match: match },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const result = {
            presente: 0,
            falta: 0,
            atraso: 0,
            total: 0
        };

        stats.forEach(stat => {
            if (stat._id === 'presente') result.presente = stat.count;
            else if (stat._id === 'falta') result.falta = stat.count;
            else if (stat._id === 'atraso') result.atraso = stat.count;
            result.total += stat.count;
        });

        return res.json(result);
    } catch (err) {
        console.error('Erro ao buscar estatísticas de frequência:', err);
        return res.status(500).json({
            message: 'Erro ao buscar estatísticas de frequência',
            error: err.message
        });
    }
};