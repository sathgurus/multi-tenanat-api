const path = require("path");
const fs = require("fs");
const { MongoClient } = require("mongodb");
const migrateMongo = require("migrate-mongo");

module.exports = async function runTenantMigrations(tenantDBName, tenantUri, usersData, role) {
    console.log("🚀 Running migrations for tenant:", tenantDBName, "Role:", usersData.role);

    // 1️⃣ Role based migration path
    const migrationsPath = path.join(__dirname, "../../../", "migrations", usersData.role);

    if (!fs.existsSync(migrationsPath)) {
        throw new Error(`❌ Migration folder does NOT exist for role: ${usersData.role}`);
    }

    // 2️⃣ Create dynamic migrate-mongo config
    const config = {
        mongodb: {
            url: tenantUri,
            databaseName: tenantDBName,
            options: {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            },
        },
        migrationsDir: migrationsPath,   // ⬅ ROLE BASED
        changelogCollectionName: "changelog",
    };

    // 3️⃣ Apply dynamic config to migrate-mongo
    migrateMongo.config.set(config);

    // 4️⃣ Manually connect so migrate-mongo uses this DB
    const client = new MongoClient(tenantUri);
    await client.connect();
    const db = client.db(tenantDBName);

    // 5️⃣ Run "up" migrations from role folder
    const { up } = migrateMongo;
    const migrated = await up(db);

    console.log("✅ Migrations executed:", migrated);

    // 6️⃣ Insert initial user inside tenant DB
    await db.collection("users").insertOne(usersData);

    console.log("✅ Added initial user into tenant DB");

    await client.close();
};
