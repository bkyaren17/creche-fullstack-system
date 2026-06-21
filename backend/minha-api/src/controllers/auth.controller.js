const User = require('../models/User');
const jwt = require('jsonwebtoken');

/* ===================== LOGIN ===================== */
exports.login = async (req, res) => {
    const { email, senha } = req.body;

    try {
        console.log('🔐 Tentando login:', email);

        const user = await User.findOne({ email });

        if (!user) {
            console.log('❌ Usuário não encontrado:', email);
            return res.status(401).json({ message: 'Usuário não encontrado' });
        }

        console.log('✅ Usuário encontrado:', user.email);

        if (user.status === 'inativo') {
            return res.status(403).json({ message: 'Usuário inativo' });
        }

        // 🔥 USAR O MÉTODO DO MODELO
        const valid = await user.comparePassword(senha);

        if (!valid) {
            return res.status(401).json({ message: 'Senha inválida' });
        }

        const token = jwt.sign(
            { id: user._id, tipo: user.tipo },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const userData = user.toObject();
        delete userData.senha;

        return res.json({
            token,
            user: userData
        });

    } catch (err) {
        console.error('❌ Erro no login:', err);
        return res.status(500).json({
            message: 'Erro no servidor',
            error: err.message
        });
    }
};

/* ===================== REGISTER ===================== */
exports.register = async (req, res) => {
    const { nome, email, senha, tipo } = req.body;

    try {
        console.log('📝 Tentando registrar:', email);

        const exists = await User.findOne({ email });

        if (exists) {
            return res.status(400).json({
                message: 'Email já cadastrado'
            });
        }

        // 🔥 NÃO FAZER HASH AQUI - O pre('save') vai fazer
        const user = new User({
            nome,
            email,
            senha, // ← Senha em texto puro, o pre('save') vai hashear
            tipo: tipo || 'responsavel',
            status: 'ativo'
        });

        await user.save();
        console.log('✅ Usuário criado com sucesso:', email);

        return res.status(201).json({
            message: 'Usuário criado com sucesso'
        });

    } catch (err) {
        console.error('❌ Erro no registro:', err);
        return res.status(500).json({
            message: 'Erro no servidor',
            error: err.message
        });
    }
};

/* ===================== FORGOT PASSWORD ===================== */
exports.forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'Email não encontrado' });
        }

        return res.json({
            message: `Instruções de recuperação enviadas para ${email}`
        });

    } catch (err) {
        console.error('❌ Erro no forgot password:', err);
        return res.status(500).json({
            message: 'Erro no servidor',
            error: err.message
        });
    }
};