// models/House.js
const mongoose = require("mongoose");

const houseSchema = new mongoose.Schema({
    country: {
        type: String,
        default: "République Démocratique du Congo",
        enum: ["République Démocratique du Congo"], // S'assure que seule cette valeur est acceptée
    },
    city: {
        type: String,
        default: "Kinshasa",
        enum: ["Kinshasa"], // S'assure que seule cette valeur est acceptée
    },
    duration: {
        type: String,
        required: true,
        enum: ["24h", "Quelques jours", "Des mois"],
    },
    commune: {
        type: String,
        required: true,
        trim: true,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    priceRange: {
        // Ce champ sera calculé à l'insertion pour faciliter la recherche
        type: String,
        enum: ["Moins de 200$", "Entre 200$ et 500$", "Plus de 500$"],
        required: true,
    },
    type: {
        type: String,
        required: true,
        enum: [
            "Appartement",
            "Maison de passage (meublée)",
            "Maison à louer (résidence)",
            "Hôtel",
        ],
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    reference: {
        // Référence unique pour la confirmation d'intérêt
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
    },
    // Vous pouvez ajouter d'autres champs comme photos, contact, etc.
    contactInfo: {
        ownerName: { type: String, trim: true },
        phoneNumber: { type: String, trim: true },
        email: { type: String, trim: true },
    },
    isAvailable: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Middleware pour calculer priceRange avant de sauvegarder
houseSchema.pre("save", function (next) {
    if (this.price < 200) {
        this.priceRange = "Moins de 200$";
    } else if (this.price >= 200 && this.price <= 500) {
        this.priceRange = "Entre 200$ et 500$";
    } else {
        this.priceRange = "Plus de 500$";
    }
    next();
});

const House = mongoose.model("House", houseSchema);

module.exports = House;
