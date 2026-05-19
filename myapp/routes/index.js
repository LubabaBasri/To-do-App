const express = require('express');
const router = express.Router();

console.log('API Router Index Loaded');

router.get('/test', (req, res) => {
    console.log('Test Route Hit!');
    res.json({ success: true, message: 'API routes are working perfectly!' });
});

const userRoutes = require('./user.route');
const productRoutes = require('./product.route');
const taskRoutes = require('./task.route');
const authRoutes = require('./auth.route');

router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/tasks', taskRoutes);
router.use('/auth', authRoutes);

module.exports = router;