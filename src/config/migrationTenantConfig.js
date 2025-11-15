const path = require("path");

module.exports = function (tenantUri, dbName) {
  return {
    mongodb: {
      url: tenantUri,
      databaseName: dbName,
      options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      },
    },

    // FIX THIS PATH TO YOUR MIGRATIONS FOLDER
    migrationsDir: path.join(__dirname, "../migrations"),

    changelogCollectionName: "changelog",
  };
};
