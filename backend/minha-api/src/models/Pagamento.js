const mongoose = require('mongoose');

const pagamentoSchema = new mongoose.Schema({
    aluno: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Aluno',
        required: true
    },
    valor: {
        type: Number,
        required: true,
        min: 0
    },
    mes: {
        type: String,
        required: true,
        enum: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
    },
    ano: {
        type: Number,
        required: true,
        default: new Date().getFullYear()
    },
    // 🔥 NOVOS CAMPOS
    tipo: {
        type: String,
        enum: ['mensalidade', 'extra'],
        default: 'mensalidade'
    },
    observacao: {
        type: String,
        trim: true,
        default: ''
    },
    status: {
        type: String,
        enum: ['pago', 'pendente', 'atrasado'],
        default: 'pendente'
    },
    data_pagamento: {
        type: Date
    },
    metodo_pagamento: {
        type: String,
        enum: ['dinheiro', 'cartao', 'transferencia', 'outro'],
        default: 'dinheiro'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Pagamento', pagamentoSchema);