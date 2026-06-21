const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  senha: {
    type: String,
    required: true
  },
  telefone: {
    type: String,
    trim: true
  },
  foto: {
    type: String,
    default: ''
  },
  tipo: {
    type: String,
    enum: ['admin', 'educador', 'funcionario', 'responsavel', 'secretario'], // ← ADICIONAR 'secretario'
    default: 'responsavel'
  },
  status: {
    type: String,
    enum: ['ativo', 'inativo'],
    default: 'ativo'
  }
}, {
  timestamps: true
});

// 🔥 Hash da senha ANTES de salvar
userSchema.pre('save', async function(next) {
  if (!this.isModified('senha')) return next();
  
  try {
    console.log('🔐 Fazendo hash da senha...');
    const salt = await bcrypt.genSalt(10);
    this.senha = await bcrypt.hash(this.senha, salt);
    console.log('✅ Hash gerado:', this.senha);
    next();
  } catch (error) {
    console.error('❌ Erro ao fazer hash:', error);
    next(error);
  }
});

// Método para comparar senhas
userSchema.methods.comparePassword = async function(senha) {
  console.log('🔍 Comparando senha...');
  console.log('📌 Senha fornecida:', senha);
  console.log('📌 Hash salvo:', this.senha);
  const result = await bcrypt.compare(senha, this.senha);
  console.log(`📌 Resultado: ${result ? '✅ VÁLIDA' : '❌ INVÁLIDA'}`);
  return result;
};

module.exports = mongoose.model('User', userSchema);