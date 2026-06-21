const Aluno = require('../models/Aluno');
const User = require('../models/User');
const Educador = require('../models/Educador');
const Turma = require('../models/Turma');
const Pagamento = require('../models/Pagamento');
const Frequencia = require('../models/Frequencia');

/* ============================================
   DASHBOARD
============================================ */
exports.getDashboard = async (req, res) => {
    try {
        const totalAlunos = await Aluno.countDocuments({ ativo: true });
        const totalResponsaveis = await User.countDocuments({ tipo: 'responsavel', status: 'ativo' });
        const totalEducadores = await Educador.countDocuments({ ativo: true });
        const totalTurmas = await Turma.countDocuments({ ativo: true });

        // Pagamentos pendentes do mês
        const hoje = new Date();
        const mesAtual = hoje.toLocaleString('pt-BR', { month: 'long' });
        const anoAtual = hoje.getFullYear();

        const pagamentosPendentes = await Pagamento.aggregate([
            {
                $match: {
                    mes: mesAtual,
                    ano: anoAtual,
                    status: { $in: ['pendente', 'atrasado'] }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$valor' },
                    count: { $sum: 1 }
                }
            }
        ]);

        // Últimos 5 alunos cadastrados
        const ultimosAlunos = await Aluno.find({ ativo: true })
            .sort({ createdAt: -1 })
            .limit(5);

        // Frequência do dia
        const hojeInicio = new Date();
        hojeInicio.setHours(0, 0, 0, 0);
        const hojeFim = new Date();
        hojeFim.setHours(23, 59, 59, 999);

        const frequenciaHoje = await Frequencia.countDocuments({
            data: { $gte: hojeInicio, $lte: hojeFim }
        });

        res.json({
            totalAlunos,
            totalResponsaveis,
            totalEducadores,
            totalTurmas,
            pagamentosPendentes: {
                total: pagamentosPendentes[0]?.total || 0,
                count: pagamentosPendentes[0]?.count || 0
            },
            ultimosAlunos: ultimosAlunos.map(a => ({
                id: a._id,
                nome: a.nome,
                turma: a.turma,
                dataCadastro: a.createdAt
            })),
            frequenciaHoje,
            dataAtual: new Date().toISOString()
        });

    } catch (error) {
        console.error('Erro no dashboard secretário:', error);
        res.status(500).json({ message: 'Erro ao carregar dashboard' });
    }
};

/* ============================================
   ALUNOS
============================================ */
exports.getAlunos = async (req, res) => {
    try {
        const alunos = await Aluno.find({ ativo: true }).sort({ nome: 1 });
        res.json(alunos);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar alunos' });
    }
};

exports.createAluno = async (req, res) => {
    try {
        const { nome, data_nascimento, turma, responsavel, contato } = req.body;
        const aluno = new Aluno({ nome, data_nascimento, turma, responsavel, contato });
        await aluno.save();
        res.status(201).json(aluno);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao criar aluno' });
    }
};

exports.updateAluno = async (req, res) => {
    try {
        const { nome, data_nascimento, turma, responsavel, contato, ativo } = req.body;
        const aluno = await Aluno.findByIdAndUpdate(
            req.params.id,
            { nome, data_nascimento, turma, responsavel, contato, ativo },
            { new: true }
        );
        if (!aluno) return res.status(404).json({ message: 'Aluno não encontrado' });
        res.json(aluno);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao atualizar aluno' });
    }
};

exports.deleteAluno = async (req, res) => {
    try {
        const aluno = await Aluno.findByIdAndUpdate(req.params.id, { ativo: false }, { new: true });
        if (!aluno) return res.status(404).json({ message: 'Aluno não encontrado' });
        res.json({ message: 'Aluno removido com sucesso' });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao remover aluno' });
    }
};

/* ============================================
   RESPONSÁVEIS
============================================ */
exports.getResponsaveis = async (req, res) => {
    try {
        const responsaveis = await User.find({ tipo: 'responsavel', status: 'ativo' })
            .select('-senha')
            .sort({ nome: 1 });
        res.json(responsaveis);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar responsáveis' });
    }
};

exports.createResponsavel = async (req, res) => {
    try {
        const { nome, email, senha, telefone } = req.body;
        const responsavel = new User({
            nome,
            email,
            senha,
            tipo: 'responsavel',
            status: 'ativo',
            telefone
        });
        await responsavel.save();
        res.status(201).json({ message: 'Responsável criado com sucesso' });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao criar responsável' });
    }
};

exports.updateResponsavel = async (req, res) => {
    try {
        const { nome, email, telefone, status } = req.body;
        const responsavel = await User.findByIdAndUpdate(
            req.params.id,
            { nome, email, telefone, status },
            { new: true }
        ).select('-senha');
        if (!responsavel) return res.status(404).json({ message: 'Responsável não encontrado' });
        res.json(responsavel);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao atualizar responsável' });
    }
};

exports.deleteResponsavel = async (req, res) => {
    try {
        const responsavel = await User.findByIdAndUpdate(req.params.id, { status: 'inativo' }, { new: true });
        if (!responsavel) return res.status(404).json({ message: 'Responsável não encontrado' });
        res.json({ message: 'Responsável removido com sucesso' });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao remover responsável' });
    }
};

/* ============================================
   EDUCADORES
============================================ */
exports.getEducadores = async (req, res) => {
    try {
        const educadores = await Educador.find({ ativo: true }).sort({ nome: 1 });
        res.json(educadores);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar educadores' });
    }
};

exports.createEducador = async (req, res) => {
    try {
        const { nome, email, funcao, telefone } = req.body;
        const educador = new Educador({ nome, email, funcao, telefone });
        await educador.save();
        res.status(201).json(educador);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao criar educador' });
    }
};

exports.updateEducador = async (req, res) => {
    try {
        const { nome, email, funcao, telefone, ativo } = req.body;
        const educador = await Educador.findByIdAndUpdate(
            req.params.id,
            { nome, email, funcao, telefone, ativo },
            { new: true }
        );
        if (!educador) return res.status(404).json({ message: 'Educador não encontrado' });
        res.json(educador);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao atualizar educador' });
    }
};

exports.deleteEducador = async (req, res) => {
    try {
        const educador = await Educador.findByIdAndUpdate(req.params.id, { ativo: false }, { new: true });
        if (!educador) return res.status(404).json({ message: 'Educador não encontrado' });
        res.json({ message: 'Educador removido com sucesso' });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao remover educador' });
    }
};

/* ============================================
   TURMAS
============================================ */
exports.getTurmas = async (req, res) => {
    try {
        const turmas = await Turma.find({ ativo: true })
            .populate('educador', 'nome')
            .populate('alunos', 'nome');
        res.json(turmas);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar turmas' });
    }
};

exports.createTurma = async (req, res) => {
    try {
        const { nome, descricao, educador, capacidade, sala, horario } = req.body;
        const turma = new Turma({ nome, descricao, educador, capacidade, sala, horario });
        await turma.save();
        res.status(201).json(turma);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao criar turma' });
    }
};

exports.updateTurma = async (req, res) => {
    try {
        const { nome, descricao, educador, capacidade, sala, horario, ativo } = req.body;
        const turma = await Turma.findByIdAndUpdate(
            req.params.id,
            { nome, descricao, educador, capacidade, sala, horario, ativo },
            { new: true }
        );
        if (!turma) return res.status(404).json({ message: 'Turma não encontrada' });
        res.json(turma);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao atualizar turma' });
    }
};

exports.deleteTurma = async (req, res) => {
    try {
        const turma = await Turma.findByIdAndUpdate(req.params.id, { ativo: false }, { new: true });
        if (!turma) return res.status(404).json({ message: 'Turma não encontrada' });
        res.json({ message: 'Turma removida com sucesso' });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao remover turma' });
    }
};

/* ============================================
   FREQUÊNCIA
============================================ */
exports.getFrequencia = async (req, res) => {
    try {
        const { data } = req.query;
        const date = data ? new Date(data) : new Date();
        date.setHours(0, 0, 0, 0);

        const alunos = await Aluno.find({ ativo: true });
        const frequencias = await Frequencia.find({
            data: { $gte: date, $lt: new Date(date.getTime() + 24 * 60 * 60 * 1000) }
        });

        const resultado = alunos.map(aluno => {
            const freq = frequencias.find(f => f.aluno.toString() === aluno._id.toString());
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
        res.status(500).json({ message: 'Erro ao buscar frequência' });
    }
};

exports.marcarFrequencia = async (req, res) => {
    try {
        const { aluno_id, status, data, justificativa } = req.body;
        const date = data ? new Date(data) : new Date();
        date.setHours(0, 0, 0, 0);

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

        res.json({ message: 'Frequência registrada com sucesso', frequencia });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao marcar frequência' });
    }
};

/* ============================================
   FINANCEIRO
============================================ */
exports.getResumoFinanceiro = async (req, res) => {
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

        res.json({
            pagos: pagos[0]?.total || 0,
            pendentes: pendentes[0]?.total || 0,
            atrasados: atrasados[0]?.total || 0
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar resumo financeiro' });
    }
};

exports.getPagamentos = async (req, res) => {
    try {
        const pagamentos = await Pagamento.find()
            .populate('aluno', 'nome turma')
            .sort({ createdAt: -1 });
        res.json(pagamentos);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar pagamentos' });
    }
};

exports.createPagamento = async (req, res) => {
    try {
        const { aluno_id, valor, mes, ano, status, tipo, observacao } = req.body;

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
            tipo: tipo || 'mensalidade',
            observacao: observacao || ''
        });

        if (status === 'pago') {
            pagamento.data_pagamento = new Date();
        }

        await pagamento.save();
        await pagamento.populate('aluno', 'nome turma');
        res.status(201).json(pagamento);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao criar pagamento' });
    }
};

exports.updatePagamento = async (req, res) => {
    try {
        const { status, valor, mes, ano, tipo, observacao } = req.body;
        const pagamento = await Pagamento.findById(req.params.id);
        if (!pagamento) return res.status(404).json({ message: 'Pagamento não encontrado' });

        pagamento.status = status || pagamento.status;
        pagamento.valor = valor || pagamento.valor;
        pagamento.mes = mes || pagamento.mes;
        pagamento.ano = ano || pagamento.ano;
        pagamento.tipo = tipo || pagamento.tipo;
        pagamento.observacao = observacao !== undefined ? observacao : pagamento.observacao;

        if (status === 'pago' && !pagamento.data_pagamento) {
            pagamento.data_pagamento = new Date();
        }

        await pagamento.save();
        await pagamento.populate('aluno', 'nome turma');
        res.json(pagamento);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao atualizar pagamento' });
    }
};

exports.deletePagamento = async (req, res) => {
    try {
        const pagamento = await Pagamento.findByIdAndDelete(req.params.id);
        if (!pagamento) return res.status(404).json({ message: 'Pagamento não encontrado' });
        res.json({ message: 'Pagamento removido com sucesso' });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao remover pagamento' });
    }
};

/* ============================================
   MENSALIDADES
============================================ */
exports.getMensalidades = async (req, res) => {
    try {
        const { mes, ano } = req.query;
        const filtro = { tipo: 'mensalidade' };
        if (mes) filtro.mes = mes;
        if (ano) filtro.ano = parseInt(ano);

        const mensalidades = await Pagamento.find(filtro)
            .populate('aluno', 'nome turma')
            .sort({ createdAt: -1 });
        res.json(mensalidades);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar mensalidades' });
    }
};

exports.createMensalidade = async (req, res) => {
    try {
        const { aluno_id, valor, mes, ano, status } = req.body;

        const aluno = await Aluno.findById(aluno_id);
        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        const mensalidade = new Pagamento({
            aluno: aluno_id,
            valor,
            mes,
            ano: ano || new Date().getFullYear(),
            status: status || 'pendente',
            tipo: 'mensalidade'
        });

        if (status === 'pago') {
            mensalidade.data_pagamento = new Date();
        }

        await mensalidade.save();
        await mensalidade.populate('aluno', 'nome turma');
        res.status(201).json(mensalidade);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao criar mensalidade' });
    }
};

exports.updateMensalidade = async (req, res) => {
    try {
        const { status, valor, mes, ano } = req.body;
        const mensalidade = await Pagamento.findById(req.params.id);
        if (!mensalidade) return res.status(404).json({ message: 'Mensalidade não encontrada' });

        mensalidade.status = status || mensalidade.status;
        mensalidade.valor = valor || mensalidade.valor;
        mensalidade.mes = mes || mensalidade.mes;
        mensalidade.ano = ano || mensalidade.ano;

        if (status === 'pago' && !mensalidade.data_pagamento) {
            mensalidade.data_pagamento = new Date();
        }

        await mensalidade.save();
        await mensalidade.populate('aluno', 'nome turma');
        res.json(mensalidade);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao atualizar mensalidade' });
    }
};

/* ============================================
   RELATÓRIOS
============================================ */
exports.relatorioAlunos = async (req, res) => {
    try {
        const { turma } = req.query;
        const filtro = { ativo: true };
        if (turma) filtro.turma = turma;

        const alunos = await Aluno.find(filtro)
            .populate('responsavel', 'nome email telefone')
            .sort({ nome: 1 });

        res.json({
            total: alunos.length,
            alunos,
            geradoEm: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao gerar relatório de alunos' });
    }
};

exports.relatorioFinanceiro = async (req, res) => {
    try {
        const { mes, ano } = req.query;
        const filtro = {};
        if (mes) filtro.mes = mes;
        if (ano) filtro.ano = parseInt(ano);

        const pagamentos = await Pagamento.find(filtro)
            .populate('aluno', 'nome turma')
            .sort({ createdAt: -1 });

        const totalPago = pagamentos.filter(p => p.status === 'pago').reduce((acc, p) => acc + p.valor, 0);
        const totalPendente = pagamentos.filter(p => p.status === 'pendente').reduce((acc, p) => acc + p.valor, 0);
        const totalAtrasado = pagamentos.filter(p => p.status === 'atrasado').reduce((acc, p) => acc + p.valor, 0);

        res.json({
            totalPago,
            totalPendente,
            totalAtrasado,
            totalGeral: totalPago + totalPendente + totalAtrasado,
            pagamentos,
            geradoEm: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao gerar relatório financeiro' });
    }
};

exports.relatorioFrequencia = async (req, res) => {
    try {
        const { mes, ano } = req.query;
        const startDate = new Date(ano, mes - 1, 1);
        const endDate = new Date(ano, mes, 0);

        const frequencias = await Frequencia.find({
            data: { $gte: startDate, $lte: endDate }
        }).populate('aluno', 'nome turma');

        const presentes = frequencias.filter(f => f.status === 'presente').length;
        const faltas = frequencias.filter(f => f.status === 'falta').length;
        const atrasos = frequencias.filter(f => f.status === 'atraso').length;

        res.json({
            mes,
            ano,
            presentes,
            faltas,
            atrasos,
            total: frequencias.length,
            frequencias,
            geradoEm: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao gerar relatório de frequência' });
    }
};