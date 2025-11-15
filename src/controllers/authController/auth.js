const { MongoClient } = require("mongodb");
require("dotenv").config();


const register = async (req, res) => {
    const { phone, password } = req.body;

    if (!phone || !password) {
        return res.status(400).json({ error: "Phone & password required" });
    }

    const masterClient = new MongoClient(process.env.MASTER_DB_URL);

    try {
        await masterClient.connect();
        const masterDB = masterClient.db(process.env.MASTER_DB_NAME);

        // Check if user already exists
        const existingUser = await masterDB.collection("users").findOne({ phone });
        if (existingUser) {
            return res.status(409).json({ error: "User already exists" });
        }

        // Insert new user
        await masterDB.collection("users").insertOne({
            phone,
            password,
            createdAt: new Date()
        });

        return res.status(201).json({ success: true, message: "User registered successfully" });

    } catch (err) {
        console.error("Registration error:", err);
        res.status(500).json({ error: "Server error" });
    } finally {
        await masterClient.close();
    }
};

const login = async (req, res) => {
    const { phone, password } = req.body;

    console.log("Login attempt:", req.body);

    if (!phone || !password) {
        return res.status(400).json({ error: "Phone & password required" });
    }

    const masterClient = new MongoClient(process.env.MASTER_DB_URL);

    try {
        await masterClient.connect();
        const masterDB = masterClient.db(process.env.MASTER_DB_NAME);

        // Check user
        const user = await masterDB.collection("users").findOne({ phone, password });

        console.log("User found:", user);

        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Get tenant
        const tenant = await masterDB.collection("tenants").findOne({
            tenantId: user.tenantId
        });

        console.log("Tenant found:", tenant);

        if (!tenant) {
            return res.status(500).json({ error: "Tenant not found" });
        }

        // ✔ DON'T CONNECT TO TENANT DB HERE
        // ✔ JUST RETURN CREDENTIALS FOR NEXT API CALLS

        return res.json({
            success: true,
            message: "Login successful",
            tenantId: tenant.tenantId,
            tenantDBName: tenant.tenantDBName,
            tenantUri: tenant.tenantUri
        });

    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: "Server error" });
    } finally {
        await masterClient.close();
    }
};


module.exports = { login,register };