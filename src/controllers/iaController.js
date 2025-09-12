// // controllers/iaController.js
// const User = require("../models/User");
// const House = require("../models/House");
// const Log = require("../models/Log");

// // États possibles du bot
// const BOT_STATES = {
//     START: "START",
//     AWAITING_MAIN_MENU_CHOICE: "AWAITING_MAIN_MENU_CHOICE",
//     AWAITING_DURATION: "AWAITING_DURATION",
//     AWAITING_COMMUNE: "AWAITING_COMMUNE",
//     AWAITING_PRICE: "AWAITING_PRICE",
//     AWAITING_TYPE: "AWAITING_TYPE",
//     DISPLAYING_RESULTS: "DISPLAYING_RESULTS",
//     AWAITING_INTEREST: "AWAITING_INTEREST",
//     PUT_HOUSE_START: "PUT_HOUSE_START", // Ajoutez d'autres états pour "Mettre votre logement"
// };

// // Renommé et simplifié pour retourner la réponse du bot sous forme de string
// async function getBotResponseForWhatsapp(userPhoneNumber, userMessage) {
//     let botResponse = "";
//     let user = await User.findOne({ phoneNumber: userPhoneNumber });

//     // Si c'est un nouvel utilisateur ou que l'état est "START" (ce qui signifie un redémarrage ou le tout premier message)
//     if (!user || user.currentState === BOT_STATES.START) {
//         // Crée ou met à jour l'utilisateur pour l'état initial
//         user = await User.findOneAndUpdate(
//             { phoneNumber: userPhoneNumber },
//             {
//                 $set: {
//                     currentState: BOT_STATES.AWAITING_MAIN_MENU_CHOICE,
//                     searchCriteria: {},
//                     lastSearchResults: [],
//                 },
//             },
//             { upsert: true, new: true, setDefaultsOnInsert: true } // setDefaultsOnInsert est important pour les nouveaux documents
//         );
//         botResponse =
//             "🏡 Bienvenue chez KonnectHouse, votre service de recherche de maison !\n\nChoisissez une option :\n1. 🔍 Rechercher une maison\n2. 🏠 Mettre votre logement";

//         await user.save(); // Sauvegarde l'état initial
//         await Log.create({
//             level: "info",
//             message: `User ${userPhoneNumber} initiated conversation. State: ${user.currentState}`,
//             meta: { userId: user._id, userState: user.currentState },
//         });
//         return botResponse; // Retourne le message de bienvenue immédiatement
//     }

//     // Normalisation du message utilisateur pour faciliter la comparaison
//     const normalizedUserMessage = userMessage.toLowerCase().trim();

//     // Logique basée sur l'état actuel de l'utilisateur
//     switch (user.currentState) {
//         case BOT_STATES.AWAITING_MAIN_MENU_CHOICE:
//             if (
//                 normalizedUserMessage.includes("1") ||
//                 normalizedUserMessage.includes("rechercher")
//             ) {
//                 user.currentState = BOT_STATES.AWAITING_DURATION;
//                 user.searchCriteria = {}; // Réinitialise les critères de recherche
//                 user.lastSearchResults = []; // Réinitialise les derniers résultats
//                 botResponse =
//                     "📍 D'accord, vous cherchez une maison à Kinshasa (RDC). Pour quelle durée souhaitez-vous louer ?\n\nChoisissez parmi :\n🕐 24h (Une journée)\n📆 Quelques jours\n📅 Des mois";
//             } else if (
//                 normalizedUserMessage.includes("2") ||
//                 normalizedUserMessage.includes("mettre")
//             ) {
//                 user.currentState = BOT_STATES.PUT_HOUSE_START;
//                 botResponse =
//                     "🏠 Super ! Pour mettre votre logement en ligne, veuillez décrire votre bien (type, commune, prix, nombre de chambres, etc.). Nous vous guiderons pas à pas.";
//             } else {
//                 botResponse =
//                     "Désolé, je n'ai pas compris votre choix. Veuillez choisir '1' pour rechercher ou '2' pour mettre un logement.";
//             }
//             break;

//         case BOT_STATES.AWAITING_DURATION:
//             if (
//                 normalizedUserMessage.includes("24h") ||
//                 normalizedUserMessage.includes("journée")
//             ) {
//                 user.searchCriteria.duration = "24h";
//                 user.currentState = BOT_STATES.AWAITING_COMMUNE;
//                 botResponse =
//                     "🌍 Ok pour une journée. Dans quelle commune de Kinshasa cherchez-vous une maison ?\n\nSuggestions : Gombe, Ngaliema, Masina, Limete...";
//             } else if (
//                 normalizedUserMessage.includes("quelques jours") ||
//                 normalizedUserMessage.includes("jours")
//             ) {
//                 user.searchCriteria.duration = "Quelques jours";
//                 user.currentState = BOT_STATES.AWAITING_COMMUNE;
//                 botResponse =
//                     "🌍 Ok pour quelques jours. Dans quelle commune de Kinshasa cherchez-vous une maison ?\n\nSuggestions : Gombe, Ngaliema, Masina, Limete...";
//             } else if (
//                 normalizedUserMessage.includes("mois") ||
//                 normalizedUserMessage.includes("des mois")
//             ) {
//                 user.searchCriteria.duration = "Des mois";
//                 user.currentState = BOT_STATES.AWAITING_COMMUNE;
//                 botResponse =
//                     "🌍 Ok pour des mois. Dans quelle commune de Kinshasa cherchez-vous une maison ?\n\nSuggestions : Gombe, Ngaliema, Masina, Limete...";
//             } else {
//                 botResponse =
//                     "Veuillez choisir une durée valide : '24h', 'Quelques jours' ou 'Des mois'.";
//             }
//             break;

//         case BOT_STATES.AWAITING_COMMUNE:
//             if (normalizedUserMessage.length > 2) {
//                 user.searchCriteria.commune = normalizedUserMessage;
//                 user.currentState = BOT_STATES.AWAITING_PRICE;
//                 botResponse = `💰 Quelle est la tranche de prix souhaitée pour un logement à ${user.searchCriteria.commune} ? (Ex: 250, 400, 1000)`;
//             } else {
//                 botResponse =
//                     "Veuillez entrer une commune valide (ex: Gombe, Ngaliema).";
//             }
//             break;

//         case BOT_STATES.AWAITING_PRICE:
//             const price = parseFloat(normalizedUserMessage);
//             if (!isNaN(price) && price > 0) {
//                 user.searchCriteria.price = price;
//                 user.currentState = BOT_STATES.AWAITING_TYPE;
//                 botResponse = `🏠 Quel type de bien immobilier cherchez-vous pour un budget autour de ${price}$ ?\n\nChoisissez parmi :\n1. Appartement\n2. Maison de passage (meublée)\n3. Maison à louer (résidence)\n4. Hôtel`;
//             } else {
//                 botResponse =
//                     "Veuillez entrer un montant valide pour votre budget (ex: 300, 500).";
//             }
//             break;

//         case BOT_STATES.AWAITING_TYPE:
//             let houseType = "";
//             if (
//                 normalizedUserMessage.includes("1") ||
//                 normalizedUserMessage.includes("appartement")
//             ) {
//                 houseType = "Appartement";
//             } else if (
//                 normalizedUserMessage.includes("2") ||
//                 normalizedUserMessage.includes("maison de passage") ||
//                 normalizedUserMessage.includes("meublée")
//             ) {
//                 houseType = "Maison de passage (meublée)";
//             } else if (
//                 normalizedUserMessage.includes("3") ||
//                 normalizedUserMessage.includes("maison à louer") ||
//                 normalizedUserMessage.includes("résidence")
//             ) {
//                 houseType = "Maison à louer (résidence)";
//             } else if (
//                 normalizedUserMessage.includes("4") ||
//                 normalizedUserMessage.includes("hôtel")
//             ) {
//                 houseType = "Hôtel";
//             } else {
//                 botResponse =
//                     "Veuillez choisir un type de bien valide : 'Appartement', 'Maison de passage', 'Maison à louer' ou 'Hôtel'.";
//                 break;
//             }

//             user.searchCriteria.type = houseType;
//             user.currentState = BOT_STATES.DISPLAYING_RESULTS;

//             let priceRangeFilter = "";
//             if (user.searchCriteria.price < 200) {
//                 priceRangeFilter = "Moins de 200$";
//             } else if (
//                 user.searchCriteria.price >= 200 &&
//                 user.searchCriteria.price <= 500
//             ) {
//                 priceRangeFilter = "Entre 200$ et 500$";
//             } else {
//                 priceRangeFilter = "Plus de 500$";
//             }

//             const query = {
//                 country: "République Démocratique du Congo",
//                 city: "Kinshasa",
//                 duration: user.searchCriteria.duration,
//                 commune: new RegExp(user.searchCriteria.commune, "i"),
//                 priceRange: priceRangeFilter,
//                 type: user.searchCriteria.type,
//                 isAvailable: true,
//             };

//             const foundHouses = await House.find(query).limit(5);

//             if (foundHouses.length > 0) {
//                 let resultsMessage = `🔍 Voici les ${user.searchCriteria.type}s disponibles à ${user.searchCriteria.commune} pour ${user.searchCriteria.duration} dans la tranche de ${priceRangeFilter} :\n\n`;
//                 user.lastSearchResults = [];

//                 foundHouses.forEach((house, index) => {
//                     resultsMessage += `${index + 1}. ${
//                         house.description
//                     } (Prix: ${house.price}$)\nRef: ${house.reference}\n\n`;
//                     user.lastSearchResults.push({
//                         houseId: house._id,
//                         reference: house.reference,
//                     });
//                 });

//                 botResponse =
//                     resultsMessage +
//                     "\nQuel logement vous intéresse ? Veuillez saisir sa référence (ex: KH-APT-001) si vous souhaitez en savoir plus ou 'menu' pour revenir au menu principal.";
//                 user.currentState = BOT_STATES.AWAITING_INTEREST;
//             } else {
//                 botResponse =
//                     "Désolé, nous n'avons trouvé aucun logement correspondant à vos critères.\nSouhaitez-vous :\n1. Refaire une recherche\n2. Revenir au menu principal";
//                 user.currentState = BOT_STATES.AWAITING_MAIN_MENU_CHOICE;
//             }
//             break;

//         case BOT_STATES.AWAITING_INTEREST:
//             const interestedRef = normalizedUserMessage.toUpperCase();
//             const foundInLastResults = user.lastSearchResults.find(
//                 (item) => item.reference === interestedRef
//             );

//             if (foundInLastResults) {
//                 const selectedHouse = await House.findById(
//                     foundInLastResults.houseId
//                 );
//                 if (selectedHouse) {
//                     botResponse = `Excellent choix ! Vous êtes intéressé(e) par le logement "${selectedHouse.description}" (Ref: ${selectedHouse.reference}).\n\nUn membre de notre équipe vous contactera sous peu pour vous fournir plus de détails et organiser une éventuelle visite. Veuillez laisser votre numéro de téléphone ou votre adresse e-mail si vous souhaitez être contacté(e) plus rapidement, ou notre équipe utilisera votre numéro WhatsApp.`;
//                     user.currentState = BOT_STATES.START; // Réinitialise l'état pour une nouvelle interaction
//                 } else {
//                     botResponse =
//                         "Désolé, je n'ai pas pu trouver les détails de ce logement. La référence est peut-être ancienne. Veuillez refaire une recherche ou saisir 'menu' pour revenir au menu principal.";
//                     user.currentState = BOT_STATES.AWAITING_MAIN_MENU_CHOICE;
//                 }
//             } else if (normalizedUserMessage === "menu") {
//                 user.currentState = BOT_STATES.START;
//                 botResponse =
//                     "🏡 Bienvenue chez KonnectHouse, votre service de recherche de maison !\n\nChoisissez une option :\n1. 🔍 Rechercher une maison\n2. 🏠 Mettre votre logement";
//             } else {
//                 botResponse =
//                     "Référence invalide. Veuillez saisir la référence exacte du logement qui vous intéresse (ex: KH-APT-001) ou 'menu' pour revenir au menu principal.";
//             }
//             break;

//         case BOT_STATES.PUT_HOUSE_START:
//             // Pour l'instant, juste un message et on revient au début
//             botResponse =
//                 "Merci pour les informations initiales. Nous allons commencer à collecter les détails de votre logement. Veuillez me donner le type de bien (Appartement, Maison, Hôtel) :";
//             // L'état devrait passer à AWAITING_PUT_HOUSE_TYPE ou similaire, mais pour l'exemple, revenons à START
//             user.currentState = BOT_STATES.START;
//             break;

//         default:
//             botResponse =
//                 "Une erreur est survenue dans la conversation. Veuillez taper 'bonjour' pour recommencer.";
//             user.currentState = BOT_STATES.START;
//             break;
//     }

//     await user.save(); // Sauvegarde l'état mis à jour de l'utilisateur
//     await Log.create({
//         level: "info",
//         message: `User ${userPhoneNumber} in state ${user.currentState}, bot replied: ${botResponse}`,
//         meta: {
//             userId: user._id,
//             userState: user.currentState,
//             userMessage: userMessage,
//         },
//     });

//     return botResponse;
// }

// // Cette fonction est désormais juste un "wrapper" pour le webhook WhatsApp
// exports.converseWithIA = async (req, res) => {
//     // Dans ce contexte, req.body.message et req.body.from sont déjà disponibles.
//     // L'argument 'res' n'est plus utilisé ici pour envoyer la réponse HTTP, car cela se fera dans le webhook.
//     const { message, from } = req.body;
//     try {
//         // Appelle la logique principale du bot qui retourne la réponse en chaîne de caractères
//         const botResponse = await getBotResponseForWhatsapp(from, message);
//         // Nous ne renvoyons PAS de res.json() ici. La réponse est juste retournée.
//         return botResponse;
//     } catch (error) {
//         console.error(
//             "Erreur dans converseWithIA (getBotResponseForWhatsapp) :",
//             error
//         );
//         await Log.create({
//             level: "error",
//             message: "Erreur lors de la récupération de la réponse du bot",
//             meta: {
//                 error: error.message,
//                 stack: error.stack,
//                 requestBody: req.body,
//             },
//         });
//         // En cas d'erreur grave, renvoie un message d'erreur générique
//         return "Désolé, une erreur interne est survenue lors du traitement de votre demande.";
//     }
// };

// controllers/iaController.js
const User = require("../models/User");
const House = require("../models/House");
const Log = require("../models/Log");

const BOT_STATES = {
    START: "START",
    AWAITING_MAIN_MENU_CHOICE: "AWAITING_MAIN_MENU_CHOICE",
    AWAITING_DURATION: "AWAITING_DURATION",
    AWAITING_COMMUNE: "AWAITING_COMMUNE",
    AWAITING_PRICE: "AWAITING_PRICE",
    AWAITING_TYPE: "AWAITING_TYPE",
    DISPLAYING_RESULTS: "DISPLAYING_RESULTS",
    AWAITING_INTEREST: "AWAITING_INTEREST",
    AWAITING_USER_NAME: "AWAITING_USER_NAME", // Nouvel état
    AWAITING_USER_PHONE: "AWAITING_USER_PHONE", // Nouvel état
    AWAITING_USER_ADDRESS: "AWAITING_USER_ADDRESS", // Nouvel état
    PUT_HOUSE_START: "PUT_HOUSE_START",
    AWAITING_LEAD_NAME: "AWAITING_LEAD_NAME", // État pour les leads (pas de résultats)
    AWAITING_LEAD_PHONE: "AWAITING_LEAD_PHONE",
};

async function getBotResponseForWhatsapp(userPhoneNumber, userMessage) {
    let botResponse = "";
    let user = await User.findOne({ phoneNumber: userPhoneNumber });
    const normalizedUserMessage = userMessage.toLowerCase().trim();

    if (!user || user.currentState === BOT_STATES.START) {
        user = await User.findOneAndUpdate(
            { phoneNumber: userPhoneNumber },
            {
                $set: {
                    currentState: BOT_STATES.AWAITING_MAIN_MENU_CHOICE,
                    searchCriteria: {},
                    lastSearchResults: [],
                    name: "", // Réinitialiser le nom et les autres données
                    address: "",
                },
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        botResponse =
            "🏡 Bienvenue chez KonnectHouse, votre service de recherche de maison !\n\nChoisissez une option :\n1. 🔍 Rechercher une maison\n2. 🏠 Mettre votre logement";
        await user.save();
        return botResponse;
    }

    // Gérer les cas où l'utilisateur tape "menu" à tout moment
    if (normalizedUserMessage === "menu") {
        user.currentState = BOT_STATES.START;
        await user.save();
        return await getBotResponseForWhatsapp(userPhoneNumber, "bonjour"); // On relance le flux de démarrage
    }

    switch (user.currentState) {
        case BOT_STATES.AWAITING_MAIN_MENU_CHOICE:
            if (normalizedUserMessage === "1") {
                user.currentState = BOT_STATES.AWAITING_DURATION;
                user.searchCriteria = {};
                user.lastSearchResults = [];
                botResponse =
                    "📍 D'accord, vous cherchez une maison à Kinshasa (RDC). Pour quelle durée souhaitez-vous louer ?\n\nChoisissez le chiffre correspondant :\n1. 🕐 24h (Une journée)\n2. 📆 Quelques jours\n3. 📅 Des mois";
            } else if (normalizedUserMessage === "2") {
                user.currentState = BOT_STATES.PUT_HOUSE_START;
                botResponse =
                    "🏠 Super ! Pour mettre votre logement en ligne, veuillez nous donner votre nom et votre numéro de téléphone. Un agent vous contactera pour les détails.";
            } else {
                botResponse =
                    "Désolé, je n'ai pas compris. Veuillez choisir le chiffre '1' pour rechercher ou '2' pour mettre un logement.";
            }
            break;

        case BOT_STATES.AWAITING_DURATION:
            const durations = ["24h", "Quelques jours", "Des mois"];
            const selectedDuration =
                durations[parseInt(normalizedUserMessage) - 1];
            if (selectedDuration) {
                user.searchCriteria.duration = selectedDuration;
                user.currentState = BOT_STATES.AWAITING_COMMUNE;
                botResponse =
                    "🌍 Ok. Dans quelle commune de Kinshasa cherchez-vous une maison ?\n\nSuggestions :\nGombe, Ngaliema, Masina, Limete...";
            } else {
                botResponse =
                    "Veuillez choisir un chiffre valide pour la durée : 1, 2 ou 3.";
            }
            break;

        case BOT_STATES.AWAITING_COMMUNE:
            if (normalizedUserMessage.length > 2) {
                user.searchCriteria.commune = userMessage.trim(); // Utilisation de userMessage pour préserver la casse
                user.currentState = BOT_STATES.AWAITING_PRICE;
                botResponse = `💰 Quel est votre budget pour un logement à ${user.searchCriteria.commune} ? (Ex: 250, 400, 1000)`;
            } else {
                botResponse = "Veuillez entrer une commune valide (ex: Gombe).";
            }
            break;

        case BOT_STATES.AWAITING_PRICE:
            const price = parseFloat(normalizedUserMessage);
            if (!isNaN(price) && price > 0) {
                user.searchCriteria.price = price;
                user.currentState = BOT_STATES.AWAITING_TYPE;
                botResponse = `🏠 Quel type de bien cherchez-vous ?\n\nChoisissez le chiffre correspondant :\n1. Appartement\n2. Maison de passage (meublée)\n3. Maison à louer (résidence)\n4. Hôtel`;
            } else {
                botResponse =
                    "Veuillez entrer un montant valide pour votre budget (ex: 300, 500).";
            }
            break;

        case BOT_STATES.AWAITING_TYPE:
            const types = [
                "Appartement",
                "Maison de passage (meublée)",
                "Maison à louer (résidence)",
                "Hôtel",
            ];
            const selectedType = types[parseInt(normalizedUserMessage) - 1];
            if (!selectedType) {
                botResponse =
                    "Veuillez choisir un chiffre valide pour le type de bien : 1, 2, 3 ou 4.";
                break;
            }
            user.searchCriteria.type = selectedType;
            user.currentState = BOT_STATES.DISPLAYING_RESULTS;

            const priceRangeFilter =
                user.searchCriteria.price < 200
                    ? "Moins de 200$"
                    : user.searchCriteria.price >= 200 &&
                      user.searchCriteria.price <= 500
                    ? "Entre 200$ et 500$"
                    : "Plus de 500$";
            const query = {
                city: "Kinshasa",
                duration: user.searchCriteria.duration,
                commune: new RegExp(user.searchCriteria.commune, "i"),
                priceRange: priceRangeFilter,
                type: user.searchCriteria.type,
                isAvailable: true,
            };
            const foundHouses = await House.find(query).limit(5);

            if (foundHouses.length > 0) {
                let resultsMessage = `🔍 Voici les ${user.searchCriteria.type}s disponibles à ${user.searchCriteria.commune} :\n\n`;
                user.lastSearchResults = [];
                foundHouses.forEach((house, index) => {
                    resultsMessage += `${index + 1}. ${
                        house.description
                    } (Prix: ${house.price}$)\nRéférence: ${
                        house.reference
                    }\n\n`;
                    user.lastSearchResults.push({
                        houseId: house._id,
                        reference: house.reference,
                    });
                });
                botResponse =
                    resultsMessage +
                    `Quel logement vous intéresse ? Entrez le numéro correspondant (ex: 1) ou 'menu' pour revenir au menu principal.`;
                user.currentState = BOT_STATES.AWAITING_INTEREST;
            } else {
                user.currentState = BOT_STATES.AWAITING_LEAD_NAME;
                botResponse =
                    "Désolé, nous n'avons trouvé aucun logement correspondant à vos critères.\nPour que nous puissions vous notifier lorsqu'un logement sera disponible, veuillez nous laisser vos informations.\n\nQuel est votre nom ?";
            }
            break;

        case BOT_STATES.AWAITING_INTEREST:
            const selectedIndex = parseInt(normalizedUserMessage) - 1;
            if (
                !isNaN(selectedIndex) &&
                selectedIndex >= 0 &&
                selectedIndex < user.lastSearchResults.length
            ) {
                const selectedHouseRef =
                    user.lastSearchResults[selectedIndex].reference;
                user.searchCriteria.selectedHouseRef = selectedHouseRef; // Stocker la référence
                user.currentState = BOT_STATES.AWAITING_USER_NAME;
                botResponse = `Vous avez sélectionné le logement avec la référence ${selectedHouseRef}. Pour confirmer votre choix et pour que notre équipe vous contacte, veuillez nous donner votre nom complet.`;
            } else {
                botResponse =
                    "Choix invalide. Veuillez entrer le numéro du logement qui vous intéresse ou 'menu' pour revenir au menu.";
            }
            break;

        case BOT_STATES.AWAITING_USER_NAME:
            user.name = userMessage.trim();
            user.currentState = BOT_STATES.AWAITING_USER_PHONE;
            botResponse = `Merci ${user.name}. Veuillez maintenant nous donner un numéro de téléphone où notre équipe peut vous joindre.`;
            break;

        case BOT_STATES.AWAITING_USER_PHONE:
            user.phoneNumber = userMessage.trim(); // Met à jour le numéro de téléphone si l'utilisateur en donne un autre
            user.currentState = BOT_STATES.AWAITING_USER_ADDRESS;
            botResponse = `Parfait. Pour terminer, veuillez nous indiquer votre adresse actuelle.`;
            break;

        case BOT_STATES.AWAITING_USER_ADDRESS:
            user.address = userMessage.trim();
            const selectedHouse = await House.findOne({
                reference: user.searchCriteria.selectedHouseRef,
            });
            const finalMessage = `🎉 Félicitations ${user.name} !\n\nVoici le récapitulatif de votre sélection :\n\nLogement : ${selectedHouse.description}\nRéférence : ${selectedHouse.reference}\nCommune : ${selectedHouse.commune}\nType : ${selectedHouse.type}\nDurée : ${selectedHouse.duration}\nBudget : ${selectedHouse.price}$\n\nNous avons enregistré vos informations et votre demande. L'équipe KonnectHouse vous contactera sous peu au ${user.phoneNumber} à votre adresse ${user.address} pour finaliser la procédure.\n\nMerci de votre confiance !`;
            botResponse = finalMessage;
            user.currentState = BOT_STATES.START; // On réinitialise l'état
            break;

        case BOT_STATES.AWAITING_LEAD_NAME:
            user.name = userMessage.trim();
            user.currentState = BOT_STATES.AWAITING_LEAD_PHONE;
            botResponse = `Merci ${user.name}. Quel est votre numéro de téléphone pour que notre équipe vous contacte ?`;
            break;

        case BOT_STATES.AWAITING_LEAD_PHONE:
            user.phoneNumber = userMessage.trim();
            const leadMessage = `🎉 Merci pour votre intérêt !\n\nNous avons enregistré votre demande de logement avec les critères suivants :\n\nCommune : ${user.searchCriteria.commune}\nDurée : ${user.searchCriteria.duration}\nType : ${user.searchCriteria.type}\nBudget : ${user.searchCriteria.price}$\n\nVous serez notifié dès qu'un logement correspondant à votre recherche sera disponible.`;
            botResponse = leadMessage;
            user.currentState = BOT_STATES.START;
            break;

        default:
            botResponse =
                "Désolé, une erreur est survenue. Veuillez taper 'menu' pour recommencer.";
            user.currentState = BOT_STATES.START;
            break;
    }

    await user.save();
    return botResponse;
}

exports.converseWithIA = async (req, res) => {
    const { message, from } = req.body;
    try {
        const botResponse = await getBotResponseForWhatsapp(from, message);
        return botResponse;
    } catch (error) {
        console.error("Erreur dans getBotResponseForWhatsapp :", error);
        return "Désolé, une erreur interne est survenue. Veuillez réessayer plus tard.";
    }
};
