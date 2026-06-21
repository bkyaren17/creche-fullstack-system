const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({

    nome: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },

    senha: {
        type: String,
        required: true
    },

    role: {
        type: String,
        default: 'admin'
    },

    status: {
        type: String,
        enum: ['ativo', 'inativo'],
        default: 'ativo'
    }

}, { timestamps: true });

/* 🔐 HASH DA SENHA AUTOMÁTICO */
adminSchema.pre('save', async function (next) {
    if (!this.isModified('senha')) return next();

    this.senha = await bcrypt.hash(this.senha, 10);
    next();
});

/* 🔍 comparar senha */
adminSchema.methods.comparePassword = async function (senha) {
    return await bcrypt.compare(senha, this.senha);
};

module.exports = mongoose.model('Admin', adminSchema);