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
const { converseWithIA } = require("../controllers/iaController"); // Importe la nouvelle fonction de gestion de conversation
const { sendWhatsAppMessage } = require("../services/whatsappService");
const User = require("../models/User"); // Importe le modèle User
const Message = require("../models/Message"); // Importe le modèle Message
const Log = require("../models/Log"); // Importe le modèle Log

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
                    message: userMessage,
                    isFromUser: true,
                });

                // Appelons la nouvelle fonction de gestion de conversation
                // On passe le numéro de téléphone et le message utilisateur à converseWithIA
                const botResponse = await converseWithIA(
                    {
                        body: { from: senderPhone, message: userMessage },
                    },
                    res
                ); // On passe res car converseWithIA l'utilise pour la réponse HTTP

                console.log("🤖 Réponse IA :", botResponse);

                // Enregistrons la réponse du bot
                if (botResponse) {
                    await Message.create({
                        sender: "bot", // ou l'ID de ton bot
                        message: botResponse,
                        isFromUser: false,
                    });

                    // Envoyons le message WhatsApp
                    await sendWhatsAppMessage(senderPhone, botResponse);
                }
            } else {
                console.log(
                    "Aucun message texte trouvé ou type de message non géré."
                );
                // Gérer les autres types de messages (images, vidéos, localisations, etc.)
            }

            return res.sendStatus(200);
        } else {
            console.log("Structure inattendue du webhook.");
            return res.sendStatus(404);
        }
    } catch (error) {
        console.error("Erreur dans le webhook :", error);
        await Log.create({
            level: "error",
            message: "Erreur dans le webhook",
            meta: { error: error.message, stack: error.stack, body: req.body },
        });
        return res.sendStatus(500);
    }
});

module.exports = router;
