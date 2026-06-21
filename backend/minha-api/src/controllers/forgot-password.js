exports.forgotPassword = async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return res.json({ message: "Se o email existir, receberá instruções." });
    }

    // gerar token etc...
    return res.json({ message: "Email enviado com sucesso." });
};