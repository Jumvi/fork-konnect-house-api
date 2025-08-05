const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    sender: {
        type: String, // Le numéro de téléphone de l'expéditeur
        required: true,
    },
    message: {
        type: String, // Le contenu du message
        required: true,
    },
    isFromUser: {
        type: Boolean, // True si le message vient de l'utilisateur, False s'il vient du bot
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;
