// const path = require("path");

// const chatbotResponsesPath = path.join(
//     __dirname,
//     "../data",
//     "chatbotResponses.json"
// );
// let chatbotResponses = [];

// function loadChatbotResponses() {
//     try {
//         const data = fs.readFileSync(chatbotResponsesPath, "utf8");

//         chatbotResponses = JSON.parse(data).sort((a, b) => {
//             const lenA = Math.max(...a.trigger.map((t) => t.length));
//             const lenB = Math.max(...b.trigger.map((t) => t.length));
//             return lenB - lenA;
//         });
//         console.log("Réponses du chatbot chargées et triées avec succès.");
//     } catch (error) {
//         console.error(
//             "Erreur lors du chargement des réponses du chatbot :",
//             error
//         );
//         chatbotResponses = [];
//     }
// }

// loadChatbotResponses();

// exports.converseWithIA = (req, res) => {
//     const { message } = req.body;

//     if (!message) {
//         return res.status(400).json({ error: "Le message est requis." });
//     }

//     const userMessage = message.toLowerCase();
//     let botResponse =
//         "Désolé, je ne comprends pas votre demande. Pouvez-vous reformuler ?";

//     for (const entry of chatbotResponses) {
//         const found = entry.trigger.some((triggerPhrase) => {
//             if (userMessage === triggerPhrase) {
//                 return true;
//             }
//             if (userMessage.includes(triggerPhrase)) {
//                 return true;
//             }
//             return false;
//         });

//         if (found) {
//             botResponse = entry.response;
//             break;
//         }
//     }

//     res.status(200).json({ response: botResponse });
// };

// iaController.js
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

// Cette fonction va maintenant simplement trouver la réponse sans envoyer de réponse HTTP.
// Elle sera utilisée par le webhook.
function getBotResponse(userMessage) {
    if (!userMessage) {
        return "Désolé, une erreur est survenue lors du traitement du message.";
    }

    const lowerCaseMessage = userMessage.toLowerCase();
    let botResponse =
        "Désolé, je ne comprends pas votre demande. Pouvez-vous reformuler ?";

    for (const entry of chatbotResponses) {
        const found = entry.trigger.some((triggerPhrase) => {
            if (lowerCaseMessage === triggerPhrase) {
                return true;
            }
            if (lowerCaseMessage.includes(triggerPhrase)) {
                return true;
            }
            return false;
        });

        if (found) {
            botResponse = entry.response;
            break;
        }
    }
    return botResponse;
}

// Nous exportons la fonction getBotResponse pour l'utiliser dans le webhook
exports.getBotResponse = getBotResponse;

// Nous conservons la fonction converseWithIA pour la route API,
// mais elle appellera la nouvelle fonction getBotResponse
exports.converseWithIA = (req, res) => {
    const { message } = req.body;
    const botResponse = getBotResponse(message);
    res.status(200).json({ response: botResponse });
};
