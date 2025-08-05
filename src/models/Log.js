const mongoose = require("mongoose");

const logSchema = new mongoose.Schema({
    level: {
        type: String, // 'info', 'error', 'warn'
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
    meta: mongoose.Schema.Types.Mixed, // Pour stocker des informations supplémentaires (objets, etc.)
});

const Log = mongoose.model("Log", logSchema);

module.exports = Log;
