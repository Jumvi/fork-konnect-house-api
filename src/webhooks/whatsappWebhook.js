// const express = require("express");
// const router = express.Router();
// // Importe la nouvelle fonction getBotResponse
// const { getBotResponse } = require("../controllers/iaController");
// const { sendWhatsAppMessage } = require("../services/whatsappService");

// router.get("/", (req, res) => {
//     const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
//     const mode = req.query["hub.mode"];
//     const token = req.query["hub.verify_token"];
//     const challenge = req.query["hub.challenge"];

//     console.log("Jeton Vercel (verifyToken) :", verifyToken);
//     console.log("Jeton reçu de la requête (token) :", token);

//     if (mode && token && mode === "subscribe" && token === verifyToken) {
//         console.log("Webhook vérifié !");
//         return res.status(200).send(challenge);
//     } else {
//         console.log("Webhook non vérifié : les jetons ne correspondent pas.");
//         return res.sendStatus(403);
//     }
// });

// router.post("/", async (req, res) => {
//     try {
//         const body = req.body;

//         console.log("Webhook reçu :", JSON.stringify(body, null, 2));

//         if (body.object) {
//             const entry = body.entry?.[0];
//             const change = entry?.changes?.[0];
//             const messageData = change?.value?.messages?.[0];

//             if (messageData && messageData.text) {
//                 const senderPhone = messageData.from;
//                 const userMessage = messageData.text.body;

//                 console.log("Message de :", senderPhone);
//                 console.log("Contenu :", userMessage);

//                 // Appele de la fonction pour obtenir la réponse
//                 const botMessage = getBotResponse(userMessage);

//                 console.log("🤖 Réponse IA :", botMessage);

//                 // Envoyons le message s'il existe
//                 if (botMessage) {
//                     await sendWhatsAppMessage(senderPhone, botMessage);
//                 }
//             } else {
//                 console.log("Aucun message texte trouvé.");
//             }

//             return res.sendStatus(200);
//         } else {
//             console.log("Structure inattendue du webhook.");
//             return res.sendStatus(404);
//         }
//     } catch (error) {
//         console.error("Erreur dans le webhook :", error);
//         // Envoi de la réponse 500 pour indiquer que l'erreur est gérée
//         return res.sendStatus(500);
//     }
// });

// module.exports = router;

// const express = require("express");
// const router = express.Router();
// // Importe la nouvelle fonction getBotResponse
// const { getBotResponse } = require("../controllers/iaController");
// const { sendWhatsAppMessage } = require("../services/whatsappService");

// // Importons les modèles que nous venons de créer
// const User = require("../models/User");
// const Message = require("../models/Message");
// const Log = require("../models/Log");

// router.get("/", (req, res) => {
//     // ... (ton code existant ici)
//     const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
//     const mode = req.query["hub.mode"];
//     const token = req.query["hub.verify_token"];
//     const challenge = req.query["hub.challenge"];

//     console.log("Jeton Vercel (verifyToken) :", verifyToken);
//     console.log("Jeton reçu de la requête (token) :", token);

//     if (mode && token && mode === "subscribe" && token === verifyToken) {
//         console.log("Webhook vérifié !");
//         return res.status(200).send(challenge);
//     } else {
//         console.log("Webhook non vérifié : les jetons ne correspondent pas.");
//         return res.sendStatus(403);
//     }
// });

// router.post("/", async (req, res) => {
//     try {
//         const body = req.body;

//         console.log("Webhook reçu :", JSON.stringify(body, null, 2));

//         if (body.object) {
//             const entry = body.entry?.[0];
//             const change = entry?.changes?.[0];
//             const messageData = change?.value?.messages?.[0];

//             if (messageData && messageData.text) {
//                 const senderPhone = messageData.from;
//                 const userMessage = messageData.text.body;

//                 console.log("Message de :", senderPhone);
//                 console.log("Contenu :", userMessage);

//                 // **Nouvelle logique ici :**
//                 // 1. Enregistrons ou trouvons l'utilisateur
//                 let user = await User.findOne({ phoneNumber: senderPhone });
//                 if (!user) {
//                     user = await User.create({ phoneNumber: senderPhone });
//                     console.log(
//                         `Nouvel utilisateur enregistré : ${user.phoneNumber}`
//                     );
//                 }

//                 // 2. Enregistrons le message de l'utilisateur
//                 await Message.create({
//                     sender: senderPhone,
//                     message: userMessage,
//                     isFromUser: true,
//                 });

//                 // 3. Appelle de la fonction pour obtenir la réponse
//                 const botMessage = getBotResponse(userMessage);

//                 console.log("🤖 Réponse IA :", botMessage);

//                 // 4. Enregistrons la réponse du bot
//                 if (botMessage) {
//                     await Message.create({
//                         sender: "bot", // ou l'ID de ton bot
//                         message: botMessage,
//                         isFromUser: false,
//                     });

//                     // 5. Envoyons le message
//                     await sendWhatsAppMessage(senderPhone, botMessage);
//                 }
//             } else {
//                 console.log("Aucun message texte trouvé.");
//             }

//             return res.sendStatus(200);
//         } else {
//             console.log("Structure inattendue du webhook.");
//             return res.sendStatus(404);
//         }
//     } catch (error) {
//         console.error("Erreur dans le webhook :", error);
//         // Enregistrons l'erreur dans la base de données
//         await Log.create({
//             level: "error",
//             message: "Erreur dans le webhook",
//             meta: { error: error.message, stack: error.stack, body: req.body },
//         });
//         return res.sendStatus(500);
//     }
// });

// module.exports = router;

// webhooks/whatsappWebhook.js
const express = require("express");
const router = express.Router();
// Importe la fonction principale qui gère la logique du bot et retourne la réponse
const { converseWithIA } = require("../controllers/iaController"); // C'est maintenant une fonction qui retourne la string de réponse
const { sendWhatsAppMessage } = require("../services/whatsappService");
const User = require("../models/User");
const Message = require("../models/Message");
const Log = require("../models/Log");

router.get("/", (req, res) => {
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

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
            const messageData = change?.value?.messages?.[0]; // Prend le premier message

            // Ajout de la gestion pour les "button" ou "list_reply" si nécessaire
            let userMessageText = "";
            if (messageData && messageData.text) {
                userMessageText = messageData.text.body;
            } else if (messageData && messageData.button) {
                // Gère les clics sur les boutons
                userMessageText =
                    messageData.button.text || messageData.button.payload; // Peut être le texte du bouton ou une payload
            } else if (
                messageData &&
                messageData.interactive &&
                messageData.interactive.list_reply
            ) {
                userMessageText =
                    messageData.interactive.list_reply.title ||
                    messageData.interactive.list_reply.id;
            } else {
                console.log(
                    "Aucun message texte, bouton ou réponse de liste trouvé."
                );
                // Répondez avec 200 OK même si le message n'est pas géré pour éviter les retransmissions par WhatsApp
                return res.sendStatus(200);
            }

            const senderPhone = messageData.from;

            console.log("Message de :", senderPhone);
            console.log("Contenu :", userMessageText);

            // Enregistrons ou trouvons l'utilisateur
            let user = await User.findOne({ phoneNumber: senderPhone });
            if (!user) {
                user = await User.create({ phoneNumber: senderPhone });
                console.log(
                    `Nouvel utilisateur enregistré : ${user.phoneNumber}`
                );
            }

            // Enregistrons le message de l'utilisateur
            await Message.create({
                sender: senderPhone,
                message: userMessageText,
                isFromUser: true,
            });

            // Appelle la logique principale du bot. converseWithIA est maintenant la fonction qui renvoie la réponse textuelle.
            const botResponseText = await converseWithIA({
                body: { from: senderPhone, message: userMessageText },
            });

            console.log("🤖 Réponse IA :", botResponseText);

            // Enregistrons la réponse du bot
            if (botResponseText) {
                await Message.create({
                    sender: "bot",
                    message: botResponseText,
                    isFromUser: false,
                });

                // Envoyons le message WhatsApp
                await sendWhatsAppMessage(senderPhone, botResponseText);
            }

            // Important : Envoyez la réponse 200 OK UNE SEULE FOIS, après que tout le traitement est terminé.
            return res.sendStatus(200);
        } else {
            console.log("Structure inattendue du webhook.");
            return res.sendStatus(404); // Ou 200 si vous voulez juste accuser réception
        }
    } catch (error) {
        console.error("Erreur dans le webhook :", error);
        await Log.create({
            level: "error",
            message: "Erreur dans le webhook",
            meta: { error: error.message, stack: error.stack, body: req.body },
        });
        // En cas d'erreur, envoyez une réponse d'erreur HTTP.
        return res.sendStatus(500);
    }
});

module.exports = router;
