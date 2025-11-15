const { MongoClient } = require("mongodb");
const runTenantMigrations = require("./tenantHelper/runTenantMigrations");
require("dotenv").config();

module.exports = async function createTenant(userData) {

    const masterClient = new MongoClient(process.env.MASTER_DB_URL);

    try {
        await masterClient.connect();
        const masterDB = masterClient.db(process.env.MASTER_DB_NAME);

        // 1. Last tenant number
        const lastTenant = await masterDB
            .collection("tenants")
            .find({})
            .sort({ createdAt: -1 })
            .limit(1)
            .toArray();

        let nextNumber = 1;
        if (lastTenant.length > 0) {
            nextNumber = parseInt(lastTenant[0].tenantId.replace("FLP", "")) + 1;
        }

        // 2. Create tenant ID
        const tenantId = `FLP${nextNumber.toString().padStart(5, "0")}`;

        // 3. Tenant DB name
        const tenantDBName = tenantId;
        const tenantUri = process.env.TENANT_DB_PREFIX + tenantDBName;

        // 4. Insert tenant
        await masterDB.collection("tenants").insertOne({
            tenantId,
            tenantDBName,
            uri: tenantUri,
            role: userData.role,
            createdAt: new Date()
        });

        // 5. Insert user
        await masterDB.collection("users").insertOne({
            tenantId,
            phone: userData.phone,
            password: userData.password,
            role: userData.role,
            createdAt: new Date()
        });

        const usersData = {
            tenantId,
            phone: userData.phone,
            password: userData.password,
            role: userData.role,
            createdAt: new Date()
        }

        // 6. Run migrations inside that DB
        await runTenantMigrations(tenantDBName, tenantUri, usersData);

        return {
            tenantId,
            tenantDBName,
            tenantUri
        };

    } catch (err) {
        console.error("Tenant creation failed:", err);
        throw err;
    } finally {
        await masterClient.close();
    }
};
