require("dotenv").config();
const express = require("express");
const app = express();
const createTenant = require("./controllers/tenantController/createTenant");
const { MongoClient } = require("mongodb");
require("dotenv").config();

app.use(express.json());

// AUTO tenant creation API
app.post("/create-tenant", async (req, res) => {
  try {
    const { phone, password,role } = req.body;

    if (!phone || !password || !role) {
      return res.status(400).json({ message: "phone and password and role required" });
    }

    const result = await createTenant({ phone, password, role });

    res.json({
      message: "Tenant created successfully",
      ...result
    });

  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error", e });
  }
});




const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
