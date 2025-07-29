// webhooks/whatsappWebhook.js
const express = require("express");
const router = express.Router();
const { converseWithIA } = require("../controllers/iaController");
const { sendWhatsAppMessage } = require("../services/whatsappService");

// Vérification du webhook
router.get("/", (req, res) => {
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode && token && mode === "subscribe" && token === verifyToken) {
        console.log("Webhook vérifié");
        return res.status(200).send(challenge);
    } else {
        return res.sendStatus(403);
    }
});

// Réception des messages entrants
router.post("/", async (req, res) => {
    const body = req.body;

    if (body.object) {
        const entry = body.entry?.[0];
        const change = entry?.changes?.[0];
        const messageData = change?.value?.messages?.[0];

        if (messageData && messageData.text) {
            const senderPhone = messageData.from;
            const userMessage = messageData.text.body;

            // Utilisation de ton contrôleur IA
            const fakeReq = { body: { message: userMessage } };
            const fakeRes = {
                status: () => ({ json: (data) => data }),
            };

            const response = await converseWithIA(fakeReq, fakeRes);
            const botMessage = response.response;

            // Envoi du message via WhatsApp
            await sendWhatsAppMessage(senderPhone, botMessage);
        }

        return res.sendStatus(200);
    } else {
        return res.sendStatus(404);
    }
});

module.exports = router;
