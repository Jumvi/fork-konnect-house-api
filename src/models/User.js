// const mongoose = require("mongoose");

// const userSchema = new mongoose.Schema({
//     phoneNumber: {
//         type: String,
//         required: true,
//         unique: true, // Chaque numéro doit être unique
//     },
//     createdAt: {
//         type: Date,
//         default: Date.now,
//     },
// });

// const User = mongoose.model("User", userSchema);

// module.exports = User;

// models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    phoneNumber: {
        type: String,
        required: true,
        unique: true, // Chaque numéro doit être unique
    },
    currentState: {
        // Permet de savoir où l'utilisateur en est dans la conversation
        type: String,
        default: "START", // Ex: START, AWAITING_MAIN_MENU, AWAITING_DURATION, AWAITING_COMMUNE, AWAITING_PRICE, AWAITING_TYPE, DISPLAYING_RESULTS, AWAITING_INTEREST
    },
    searchCriteria: {
        // Stocke les filtres de recherche de l'utilisateur
        duration: { type: String },
        commune: { type: String },
        price: { type: Number },
        type: { type: String },
    },
    lastSearchResults: [
        // Pour stocker les références des maisons affichées à l'utilisateur
        {
            houseId: { type: mongoose.Schema.Types.ObjectId, ref: "House" },
            reference: { type: String },
        },
    ],
    createdAt: {
        type: Date,
        default: Date.now,
    },

    houseToPut: {
        // Ajoutez ce champ
        type: Object,
        default: {},
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

userSchema.pre("save", function (next) {
    this.updatedAt = Date.now();
    next();
});

const User = mongoose.model("User", userSchema);

module.exports = User;
