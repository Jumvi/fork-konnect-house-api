// const fs = require("fs");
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

// // Cette fonction trouver la réponse sans envoyer de réponse HTTP.
// // Elle sera utilisée par le webhook.
// function getBotResponse(userMessage) {
//     if (!userMessage) {
//         return "Désolé, une erreur est survenue lors du traitement du message.";
//     }

//     const lowerCaseMessage = userMessage.toLowerCase();
//     let botResponse =
//         "Désolé, je ne comprends pas votre demande. Pouvez-vous reformuler ?";

//     for (const entry of chatbotResponses) {
//         const found = entry.trigger.some((triggerPhrase) => {
//             if (lowerCaseMessage === triggerPhrase) {
//                 return true;
//             }
//             if (lowerCaseMessage.includes(triggerPhrase)) {
//                 return true;
//             }
//             return false;
//         });

//         if (found) {
//             botResponse = entry.response;
//             break;
//         }
//     }
//     return botResponse;
// }

// // Exportons de la fonction getBotResponse pour l'utiliser dans le webhook
// exports.getBotResponse = getBotResponse;

// exports.converseWithIA = (req, res) => {
//     const { message } = req.body;
//     const botResponse = getBotResponse(message);
//     res.status(200).json({ response: botResponse });
// };

// controllers/iaController.js
const User = require("../models/User");
const House = require("../models/House");
const Log = require("../models/Log");

// États possibles du bot
const BOT_STATES = {
    START: "START",
    AWAITING_MAIN_MENU_CHOICE: "AWAITING_MAIN_MENU_CHOICE",
    AWAITING_DURATION: "AWAITING_DURATION",
    AWAITING_COMMUNE: "AWAITING_COMMUNE",
    AWAITING_PRICE: "AWAITING_PRICE",
    AWAITING_TYPE: "AWAITING_TYPE",
    DISPLAYING_RESULTS: "DISPLAYING_RESULTS",
    AWAITING_INTEREST: "AWAITING_INTEREST",
    // Ajoutez d'autres états pour "Mettre votre logement" plus tard
    PUT_HOUSE_START: "PUT_HOUSE_START",
    // ...
};

async function handleBotMessage(userPhoneNumber, userMessage) {
    let botResponse = "";
    let user = await User.findOne({ phoneNumber: userPhoneNumber });

    // Si c'est un nouvel utilisateur ou que l'état est "START", initialisons la conversation
    if (!user || user.currentState === BOT_STATES.START) {
        user = await User.findOneAndUpdate(
            { phoneNumber: userPhoneNumber },
            {
                $set: {
                    currentState: BOT_STATES.AWAITING_MAIN_MENU_CHOICE,
                    searchCriteria: {},
                    lastSearchResults: [],
                },
            },
            { upsert: true, new: true } // Crée l'utilisateur s'il n'existe pas
        );
        botResponse =
            "🏡 Bienvenue chez KonnectHouse, votre service de recherche de maison !\n\nChoisissez une option :\n1. 🔍 Rechercher une maison\n2. 🏠 Mettre votre logement";
        return botResponse;
    }

    // Logique basée sur l'état actuel de l'utilisateur
    switch (user.currentState) {
        case BOT_STATES.AWAITING_MAIN_MENU_CHOICE:
            if (
                userMessage.includes("1") ||
                userMessage.toLowerCase().includes("rechercher")
            ) {
                user.currentState = BOT_STATES.AWAITING_DURATION;
                user.searchCriteria = {}; // Réinitialise les critères de recherche
                user.lastSearchResults = []; // Réinitialise les derniers résultats
                botResponse =
                    "📍 D'accord, vous cherchez une maison à Kinshasa (RDC). Pour quelle durée souhaitez-vous louer ?\n\nChoisissez parmi :\n🕐 24h (Une journée)\n📆 Quelques jours\n📅 Des mois";
            } else if (
                userMessage.includes("2") ||
                userMessage.toLowerCase().includes("mettre")
            ) {
                user.currentState = BOT_STATES.PUT_HOUSE_START;
                botResponse =
                    "🏠 Super ! Pour mettre votre logement en ligne, veuillez décrire votre bien (type, commune, prix, nombre de chambres, etc.). Nous vous guiderons pas à pas.";
                // Ici, vous devrez implémenter le workflow pour "Mettre votre logement"
            } else {
                botResponse =
                    "Désolé, je n'ai pas compris votre choix. Veuillez choisir '1' pour rechercher ou '2' pour mettre un logement.";
            }
            break;

        case BOT_STATES.AWAITING_DURATION:
            const durationLower = userMessage.toLowerCase();
            if (
                durationLower.includes("24h") ||
                durationLower.includes("journée")
            ) {
                user.searchCriteria.duration = "24h";
                user.currentState = BOT_STATES.AWAITING_COMMUNE;
                botResponse =
                    "🌍 Ok pour une journée. Dans quelle commune de Kinshasa cherchez-vous une maison ?\n\nSuggestions : Gombe, Ngaliema, Masina, Limete...";
            } else if (
                durationLower.includes("quelques jours") ||
                durationLower.includes("jours")
            ) {
                user.searchCriteria.duration = "Quelques jours";
                user.currentState = BOT_STATES.AWAITING_COMMUNE;
                botResponse =
                    "🌍 Ok pour quelques jours. Dans quelle commune de Kinshasa cherchez-vous une maison ?\n\nSuggestions : Gombe, Ngaliema, Masina, Limete...";
            } else if (
                durationLower.includes("mois") ||
                durationLower.includes("des mois")
            ) {
                user.searchCriteria.duration = "Des mois";
                user.currentState = BOT_STATES.AWAITING_COMMUNE;
                botResponse =
                    "🌍 Ok pour des mois. Dans quelle commune de Kinshasa cherchez-vous une maison ?\n\nSuggestions : Gombe, Ngaliema, Masina, Limete...";
            } else {
                botResponse =
                    "Veuillez choisir une durée valide : '24h', 'Quelques jours' ou 'Des mois'.";
            }
            break;

        case BOT_STATES.AWAITING_COMMUNE:
            if (userMessage.length > 2) {
                // Minimum 3 caractères pour une commune
                user.searchCriteria.commune = userMessage.trim();
                user.currentState = BOT_STATES.AWAITING_PRICE;
                botResponse = `💰 Quelle est la tranche de prix souhaitée pour un logement à ${user.searchCriteria.commune} ? (Ex: 250, 400, 1000)`;
            } else {
                botResponse =
                    "Veuillez entrer une commune valide (ex: Gombe, Ngaliema).";
            }
            break;

        case BOT_STATES.AWAITING_PRICE:
            const price = parseFloat(userMessage);
            if (!isNaN(price) && price > 0) {
                user.searchCriteria.price = price;
                user.currentState = BOT_STATES.AWAITING_TYPE;
                botResponse = `🏠 Quel type de bien immobilier cherchez-vous pour un budget autour de ${price}$ ?\n\nChoisissez parmi :\n1. Appartement\n2. Maison de passage (meublée)\n3. Maison à louer (résidence)\n4. Hôtel`;
            } else {
                botResponse =
                    "Veuillez entrer un montant valide pour votre budget (ex: 300, 500).";
            }
            break;

        case BOT_STATES.AWAITING_TYPE:
            let houseType = "";
            const typeLower = userMessage.toLowerCase();
            if (typeLower.includes("1") || typeLower.includes("appartement")) {
                houseType = "Appartement";
            } else if (
                typeLower.includes("2") ||
                typeLower.includes("maison de passage") ||
                typeLower.includes("meublée")
            ) {
                houseType = "Maison de passage (meublée)";
            } else if (
                typeLower.includes("3") ||
                typeLower.includes("maison à louer") ||
                typeLower.includes("résidence")
            ) {
                houseType = "Maison à louer (résidence)";
            } else if (typeLower.includes("4") || typeLower.includes("hôtel")) {
                houseType = "Hôtel";
            } else {
                botResponse =
                    "Veuillez choisir un type de bien valide : 'Appartement', 'Maison de passage', 'Maison à louer' ou 'Hôtel'.";
                break; // Ne pas avancer l'état si l'entrée est invalide
            }

            user.searchCriteria.type = houseType;
            user.currentState = BOT_STATES.DISPLAYING_RESULTS;

            // Déterminer la tranche de prix pour la recherche
            let priceRangeFilter = "";
            if (user.searchCriteria.price < 200) {
                priceRangeFilter = "Moins de 200$";
            } else if (
                user.searchCriteria.price >= 200 &&
                user.searchCriteria.price <= 500
            ) {
                priceRangeFilter = "Entre 200$ et 500$";
            } else {
                priceRangeFilter = "Plus de 500$";
            }

            // Effectuer la recherche dans la base de données
            const query = {
                country: "République Démocratique du Congo",
                city: "Kinshasa",
                duration: user.searchCriteria.duration,
                commune: new RegExp(user.searchCriteria.commune, "i"), // Recherche insensible à la casse
                priceRange: priceRangeFilter,
                type: user.searchCriteria.type,
                isAvailable: true,
            };

            const foundHouses = await House.find(query).limit(5); // Limiter le nombre de résultats

            if (foundHouses.length > 0) {
                let resultsMessage = `🔍 Voici les ${user.searchCriteria.type}s disponibles à ${user.searchCriteria.commune} pour ${user.searchCriteria.duration} dans la tranche de ${priceRangeFilter} :\n\n`;
                user.lastSearchResults = []; // Réinitialiser avant d'ajouter de nouveaux résultats

                foundHouses.forEach((house, index) => {
                    const ref = `KH-${house.type
                        .substring(0, 3)
                        .toUpperCase()}-${String(index + 1).padStart(3, "0")}`; // Génère une réf simple
                    resultsMessage += `${index + 1}. ${
                        house.description
                    } (Prix: ${house.price}$)\nRef: ${house.reference}\n\n`; // Utiliser la ref de la DB
                    user.lastSearchResults.push({
                        houseId: house._id,
                        reference: house.reference,
                    });
                });

                botResponse =
                    resultsMessage +
                    "\nQuel logement vous intéresse ? Veuillez saisir sa référence (ex: KH-APT-001) si vous souhaitez en savoir plus ou 'menu' pour revenir au menu principal.";
                user.currentState = BOT_STATES.AWAITING_INTEREST; // Passe à l'état de confirmation
            } else {
                botResponse =
                    "Désolé, nous n'avons trouvé aucun logement correspondant à vos critères.\nSouhaitez-vous :\n1. Refaire une recherche\n2. Revenir au menu principal";
                user.currentState = BOT_STATES.AWAITING_MAIN_MENU_CHOICE; // Propose de revenir au menu
            }
            break;

        case BOT_STATES.AWAITING_INTEREST:
            const interestedRef = userMessage.trim().toUpperCase();
            // Vérifier si la référence est valide et correspond à un logement affiché précédemment
            const foundInLastResults = user.lastSearchResults.find(
                (item) => item.reference === interestedRef
            );

            if (foundInLastResults) {
                const selectedHouse = await House.findById(
                    foundInLastResults.houseId
                );
                if (selectedHouse) {
                    // Ici, vous pouvez formuler le message de contact
                    botResponse = `Excellent choix ! Vous êtes intéressé(e) par le logement "${selectedHouse.description}" (Ref: ${selectedHouse.reference}).\n\nUn membre de notre équipe vous contactera sous peu pour vous fournir plus de détails et organiser une éventuelle visite. Veuillez laisser votre numéro de téléphone ou votre adresse e-mail si vous souhaitez être contacté(e) plus rapidement, ou notre équipe utilisera votre numéro WhatsApp.`;
                    // Après avoir géré l'intérêt, on peut ramener l'utilisateur au début ou proposer d'autres actions
                    user.currentState = BOT_STATES.START; // Réinitialise l'état pour une nouvelle interaction
                } else {
                    botResponse =
                        "Désolé, je n'ai pas pu trouver les détails de ce logement. La référence est peut-être ancienne. Veuillez refaire une recherche ou saisir 'menu' pour revenir au menu principal.";
                    user.currentState = BOT_STATES.AWAITING_MAIN_MENU_CHOICE; // Revenir au menu principal
                }
            } else if (userMessage.toLowerCase() === "menu") {
                user.currentState = BOT_STATES.START;
                botResponse =
                    "🏡 Bienvenue chez KonnectHouse, votre service de recherche de maison !\n\nChoisissez une option :\n1. 🔍 Rechercher une maison\n2. 🏠 Mettre votre logement";
            } else {
                botResponse =
                    "Référence invalide. Veuillez saisir la référence exacte du logement qui vous intéresse (ex: KH-APT-001) ou 'menu' pour revenir au menu principal.";
            }
            break;

        case BOT_STATES.PUT_HOUSE_START:
            // Logique pour "Mettre votre logement"
            botResponse =
                "Merci pour les informations initiales. Nous allons commencer à collecter les détails de votre logement. Veuillez me donner le type de bien (Appartement, Maison, Hôtel) :";
            // L'état devrait passer à AWAITING_PUT_HOUSE_TYPE ou similaire
            // user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_TYPE;
            user.currentState = BOT_STATES.START; // Pour l'instant, juste un message et on revient au début
            break;

        default:
            botResponse =
                "Une erreur est survenue dans la conversation. Veuillez taper 'bonjour' pour recommencer.";
            user.currentState = BOT_STATES.START;
            break;
    }

    await user.save(); // Sauvegarde l'état mis à jour de l'utilisateur
    await Log.create({
        level: "info",
        message: `User ${userPhoneNumber} in state ${user.currentState}, replied: ${botResponse}`,
        meta: { userId: user._id, userState: user.currentState },
    });

    return botResponse;
}

exports.converseWithIA = async (req, res) => {
    const { message, from } = req.body; // Supposons que 'from' contient le numéro de l'expéditeur
    try {
        const botResponse = await handleBotMessage(from, message);
        res.status(200).json({ response: botResponse });
    } catch (error) {
        console.error("Erreur dans converseWithIA :", error);
        await Log.create({
            level: "error",
            message: "Erreur dans converseWithIA",
            meta: {
                error: error.message,
                stack: error.stack,
                requestBody: req.body,
            },
        });
        res.status(500).json({
            response: "Désolé, une erreur interne est survenue.",
        });
    }
};

// Nous n'avons plus besoin de getBotResponse tel quel, la logique est dans handleBotMessage
// exports.getBotResponse = getBotResponse; // Ceci est obsolète pour la nouvelle logique
