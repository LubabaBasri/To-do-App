require('dotenv').config();
const express = require('express');
const app = express();
const db = require('./models');
const cors = require('cors');

app.use(cors());
app.use(express.json());

const logger = require('./middleware/logger.middleware');
app.use(logger);

app.get('/', (req, res) => {
    res.send('Hello World! Server is running with Sequelize.');
});

const routes = require('./routes/index');
app.use('/api', routes);

app.use((req, res) => {
    console.log(`404 Not Found: ${req.method} ${req.url}`);
    res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

db.sequelize.sync({ force: false }).then(() => {
    console.log('Database synced successfully');
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((err) => {
    console.error('Failed to sync database:', err);
});