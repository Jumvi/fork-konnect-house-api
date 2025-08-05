const express = require("express");
const dotenv = require("dotenv");
const iaRoutes = require("./routes/iaRoutes");
const whatsappWebhook = require("./webhooks/whatsappWebhook");

// Importons la fonction de connexion
const { connectDB } = require("./config/db");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 7002;

// Connexion à la base de données MongoDB
connectDB();

// Middleware pour parser le JSON dans les requêtes
app.use(express.json());

app.use("/api/ia", iaRoutes);
app.use("/webhook/whatsapp", whatsappWebhook);

// URL => http:localhost:7200
app.get("/", (req, res) => {
    res.send("Bienvenue sur le serveur Konnect House !");
});

app.listen(PORT, () => {
    console.log(`Server is running at port ${PORT}`);
});

// module.exports = app;
