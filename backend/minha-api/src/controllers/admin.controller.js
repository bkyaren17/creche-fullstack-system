// LOGIN ADMIN
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // ⚠️ aqui depois vais ligar ao banco de dados
        if (!email || !password) {
            return res.status(400).json({ message: "Email e password obrigatórios" });
        }

        return res.json({
            message: "Login OK",
            token: "fake-jwt-token-aqui"
        });

    } catch (error) {
        return res.status(500).json({ message: "Erro no login", error: error.message });
    }
};


// CRIAR ADMIN
exports.createAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Campos obrigatórios em falta" });
        }

        return res.json({
            message: "Admin criado com sucesso",
            admin: { name, email }
        });

    } catch (error) {
        return res.status(500).json({ message: "Erro ao criar admin", error: error.message });
    }
};


// DASHBOARD
exports.dashboard = async (req, res) => {
    return res.json({
        message: "Dashboard Admin OK",
        user: req.user || null
    });
};


// LISTAR ADMINS
exports.listAdmins = async (req, res) => {
    return res.json({
        message: "Lista de admins",
        data: []
    });
};


// DESATIVAR ADMIN
exports.deactivateAdmin = async (req, res) => {
    const { id } = req.params;

    return res.json({
        message: `Admin ${id} desativado (simulado)`
    });
};