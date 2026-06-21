const Aluno = require('../models/Aluno');
const Frequencia = require('../models/Frequencia');
const Pagamento = require('../models/Pagamento');

/* ============================================
   DASHBOARD
============================================ */
exports.getDashboard = async (req, res) => {
    try {
        const userEmail = req.user.email;

        // Buscar alunos do responsável
        const alunos = await Aluno.find({ 
            responsavel: userEmail,
            ativo: true 
        });

        const alunoIds = alunos.map(a => a._id);

        // Frequência de hoje
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const amanha = new Date(hoje);
        amanha.setDate(amanha.getDate() + 1);

        const frequenciasHoje = await Frequencia.find({
            aluno: { $in: alunoIds },
            data: { $gte: hoje, $lt: amanha }
        });

        let presentes = 0, faltas = 0;
        frequenciasHoje.forEach(f => {
            if (f.status === 'presente') presentes++;
            else if (f.status === 'falta') faltas++;
        });

        // Resumo financeiro
        const pagamentos = await Pagamento.find({
            aluno: { $in: alunoIds }
        });

        let totalPagos = 0, totalPendentes = 0;
        pagamentos.forEach(p => {
            if (p.status === 'pago') totalPagos += p.valor;
            else if (p.status === 'pendente' || p.status === 'atrasado') totalPendentes += p.valor;
        });

        res.json({
            totalFilhos: alunos.length,
            presentes,
            faltas,
            totalPagos,
            totalPendentes
        });

    } catch (error) {
        console.error('Erro no dashboard responsável:', error);
        res.status(500).json({ message: 'Erro ao carregar dashboard' });
    }
};

/* ============================================
   FILHOS
============================================ */
exports.getFilhos = async (req, res) => {
    try {
        const userEmail = req.user.email;

        const alunos = await Aluno.find({ 
            responsavel: userEmail,
            ativo: true 
        }).sort({ nome: 1 });

        // Buscar status de frequência de hoje para cada aluno
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const amanha = new Date(hoje);
        amanha.setDate(amanha.getDate() + 1);

        const alunoIds = alunos.map(a => a._id);
        const frequenciasHoje = await Frequencia.find({
            aluno: { $in: alunoIds },
            data: { $gte: hoje, $lt: amanha }
        });

        const resultado = alunos.map(aluno => {
            const freq = frequenciasHoje.find(f => 
                f.aluno.toString() === aluno._id.toString()
            );
            return {
                ...aluno.toObject(),
                status: freq ? freq.status : null,
                justificativa: freq ? freq.justificativa : null
            };
        });

        res.json(resultado);
    } catch (error) {
        console.error('Erro ao buscar filhos:', error);
        res.status(500).json({ message: 'Erro ao buscar filhos' });
    }
};

exports.getFilhoById = async (req, res) => {
    try {
        const { id } = req.params;
        const userEmail = req.user.email;

        const aluno = await Aluno.findOne({ 
            _id: id,
            responsavel: userEmail,
            ativo: true 
        });

        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        res.json(aluno);
    } catch (error) {
        console.error('Erro ao buscar filho:', error);
        res.status(500).json({ message: 'Erro ao buscar filho' });
    }
};

/* ============================================
   FREQUÊNCIA
============================================ */
exports.getFrequencia = async (req, res) => {
    try {
        const { filhoId, mes, ano } = req.query;
        const userEmail = req.user.email;

        // Buscar alunos do responsável
        const query = { 
            responsavel: userEmail,
            ativo: true 
        };
        if (filhoId) query._id = filhoId;

        const alunos = await Aluno.find(query);
        const alunoIds = alunos.map(a => a._id);

        // Buscar frequências
        let filtroData = {};
        if (mes && ano) {
            const startDate = new Date(ano, mes - 1, 1);
            const endDate = new Date(ano, mes, 0);
            filtroData = { $gte: startDate, $lte: endDate };
        }

        const frequencias = await Frequencia.find({
            aluno: { $in: alunoIds },
            ...(Object.keys(filtroData).length > 0 ? { data: filtroData } : {})
        }).populate('aluno', 'nome');

        res.json(frequencias);
    } catch (error) {
        console.error('Erro ao buscar frequência:', error);
        res.status(500).json({ message: 'Erro ao buscar frequência' });
    }
};

/* ============================================
   PAGAMENTOS
============================================ */
exports.getPagamentos = async (req, res) => {
    try {
        const { filhoId, mes, ano } = req.query;
        const userEmail = req.user.email;

        // Buscar alunos do responsável
        const query = { 
            responsavel: userEmail,
            ativo: true 
        };
        if (filhoId) query._id = filhoId;

        const alunos = await Aluno.find(query);
        const alunoIds = alunos.map(a => a._id);

        // Buscar pagamentos
        let filtro = { aluno: { $in: alunoIds } };
        if (mes && ano) {
            filtro.mes = mes;
            filtro.ano = parseInt(ano);
        }

        const pagamentos = await Pagamento.find(filtro)
            .populate('aluno', 'nome')
            .sort({ createdAt: -1 });

        res.json(pagamentos);
    } catch (error) {
        console.error('Erro ao buscar pagamentos:', error);
        res.status(500).json({ message: 'Erro ao buscar pagamentos' });
    }
};