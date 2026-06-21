const Pagamento = require('../models/Pagamento');
const Aluno = require('../models/Aluno');

/* ===================== RESUMO FINANCEIRO ===================== */
exports.resumo = async (req, res) => {
    try {
        const pagos = await Pagamento.aggregate([
            { $match: { status: 'pago' } },
            { $group: { _id: null, total: { $sum: '$valor' } } }
        ]);

        const pendentes = await Pagamento.aggregate([
            { $match: { status: 'pendente' } },
            { $group: { _id: null, total: { $sum: '$valor' } } }
        ]);

        const atrasados = await Pagamento.aggregate([
            { $match: { status: 'atrasado' } },
            { $group: { _id: null, total: { $sum: '$valor' } } }
        ]);

        return res.json({
            pagos: pagos[0]?.total || 0,
            pendentes: pendentes[0]?.total || 0,
            atrasados: atrasados[0]?.total || 0
        });
    } catch (err) {
        return res.status(500).json({
            message: 'Erro ao buscar resumo financeiro',
            error: err.message
        });
    }
};

/* ===================== LISTAR PAGAMENTOS ===================== */
exports.listar = async (req, res) => {
    try {
        // 🔥 ADICIONAR FILTROS
        const { tipo, status, mes, ano } = req.query;
        let filtro = {};

        if (tipo) filtro.tipo = tipo;
        if (status) filtro.status = status;
        if (mes) filtro.mes = mes;
        if (ano) filtro.ano = parseInt(ano);

        const pagamentos = await Pagamento.find(filtro)
            .populate('aluno', 'nome turma')
            .sort({ createdAt: -1 });
        return res.json(pagamentos);
    } catch (err) {
        return res.status(500).json({
            message: 'Erro ao listar pagamentos',
            error: err.message
        });
    }
};

/* ===================== CRIAR PAGAMENTO ===================== */
exports.criar = async (req, res) => {
    try {
        const { 
            aluno_id, 
            valor, 
            mes, 
            ano, 
            status, 
            metodo_pagamento, 
            observacao,
            tipo  // 🔥 NOVO
        } = req.body;

        const aluno = await Aluno.findById(aluno_id);
        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        const pagamento = new Pagamento({
            aluno: aluno_id,
            valor,
            mes,
            ano: ano || new Date().getFullYear(),
            status: status || 'pendente',
            metodo_pagamento: metodo_pagamento || 'dinheiro',
            observacao: observacao || '',
            tipo: tipo || 'mensalidade',  // 🔥 NOVO
            data_pagamento: status === 'pago' ? new Date() : null
        });

        await pagamento.save();
        
        // 🔥 POPULAR O ALUNO ANTES DE RETORNAR
        await pagamento.populate('aluno', 'nome turma');
        
        return res.status(201).json(pagamento);
    } catch (err) {
        return res.status(500).json({
            message: 'Erro ao criar pagamento',
            error: err.message
        });
    }
};

/* ===================== ATUALIZAR PAGAMENTO ===================== */
exports.atualizar = async (req, res) => {
    try {
        const { 
            status, 
            valor, 
            mes, 
            ano, 
            metodo_pagamento, 
            observacao,
            tipo  // 🔥 NOVO
        } = req.body;

        const pagamento = await Pagamento.findById(req.params.id);
        if (!pagamento) {
            return res.status(404).json({ message: 'Pagamento não encontrado' });
        }

        pagamento.status = status || pagamento.status;
        pagamento.valor = valor || pagamento.valor;
        pagamento.mes = mes || pagamento.mes;
        pagamento.ano = ano || pagamento.ano;
        pagamento.metodo_pagamento = metodo_pagamento || pagamento.metodo_pagamento;
        pagamento.observacao = observacao !== undefined ? observacao : pagamento.observacao;
        pagamento.tipo = tipo || pagamento.tipo;  // 🔥 NOVO

        if (status === 'pago' && !pagamento.data_pagamento) {
            pagamento.data_pagamento = new Date();
        }

        await pagamento.save();
        await pagamento.populate('aluno', 'nome turma');
        
        return res.json(pagamento);
    } catch (err) {
        return res.status(500).json({
            message: 'Erro ao atualizar pagamento',
            error: err.message
        });
    }
};

/* ===================== DELETAR PAGAMENTO ===================== */
exports.deletar = async (req, res) => {
    try {
        const pagamento = await Pagamento.findByIdAndDelete(req.params.id);
        if (!pagamento) {
            return res.status(404).json({ message: 'Pagamento não encontrado' });
        }
        return res.json({ message: 'Pagamento deletado com sucesso' });
    } catch (err) {
        return res.status(500).json({
            message: 'Erro ao deletar pagamento',
            error: err.message
        });
    }
};

/* ===================== BUSCAR POR ALUNO ===================== */
exports.getByAluno = async (req, res) => {
    try {
        const { alunoId } = req.params;
        const pagamentos = await Pagamento.find({ aluno: alunoId })
            .sort({ createdAt: -1 });
        return res.json(pagamentos);
    } catch (err) {
        return res.status(500).json({
            message: 'Erro ao buscar pagamentos do aluno',
            error: err.message
        });
    }
};

/* ===================== ESTATÍSTICAS POR TIPO ===================== */
exports.getStatsByType = async (req, res) => {
    try {
        const stats = await Pagamento.aggregate([
            {
                $group: {
                    _id: {
                        tipo: '$tipo',
                        status: '$status'
                    },
                    total: { $sum: '$valor' },
                    count: { $sum: 1 }
                }
            }
        ]);

        const resultado = {
            mensalidade: { pago: 0, pendente: 0, atrasado: 0 },
            extra: { pago: 0, pendente: 0, atrasado: 0 }
        };

        stats.forEach(item => {
            const tipo = item._id.tipo || 'mensalidade';
            const status = item._id.status || 'pendente';
            resultado[tipo][status] = item.total;
        });

        return res.json(resultado);
    } catch (err) {
        return res.status(500).json({
            message: 'Erro ao buscar estatísticas',
            error: err.message
        });
    }
};