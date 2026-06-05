require('dotenv').config();
const express = require('express');
const cors = require('cors');

const productsRouter = require('./routes/products');
const ordersRouter  = require('./routes/orders');
const wompiRouter   = require('./routes/wompi');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5174' }));
app.use(express.json());

app.use('/api/products', productsRouter);
app.use('/api/orders',   ordersRouter);
app.use('/api/wompi',    wompiRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
