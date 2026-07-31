import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'database.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));

// Helper to read database
function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return { stores: {} };
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data || '{"stores":{}}');
  } catch (err) {
    console.error('Error reading database:', err);
    return { stores: {} };
  }
}

// Helper to write database
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing database:', err);
  }
}

// Endpoint to list all stores
app.get('/api/stores', (req, res) => {
  const db = readDB();
  const storesList = Object.keys(db.stores).map(id => ({
    id,
    name: db.stores[id].name,
    description: db.stores[id].description,
    owner: db.stores[id].owner,
    logoUrl: db.stores[id].logoUrl,
    productsCount: db.stores[id].products.length
  }));
  res.json(storesList);
});

// Endpoint to get a specific store
app.get('/api/stores/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const store = db.stores[id];
  if (!store) {
    return res.status(404).json({ error: 'Tienda no encontrada' });
  }
  res.json(store);
});

// Endpoint to create a store
app.post('/api/stores', (req, res) => {
  const { name, description, owner, logoUrl, products } = req.body;
  if (!name || !owner) {
    return res.status(400).json({ error: 'Nombre de la tienda y del dueño son requeridos' });
  }

  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const db = readDB();

  if (db.stores[id]) {
    return res.status(400).json({ error: 'Ya existe una tienda con un nombre similar. Intenta con otro nombre.' });
  }

  const newStore = {
    id,
    name,
    description: description || '',
    owner,
    logoUrl: logoUrl || '',
    products: Array.isArray(products) ? products.map((p, idx) => ({
      id: `p-${Date.now()}-${idx}`,
      name: p.name,
      price: parseFloat(p.price) || 0,
      description: p.description || '',
      image: p.image || ''
    })) : [],
    orders: [],
    createdAt: new Date().toISOString()
  };

  db.stores[id] = newStore;
  writeDB(db);

  res.status(201).json(newStore);
});

// Endpoint to add a product to an existing store
app.post('/api/stores/:id/products', (req, res) => {
  const { id } = req.params;
  const { name, price, description, image } = req.body;

  if (!name || isNaN(parseFloat(price))) {
    return res.status(400).json({ error: 'El nombre del producto y un precio válido son obligatorios' });
  }

  const db = readDB();
  const store = db.stores[id];
  if (!store) {
    return res.status(404).json({ error: 'Tienda no encontrada' });
  }

  const newProduct = {
    id: `p-${Date.now()}`,
    name,
    price: parseFloat(price),
    description: description || '',
    image: image || ''
  };

  store.products.push(newProduct);
  writeDB(db);

  res.status(201).json(newProduct);
});

// Endpoint to submit an order/purchase
app.post('/api/stores/:id/orders', (req, res) => {
  const { id } = req.params;
  const { customerName, customerEmail, items, total } = req.body;

  if (!customerName || !customerEmail || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Información del cliente y productos son requeridos' });
  }

  const db = readDB();
  const store = db.stores[id];
  if (!store) {
    return res.status(404).json({ error: 'Tienda no encontrada' });
  }

  const newOrder = {
    id: `o-${Date.now()}`,
    customerName,
    customerEmail,
    items: items.map(item => ({
      productId: item.productId,
      name: item.name,
      price: parseFloat(item.price),
      quantity: parseInt(item.quantity) || 1
    })),
    total: parseFloat(total),
    status: 'Pendiente',
    createdAt: new Date().toISOString()
  };

  store.orders.push(newOrder);
  writeDB(db);

  res.status(201).json(newOrder);
});

// Get orders for a specific store (Dashboard)
app.get('/api/stores/:id/orders', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const store = db.stores[id];
  if (!store) {
    return res.status(404).json({ error: 'Tienda no encontrada' });
  }
  res.json(store.orders || []);
});

// Serve HTML pages directly if no extension is matched, route to specific files
app.get('/store/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'store.html'));
});

app.get('/dashboard/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
