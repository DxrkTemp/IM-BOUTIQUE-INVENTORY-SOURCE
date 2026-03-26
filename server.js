require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "", 
    database: process.env.DB_NAME || "boutique_db",
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

(async () => {
    try {
        const [rows] = await db.query("SELECT NOW() AS now");
        console.log("Connected to MySQL!");
        console.log("Server time:", rows[0].now);
    } catch (err) {
        console.error("Connection error:", err);
    }
})();

app.get('/', (req, res) => {
    res.send("Server is working");
});

app.get('/products', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM products");
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/products', async (req, res) => {
    try {
        const { id, name, price, stock } = req.body;
        if(!id || !name || isNaN(price) || isNaN(stock)) 
            return res.status(400).json({ error: "Invalid product data" });

        await db.query(
            "INSERT INTO products (id, name, price, stock) VALUES (?, ?, ?, ?)",
            [id, name, parseFloat(price), parseInt(stock)]
        );
        res.json({ success: true });
    } catch (err) {
        if(err.code === "ER_DUP_ENTRY"){
            return res.status(400).json({ error: `Product ID '${req.body.id}' already exists.` });
        }
        res.status(500).json({ error: "Server error" });
    }
});

app.put('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, price, stock } = req.body;
        if(!name || isNaN(price) || isNaN(stock))
            return res.status(400).json({ error: "Invalid product data" });

        await db.query(
            "UPDATE products SET name=?, price=?, stock=? WHERE id=?",
            [name, parseFloat(price), parseInt(stock), id]
        );
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.query("DELETE FROM products WHERE id=?", [id]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/customers', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM customers");
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/customers', async (req, res) => {
    try {
        const { id, name } = req.body;
        if(!id || !name) return res.status(400).json({ error: "Invalid customer data" });

        await db.query("INSERT INTO customers (id, name) VALUES (?, ?)", [id, name]);
        res.json({ success: true });
    } catch (err) {
        if(err.code === "ER_DUP_ENTRY"){
            return res.status(400).json({ error: `Customer ID '${req.body.id}' already exists.` });
        }
        res.status(500).json({ error: "Server error" });
    }
});

app.put('/customers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        if(!name) return res.status(400).json({ error: "Invalid customer name" });

        await db.query("UPDATE customers SET name=? WHERE id=?", [name, id]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/customers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.query("DELETE FROM customers WHERE id=?", [id]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/sales', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT s.id, c.name AS customer, p.name AS product, s.qty, s.total, s.sale_date
            FROM sales s
            JOIN customers c ON s.customer_id = c.id
            JOIN products p ON s.product_id = p.id
            ORDER BY s.sale_date DESC
        `);
        res.json(rows);
    } catch (err) { 
        console.error("Sales API error:", err); 
        res.status(500).json({ error: err.message });
    }
});

app.post('/sales', async (req, res) => {
    try {
        const { customerId, productId, quantity } = req.body;
        const qtyNum = parseInt(quantity, 10);

        if(!customerId || !productId || isNaN(qtyNum) || qtyNum <= 0)
            return res.status(400).json({ error: "Invalid quantity" });

        const [customerRows] = await db.query(
            "SELECT * FROM customers WHERE id=?",
            [customerId]
        );

        if(customerRows.length === 0)
            return res.status(400).json({ error: "Customer not found" });

        const [productRows] = await db.query(
            "SELECT * FROM products WHERE id=?",
            [productId]
        );

        if(productRows.length === 0)
            return res.status(400).json({ error: "Product not found" });

        const product = productRows[0];

        const priceNum = parseFloat(product.price);
        if(isNaN(priceNum))
            return res.status(400).json({ error: "Product price invalid" });

        if(product.stock <= 0)
            return res.status(400).json({ error: "Out of stock" });

        const finalQty = Math.min(qtyNum, product.stock);
        const total = +(priceNum * finalQty).toFixed(2);

        await db.query(
            "UPDATE products SET stock = stock - ? WHERE id=?",
            [finalQty, productId]
        );

        await db.query(
            "INSERT INTO sales (customer_id, product_id, qty, total, sale_date) VALUES (?, ?, ?, ?, NOW())",
            [customerId, productId, finalQty, total]
        );

        res.json({ success: true, total });

    } catch(err){
        console.error("Sales API error:", err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/reports', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                DATE(sale_date) AS date,
                SUM(qty) AS totalSales,
                SUM(total) AS revenue
            FROM sales
            GROUP BY DATE(sale_date)
            ORDER BY DATE(sale_date) DESC
        `);

        res.json(rows);

    } catch (err) {
        console.error("Reports API Error:", err);
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));