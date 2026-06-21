const Aluno = require('../models/Aluno');
const Educador = require('../models/Educador'); // ← MUDADO de Professor para Educador
const Turma = require('../models/Turma');
const Pagamento = require('../models/Pagamento');

/* ===================== ESTATÍSTICAS DO DASHBOARD ===================== */
exports.getStats = async (req, res) => {
    try {
        const totalAlunos = await Aluno.countDocuments({ ativo: true });
        const totalEducadores = await Educador.countDocuments({ ativo: true }); // ← MUDADO
        const totalTurmas = await Turma.countDocuments({ ativo: true });

        const pagamentos = await Pagamento.aggregate([
            {
                $group: {
                    _id: '$status',
                    total: { $sum: '$valor' }
                }
            }
        ]);

        let pagos = 0, pendentes = 0, atrasados = 0;
        pagamentos.forEach(p => {
            if (p._id === 'pago') pagos = p.total;
            else if (p._id === 'pendente') pendentes = p.total;
            else if (p._id === 'atrasado') atrasados = p.total;
        });

        return res.json({
            totalAlunos,
            totalEducadores, // ← MUDADO
            totalTurmas,
            pagos,
            pendentes,
            atrasados
        });
    } catch (err) {
        console.error('Erro no dashboard stats:', err);
        return res.status(500).json({
            message: 'Erro ao buscar estatísticas',
            error: err.message
        });
    }
};

/* ===================== ESTATÍSTICAS MENSAIS ===================== */
exports.getMonthlyStats = async (req, res) => {
    try {
        const { mes, ano } = req.query;
        const month = parseInt(mes) || new Date().getMonth() + 1;
        const year = parseInt(ano) || new Date().getFullYear();

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);

        const pagamentos = await Pagamento.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: '$status',
                    total: { $sum: '$valor' }
                }
            }
        ]);

        let pagos = 0, pendentes = 0, atrasados = 0;
        pagamentos.forEach(p => {
            if (p._id === 'pago') pagos = p.total;
            else if (p._id === 'pendente') pendentes = p.total;
            else if (p._id === 'atrasado') atrasados = p.total;
        });

        const totalAlunos = await Aluno.countDocuments({ ativo: true });
        const totalEducadores = await Educador.countDocuments({ ativo: true }); // ← MUDADO

        return res.json({
            mes: month,
            ano: year,
            totalAlunos,
            totalEducadores, // ← MUDADO
            pagamentos: {
                pagos,
                pendentes,
                atrasados
            }
        });
    } catch (err) {
        console.error('Erro no monthly stats:', err);
        return res.status(500).json({
            message: 'Erro ao buscar estatísticas mensais',
            error: err.message
        });
    }
};