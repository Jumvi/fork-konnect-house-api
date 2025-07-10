// const { OpenAI } = require("openai");
// require("dotenv").config();

// const openai = new OpenAI({
//     apiKey: process.env.OPENAI_API_KEY,
// });

// exports.converseWithIA = async (req, res) => {
//     const { message } = req.body;

//     if (!message) {
//         return res.status(400).json({ error: "Le message est requis." });
//     }

//     try {
//         // Utilise l'API de complétion de chat d'OpenAI
//         const completion = await openai.chat.completions.create({
//             model: "gpt-3.5-turbo",
//             messages: [{ role: "user", content: message }],
//         });

//         // Extrait la réponse de l'IA
//         const iaResponse = completion.choices[0].message.content;

//         // Envoie la réponse de l'IA à l'utilisateur
//         res.status(200).json({ response: iaResponse });
//     } catch (error) {
//         console.error("Erreur lors de la communication avec OpenAI :", error);
//         res.status(500).json({
//             error: "Erreur interne du serveur lors de la communication avec l'IA.",
//         });
//     }
// };

// controllers/iaController.js

const fs = require("fs");
const path = require("path");

const chatbotResponsesPath = path.join(
    __dirname,
    "../data",
    "chatbotResponses.json"
);
let chatbotResponses = [];

function loadChatbotResponses() {
    try {
        const data = fs.readFileSync(chatbotResponsesPath, "utf8");

        chatbotResponses = JSON.parse(data).sort((a, b) => {
            const lenA = Math.max(...a.trigger.map((t) => t.length));
            const lenB = Math.max(...b.trigger.map((t) => t.length));
            return lenB - lenA;
        });
        console.log("Réponses du chatbot chargées et triées avec succès.");
    } catch (error) {
        console.error(
            "Erreur lors du chargement des réponses du chatbot :",
            error
        );
        chatbotResponses = [];
    }
}

loadChatbotResponses();

exports.converseWithIA = (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: "Le message est requis." });
    }

    const userMessage = message.toLowerCase();
    let botResponse =
        "Désolé, je ne comprends pas votre demande. Pouvez-vous reformuler ?";

    for (const entry of chatbotResponses) {
        const found = entry.trigger.some((triggerPhrase) => {
            if (userMessage === triggerPhrase) {
                return true;
            }
            if (userMessage.includes(triggerPhrase)) {
                return true;
            }
            return false;
        });

        if (found) {
            botResponse = entry.response;
            break;
        }
    }

    res.status(200).json({ response: botResponse });
};
