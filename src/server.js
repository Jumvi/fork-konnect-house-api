const express = require("express");
// const dotenv = require("dotenv");
const iaRoutes = require("./routes/iaRoutes");

// dotenv.config();

const app = express();
const PORT = process.env.PORT || 7200;

// Middleware pour parser le JSON dans les requêtes
app.use(express.json());

app.use("/api/ia", iaRoutes);

// URL => http:localhost:7200
app.get("/", (req, res) => {
    res.send("Bienvenue sur le serveur Konnect House !");
});

// Démarre le serveur
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
    console.log(`Accédez à http://localhost:${PORT}`);
});
