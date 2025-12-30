const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Importar Rotas
const customersRoutes = require('./routes/customers');
const inventoryRoutes = require('./routes/inventory');
const serviceCatalogRoutes = require('./routes/serviceCatalog');
const salesRoutes = require('./routes/sales');
const maintenanceRoutes = require('./routes/maintenance');
const serviceOrdersRoutes = require('./routes/serviceOrders');
const appointmentsRoutes = require('./routes/appointments');
const expensesRoutes = require('./routes/expenses');
const quotesRoutes = require('./routes/quotes');
const dashboardRoutes = require('./routes/dashboard');

// Usar Rotas
app.use('/api/customers', customersRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/services', serviceCatalogRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/service-orders', serviceOrdersRoutes);
app.use('/api/schedule', appointmentsRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/quotes', quotesRoutes);
app.use('/api/dashboard', dashboardRoutes);
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Rota Base
app.get('/', (req, res) => {
    res.send('API MotoMaster Pro rodando!');
});

// Iniciar Servidor
app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});
