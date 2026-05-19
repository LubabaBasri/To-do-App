const { User } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (userData) => {
    if (!userData.email) {
        throw new Error('Email is required');
    }
    const normalizedEmail = userData.email.toLowerCase().trim();

    const existingUser = await User.findOne({ where: { email: normalizedEmail } });
    if (existingUser) {
        throw new Error('User already exists with this email');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    try {
        const newUser = await User.create({
            ...userData,
            email: normalizedEmail,
            password: hashedPassword
        });

        const { password, ...userWithoutPassword } = newUser.toJSON();
        return userWithoutPassword;
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            const field = err.errors[0]?.path;
            if (field === 'username') {
                throw new Error(`Name "${userData.username}" is already taken. Please try a different name.`);
            }
            if (field === 'email') {
                throw new Error(`Email "${normalizedEmail}" is already registered. Please sign in instead.`);
            }
        }
        throw err;
    }
};

const  login = async (email, password) => {
    if (!email) {
        throw new Error('Email is required');
    }
    const normalizedEmail = email.toLowerCase().trim();
    console.log(`[AuthService.login] Login attempt received for email: "${normalizedEmail}"`);

    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
        console.warn(`[AuthService.login] Authentication failed: No user found with email "${normalizedEmail}"`);
        throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        console.warn(`[AuthService.login] Authentication failed: Incorrect password for user "${normalizedEmail}"`);
        throw new Error('Invalid email or password');
    }

    console.log(`[AuthService.login] Authentication successful for user: "${normalizedEmail}"`);

    const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );

    return {
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        },
        token
    };
};

module.exports = {
    register,
    login
};
