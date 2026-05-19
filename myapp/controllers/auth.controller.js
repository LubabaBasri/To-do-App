const authService = require('../services/auth.service');

const register = async (req, res) => {
    console.log('REGISTER API HIT');
    console.log(req.body);
    try {
        const user = await authService.register(req.body);
        res.status(201).json({
            message: 'User registered successfully',
            user
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};


const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        res.json({
            message: 'Login successful',
            ...result
        });
    } catch (err) {
        res.status(401).json({ error: err.message });
    }
};

module.exports = {
    register,
    login
};
