const express = require("express");
const router = express.Router();
// Importe la nouvelle fonction getBotResponse
const { getBotResponse } = require("../controllers/iaController");
const { sendWhatsAppMessage } = require("../services/whatsappService");

router.get("/", (req, res) => {
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    console.log("Jeton Vercel (verifyToken) :", verifyToken);
    console.log("Jeton reçu de la requête (token) :", token);

    if (mode && token && mode === "subscribe" && token === verifyToken) {
        console.log("Webhook vérifié !");
        return res.status(200).send(challenge);
    } else {
        console.log("Webhook non vérifié : les jetons ne correspondent pas.");
        return res.sendStatus(403);
    }
});

router.post("/", async (req, res) => {
    try {
        const body = req.body;

        console.log("Webhook reçu :", JSON.stringify(body, null, 2));

        if (body.object) {
            const entry = body.entry?.[0];
            const change = entry?.changes?.[0];
            const messageData = change?.value?.messages?.[0];

            if (messageData && messageData.text) {
                const senderPhone = messageData.from;
                const userMessage = messageData.text.body;

                console.log("Message de :", senderPhone);
                console.log("Contenu :", userMessage);

                // Appele de la fonction pour obtenir la réponse
                const botMessage = getBotResponse(userMessage);

                console.log("🤖 Réponse IA :", botMessage);

                // Envoyons le message s'il existe
                if (botMessage) {
                    await sendWhatsAppMessage(senderPhone, botMessage);
                }
            } else {
                console.log("Aucun message texte trouvé.");
            }

            return res.sendStatus(200);
        } else {
            console.log("Structure inattendue du webhook.");
            return res.sendStatus(404);
        }
    } catch (error) {
        console.error("Erreur dans le webhook :", error);
        // Envoi de la réponse 500 pour indiquer que l'erreur est gérée
        return res.sendStatus(500);
    }
});

module.exports = router;
