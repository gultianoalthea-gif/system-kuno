const express = require('express');
const cors = require('cors');
const path = require('path');
const localtunnel = require('localtunnel');
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const users = [
    { id: 'u1', name: 'Admin One', email: 'gultianoalthea@gmail.com', password: 'Theaangel02', role: 'admin' },
    { id: 'u2', name: 'Merchant One', email: 'merchant@sys.com', password: 'merchant123', role: 'merchant' },
    { id: 'u3', name: 'Employee One', email: 'employee@sys.com', password: 'employee123', role: 'employee' }
];

const merchants = [
    { id: 'm1', name: 'ABC Supplies', email: 'abc@suppliers.com', phone: '555-0101', type: 'supplier' }
];

const employees = [
    { id: 'e1', name: 'Retail Employee', email: 'buyer@client.com', phone: '555-0202' }
];

const products = [
    { id: 'p1', name: 'Widget A', category: 'Gadgets', description: 'High-demand gadget', unitPrice: 75, quantity: 120, createdAt: '2026-05-01' },
    { id: 'p2', name: 'Part B', category: 'Supplies', description: 'Essential part', unitPrice: 50, quantity: 80, createdAt: '2026-05-02' },
    { id: 'p3', name: 'Accessory C', category: 'Accessories', description: 'Customer favorite', unitPrice: 30, quantity: 200, createdAt: '2026-05-03' }
];

const deliveries = [
    { id: 'd1', productId: 'p1', quantity: 20, status: 'pending', eta: '2026-06-08', destination: 'Warehouse 1', assignedTo: 'Merchant One', createdAt: '2026-06-01' },
    { id: 'd2', productId: 'p2', quantity: 10, status: 'shipped', eta: '2026-06-06', destination: 'Shop Center', assignedTo: 'Merchant One', createdAt: '2026-06-02' }
];

const sales = [
    { id: 's1', productId: 'p1', quantity: 5, amount: 375, customerId: 'e1', date: '2026-06-02', notes: 'Retail sale' }
];

const expenses = [
    { id: 'e1', category: 'Logistics', amount: 80, date: '2026-06-02', notes: 'Delivery fuel and freight' }
];

const sessions = {};

function generateId(prefix) {
    return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function findUserByToken(token) {
    const userId = sessions[token];
    return users.find((user) => user.id === userId);
}

function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '').trim();
    const user = findUserByToken(token);
    if (!user) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    req.user = user;
    next();
}

function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Forbidden: insufficient role' });
        }
        next();
    };
}

function getDashboardData() {
    const totalStock = products.reduce((sum, item) => sum + item.quantity, 0);
    const stockValue = products.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const totalSales = sales.reduce((sum, sale) => sum + sale.amount, 0);
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const profit = totalSales - totalExpenses;
    const deliverySummary = deliveries.reduce((summary, delivery) => {
        summary[delivery.status] = (summary[delivery.status] || 0) + 1;
        return summary;
    }, {});
    return {
        totalStock,
        stockValue,
        totalSales,
        totalExpenses,
        profit,
        deliverySummary,
        products: products.slice(0, 6),
        recentSales: sales.slice(-5).reverse(),
        recentExpenses: expenses.slice(-5).reverse(),
        recentDeliveries: deliveries.slice(-5).reverse()
    };
}

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = generateId('token');
    sessions[token] = user.id;
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.post('/api/signup', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (users.find((u) => u.email === email)) {
        return res.status(400).json({ error: 'Email is already registered' });
    }
    const user = { id: generateId('u'), name, email, password, role: 'employee' };
    users.push(user);
    employees.push({ id: generateId('e'), name, email, phone: '' });
    res.status(201).json({ message: 'Account created successfully', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.get('/api/me', requireAuth, (req, res) => {
    const { id, name, email, role } = req.user;
    res.json({ id, name, email, role });
});

app.get('/api/dashboard', requireAuth, (req, res) => {
    res.json(getDashboardData());
});

app.get('/api/products', requireAuth, (req, res) => {
    const { category, start, end } = req.query;
    let result = products.slice();
    if (category) {
        result = result.filter((p) => p.category.toLowerCase().includes(category.toLowerCase()));
    }
    if (start) {
        result = result.filter((p) => new Date(p.createdAt) >= new Date(start));
    }
    if (end) {
        result = result.filter((p) => new Date(p.createdAt) <= new Date(end));
    }
    res.json(result);
});

app.post('/api/products', requireAuth, requireRole('admin', 'merchant'), (req, res) => {
    const { name, category, description, unitPrice, quantity } = req.body;
    const product = {
        id: generateId('p'),
        name,
        category,
        description,
        unitPrice: Number(unitPrice) || 0,
        quantity: Number(quantity) || 0,
        createdAt: new Date().toISOString().slice(0, 10)
    };
    products.push(product);
    res.json(product);
});

app.put('/api/products/:id', requireAuth, requireRole('admin', 'merchant'), (req, res) => {
    const product = products.find((item) => item.id === req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const { name, category, description, unitPrice, quantity } = req.body;
    if (name) product.name = name;
    if (category) product.category = category;
    if (description) product.description = description;
    if (unitPrice !== undefined) product.unitPrice = Number(unitPrice);
    if (quantity !== undefined) product.quantity = Number(quantity);
    res.json(product);
});

app.delete('/api/products/:id', requireAuth, requireRole('admin', 'merchant'), (req, res) => {
    const index = products.findIndex((item) => item.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Product not found' });
    products.splice(index, 1);
    res.json({ success: true });
});

app.post('/api/products/:id/stock', requireAuth, requireRole('admin', 'merchant'), (req, res) => {
    const product = products.find((item) => item.id === req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const { type, quantity } = req.body;
    const amount = Number(quantity);
    if (!['in', 'out'].includes(type) || amount <= 0) {
        return res.status(400).json({ error: 'Invalid stock movement' });
    }
    if (type === 'out' && amount > product.quantity) {
        return res.status(400).json({ error: 'Stock out too large' });
    }
    product.quantity += type === 'in' ? amount : -amount;
    res.json(product);
});

app.get('/api/users', requireAuth, requireRole('admin'), (req, res) => {
    res.json(users.map(({ password, ...rest }) => rest));
});

app.post('/api/users', requireAuth, (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
        return res.status(400).json({ error: 'Missing user data' });
    }
    if (['admin', 'merchant'].includes(role) && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Only admin can create admin or merchant users' });
    }
    const user = { id: generateId('u'), name, email, password, role };
    users.push(user);
    if (role === 'merchant') {
        merchants.push({ id: generateId('m'), name, email, phone: '', type: 'supplier' });
    }
    if (role === 'employee') {
        employees.push({ id: generateId('e'), name, email, phone: '' });
    }
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

app.get('/api/network', requireAuth, (req, res) => {
    res.json({ merchants, employees });
});

app.get('/api/deliveries', requireAuth, (req, res) => {
    res.json(deliveries);
});

app.post('/api/deliveries', requireAuth, requireRole('admin', 'merchant'), (req, res) => {
    const { productId, quantity, destination, eta, assignedTo } = req.body;
    const product = products.find((item) => item.id === productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const delivery = {
        id: generateId('d'),
        productId,
        quantity: Number(quantity) || 0,
        destination,
        eta: eta || new Date().toISOString().slice(0, 10),
        assignedTo: assignedTo || req.user.name,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10)
    };
    deliveries.push(delivery);
    res.json(delivery);
});

app.put('/api/deliveries/:id/status', requireAuth, requireRole('admin', 'merchant'), (req, res) => {
    const delivery = deliveries.find((item) => item.id === req.params.id);
    if (!delivery) return res.status(404).json({ error: 'Delivery not found' });
    const { status } = req.body;
    delivery.status = status || delivery.status;
    res.json(delivery);
});

app.get('/api/sales', requireAuth, (req, res) => {
    res.json(sales);
});

app.post('/api/sales', requireAuth, requireRole('admin', 'merchant'), (req, res) => {
    const { productId, quantity, customerId, notes } = req.body;
    const product = products.find((item) => item.id === productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const qty = Number(quantity);
    if (qty <= 0 || qty > product.quantity) {
        return res.status(400).json({ error: 'Invalid sale quantity' });
    }
    product.quantity -= qty;
    const sale = {
        id: generateId('s'),
        productId,
        quantity: qty,
        amount: qty * product.unitPrice,
        customerId: customerId || 'unknown',
        notes: notes || '',
        date: new Date().toISOString().slice(0, 10)
    };
    sales.push(sale);
    res.json(sale);
});

app.get('/api/expenses', requireAuth, (req, res) => {
    res.json(expenses);
});

app.post('/api/expenses', requireAuth, requireRole('admin', 'merchant'), (req, res) => {
    const { category, amount, date, notes } = req.body;
    const expense = {
        id: generateId('e'),
        category,
        amount: Number(amount) || 0,
        date: date || new Date().toISOString().slice(0, 10),
        notes: notes || ''
    };
    expenses.push(expense);
    res.json(expense);
});

app.get('/api/reports/inventory.csv', requireAuth, (req, res) => {
    const header = 'Product ID,Name,Category,Unit Price,Stock Level,Value,Created At\n';
    const rows = products
        .map((p) => `${p.id},"${p.name}","${p.category}",${p.unitPrice},${p.quantity},${p.unitPrice * p.quantity},${p.createdAt}`)
        .join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory-report.csv"');
    res.send(header + rows);
});

app.get('/api/reports/summary', requireAuth, (req, res) => {
    res.json({
        inventory: products.map((p) => ({ id: p.id, name: p.name, category: p.category, unitPrice: p.unitPrice, quantity: p.quantity })),
        deliveries,
        sales,
        expenses,
        dashboard: getDashboardData()
    });
});

app.get('/api/ping', (req, res) => {
    res.json({ status: 'ok', message: 'Backend is reachable' });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

async function startTunnel() {
    if (process.env.TUNNEL !== 'true') return;
    const subdomain = process.env.TUNNEL_SUBDOMAIN || 'inventory-share';
    let tunnel;
    async function connect() {
        try {
            tunnel = await localtunnel({ port: PORT, subdomain });
            console.log(`Public tunnel open at ${tunnel.url}`);
            tunnel.on('close', () => {
                console.log('Tunnel closed, reconnecting...');
                setTimeout(connect, 3000);
            });
        } catch (error) {
            console.error('Tunnel error:', error.message || error);
            setTimeout(connect, 5000);
        }
    }
    connect();
}

app.listen(PORT, () => {
    console.log(`Inventory system backend running on http://localhost:${PORT}`);
    startTunnel();
});
