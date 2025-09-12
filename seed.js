const mongoose = require("mongoose");
require("dotenv").config();

const House = require("./src/models/House"); // Assurez-vous que le chemin est correct
const User = require("./src/models/User"); // Assurez-vous que le chemin est correct

const mongoURI = process.env.MONGO_URI;

const housesToInsert = [
    {
        country: "République Démocratique du Congo",
        city: "Kinshasa",
        duration: "Quelques jours",
        commune: "Gombe",
        price: 350,
        type: "Appartement",
        description:
            "Appartement moderne de 2 chambres avec vue sur le fleuve.",
        reference: "KH-APT-001",
    },
    {
        country: "République Démocratique du Congo",
        city: "Kinshasa",
        duration: "Quelques jours",
        commune: "Ngaliema",
        price: 450,
        type: "Maison de passage (meublée)",
        description: "Belle maison de passage avec piscine et jardin.",
        reference: "KH-MSG-002",
    },
    {
        country: "République Démocratique du Congo",
        city: "Kinshasa",
        duration: "Des mois",
        commune: "Limete",
        price: 600,
        type: "Maison à louer (résidence)",
        description: "Maison spacieuse de 4 chambres pour une grande famille.",
        reference: "KH-RES-003",
    },
    {
        country: "République Démocratique du Congo",
        city: "Kinshasa",
        duration: "24h",
        commune: "Gombe",
        price: 150,
        type: "Appartement",
        description:
            "Studio meublé en plein cœur de la ville, parfait pour une journée.",
        reference: "KH-APT-004",
    },
    {
        country: "République Démocratique du Congo",
        city: "Kinshasa",
        duration: "Quelques jours",
        commune: "Masina",
        price: 250,
        type: "Maison à louer (résidence)",
        description: "Petite maison de ville avec 3 chambres et une cour.",
        reference: "KH-RES-005",
    },
    {
        country: "République Démocratique du Congo",
        city: "Kinshasa",
        duration: "Quelques jours",
        commune: "Gombe",
        price: 550,
        type: "Appartement",
        description: "Appartement luxueux avec 3 chambres et vue panoramique.",
        reference: "KH-APT-006",
    },
    {
        country: "République Démocratique du Congo",
        city: "Kinshasa",
        duration: "Des mois",
        commune: "Limete",
        price: 300,
        type: "Appartement",
        description:
            "Appartement simple de 1 chambre, idéal pour une personne.",
        reference: "KH-APT-007",
    },
    {
        country: "République Démocratique du Congo",
        city: "Kinshasa",
        duration: "24h",
        commune: "Ngaliema",
        price: 80,
        type: "Hôtel",
        description: "Chambre d'hôtel confortable et abordable.",
        reference: "KH-HTL-008",
    },
    {
        country: "République Démocratique du Congo",
        city: "Kinshasa",
        duration: "Des mois",
        commune: "Gombe",
        price: 1500,
        type: "Maison à louer (résidence)",
        description: "Villa luxueuse avec piscine, 5 chambres et grand jardin.",
        reference: "KH-RES-009",
    },
];

async function seedDatabase() {
    if (!mongoURI) {
        console.error(
            "Erreur : La variable d'environnement MONGO_URI n'est pas définie."
        );
        process.exit(1);
    }

    try {
        await mongoose.connect(mongoURI);
        console.log("Connecté à MongoDB pour le peuplement.");

        // On nettoie les collections existantes avant d'insérer les nouvelles données
        console.log("Nettoyage des collections...");
        await House.deleteMany({});
        await User.deleteMany({});
        console.log("Collections nettoyées avec succès.");

        // Insertion des logements
        console.log("Insertion des logements...");
        await House.insertMany(housesToInsert);
        console.log(
            `✅ ${housesToInsert.length} logements insérés avec succès.`
        );
    } catch (error) {
        console.error(
            "Erreur lors du peuplement de la base de données :",
            error
        );
    } finally {
        await mongoose.connection.close();
        console.log("Connexion à MongoDB fermée.");
    }
}

seedDatabase();
