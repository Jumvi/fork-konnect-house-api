const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connecté à la base de données MongoDB successfully ✅");
    } catch (error) {
        console.error("Erreur de connexion à MongoDB :", error.message);
        process.exit(1); // Arrêter l'application en cas d'échec de la connexion
    }
};

module.exports = { connectDB };
