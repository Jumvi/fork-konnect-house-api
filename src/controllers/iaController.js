// // // controllers/iaController.js
// // const User = require("../models/User");
// // const House = require("../models/House");
// // const Log = require("../models/Log");

// // const BOT_STATES = {
// //     START: "START",
// //     AWAITING_MAIN_MENU_CHOICE: "AWAITING_MAIN_MENU_CHOICE",
// //     AWAITING_DURATION: "AWAITING_DURATION",
// //     AWAITING_COMMUNE: "AWAITING_COMMUNE",
// //     AWAITING_PRICE: "AWAITING_PRICE",
// //     AWAITING_TYPE: "AWAITING_TYPE",
// //     DISPLAYING_RESULTS: "DISPLAYING_RESULTS",
// //     AWAITING_INTEREST: "AWAITING_INTEREST",
// //     AWAITING_USER_NAME: "AWAITING_USER_NAME", // Nouvel état
// //     AWAITING_USER_PHONE: "AWAITING_USER_PHONE", // Nouvel état
// //     AWAITING_USER_ADDRESS: "AWAITING_USER_ADDRESS", // Nouvel état
// //     PUT_HOUSE_START: "PUT_HOUSE_START",
// //     AWAITING_LEAD_NAME: "AWAITING_LEAD_NAME", // État pour les leads (pas de résultats)
// //     AWAITING_LEAD_PHONE: "AWAITING_LEAD_PHONE",
// // };

// // async function getBotResponseForWhatsapp(userPhoneNumber, userMessage) {
// //     let botResponse = "";
// //     let user = await User.findOne({ phoneNumber: userPhoneNumber });
// //     const normalizedUserMessage = userMessage.toLowerCase().trim();

// //     if (!user || user.currentState === BOT_STATES.START) {
// //         user = await User.findOneAndUpdate(
// //             { phoneNumber: userPhoneNumber },
// //             {
// //                 $set: {
// //                     currentState: BOT_STATES.AWAITING_MAIN_MENU_CHOICE,
// //                     searchCriteria: {},
// //                     lastSearchResults: [],
// //                     name: "", // Réinitialiser le nom et les autres données
// //                     address: "",
// //                 },
// //             },
// //             { upsert: true, new: true, setDefaultsOnInsert: true }
// //         );
// //         botResponse =
// //             "🏡 Bienvenue chez KonnectHouse, votre service de recherche de maison !\n\nChoisissez une option :\n1. 🔍 Rechercher une maison\n2. 🏠 Mettre votre logement";
// //         await user.save();
// //         return botResponse;
// //     }

// //     // Gérer les cas où l'utilisateur tape "menu" à tout moment
// //     if (normalizedUserMessage === "menu") {
// //         user.currentState = BOT_STATES.START;
// //         await user.save();
// //         return await getBotResponseForWhatsapp(userPhoneNumber, "bonjour"); // On relance le flux de démarrage
// //     }

// //     switch (user.currentState) {
// //         case BOT_STATES.AWAITING_MAIN_MENU_CHOICE:
// //             if (normalizedUserMessage === "1") {
// //                 user.currentState = BOT_STATES.AWAITING_DURATION;
// //                 user.searchCriteria = {};
// //                 user.lastSearchResults = [];
// //                 botResponse =
// //                     "📍 D'accord, vous cherchez une maison à Kinshasa (RDC). Pour quelle durée souhaitez-vous louer ?\n\nChoisissez le chiffre correspondant :\n1. 🕐 24h (Une journée)\n2. 📆 Quelques jours\n3. 📅 Des mois";
// //             } else if (normalizedUserMessage === "2") {
// //                 user.currentState = BOT_STATES.PUT_HOUSE_START;
// //                 botResponse =
// //                     "🏠 Super ! Pour mettre votre logement en ligne, veuillez nous donner votre nom et votre numéro de téléphone. Un agent vous contactera pour les détails.";
// //             } else {
// //                 botResponse =
// //                     "Désolé, je n'ai pas compris. Veuillez choisir le chiffre '1' pour rechercher ou '2' pour mettre un logement.";
// //             }
// //             break;

// //         case BOT_STATES.AWAITING_DURATION:
// //             const durations = ["24h", "Quelques jours", "Des mois"];
// //             const selectedDuration =
// //                 durations[parseInt(normalizedUserMessage) - 1];
// //             if (selectedDuration) {
// //                 user.searchCriteria.duration = selectedDuration;
// //                 user.currentState = BOT_STATES.AWAITING_COMMUNE;
// //                 botResponse =
// //                     "🌍 Ok. Dans quelle commune de Kinshasa cherchez-vous une maison ?\n\nSuggestions :\nGombe, Ngaliema, Masina, Limete...";
// //             } else {
// //                 botResponse =
// //                     "Veuillez choisir un chiffre valide pour la durée : 1, 2 ou 3.";
// //             }
// //             break;

// //         case BOT_STATES.AWAITING_COMMUNE:
// //             if (normalizedUserMessage.length > 2) {
// //                 user.searchCriteria.commune = userMessage.trim(); // Utilisation de userMessage pour préserver la casse
// //                 user.currentState = BOT_STATES.AWAITING_PRICE;
// //                 botResponse = `💰 Quel est votre budget pour un logement à ${user.searchCriteria.commune} ? (Ex: 250, 400, 1000)`;
// //             } else {
// //                 botResponse = "Veuillez entrer une commune valide (ex: Gombe).";
// //             }
// //             break;

// //         case BOT_STATES.AWAITING_PRICE:
// //             const price = parseFloat(normalizedUserMessage);
// //             if (!isNaN(price) && price > 0) {
// //                 user.searchCriteria.price = price;
// //                 user.currentState = BOT_STATES.AWAITING_TYPE;
// //                 botResponse = `🏠 Quel type de bien cherchez-vous ?\n\nChoisissez le chiffre correspondant :\n1. Appartement\n2. Maison de passage (meublée)\n3. Maison à louer (résidence)\n4. Hôtel`;
// //             } else {
// //                 botResponse =
// //                     "Veuillez entrer un montant valide pour votre budget (ex: 300, 500).";
// //             }
// //             break;

// //         case BOT_STATES.AWAITING_TYPE:
// //             const types = [
// //                 "Appartement",
// //                 "Maison de passage (meublée)",
// //                 "Maison à louer (résidence)",
// //                 "Hôtel",
// //             ];
// //             const selectedType = types[parseInt(normalizedUserMessage) - 1];
// //             if (!selectedType) {
// //                 botResponse =
// //                     "Veuillez choisir un chiffre valide pour le type de bien : 1, 2, 3 ou 4.";
// //                 break;
// //             }
// //             user.searchCriteria.type = selectedType;
// //             user.currentState = BOT_STATES.DISPLAYING_RESULTS;

// //             const priceRangeFilter =
// //                 user.searchCriteria.price < 200
// //                     ? "Moins de 200$"
// //                     : user.searchCriteria.price >= 200 &&
// //                       user.searchCriteria.price <= 500
// //                     ? "Entre 200$ et 500$"
// //                     : "Plus de 500$";
// //             const query = {
// //                 city: "Kinshasa",
// //                 duration: user.searchCriteria.duration,
// //                 commune: new RegExp(user.searchCriteria.commune, "i"),
// //                 priceRange: priceRangeFilter,
// //                 type: user.searchCriteria.type,
// //                 isAvailable: true,
// //             };
// //             const foundHouses = await House.find(query).limit(5);

// //             if (foundHouses.length > 0) {
// //                 let resultsMessage = `🔍 Voici les ${user.searchCriteria.type}s disponibles à ${user.searchCriteria.commune} :\n\n`;
// //                 user.lastSearchResults = [];
// //                 foundHouses.forEach((house, index) => {
// //                     resultsMessage += `${index + 1}. ${
// //                         house.description
// //                     } (Prix: ${house.price}$)\nRéférence: ${
// //                         house.reference
// //                     }\n\n`;
// //                     user.lastSearchResults.push({
// //                         houseId: house._id,
// //                         reference: house.reference,
// //                     });
// //                 });
// //                 botResponse =
// //                     resultsMessage +
// //                     `Quel logement vous intéresse ? Entrez le numéro correspondant (ex: 1) ou 'menu' pour revenir au menu principal.`;
// //                 user.currentState = BOT_STATES.AWAITING_INTEREST;
// //             } else {
// //                 user.currentState = BOT_STATES.AWAITING_LEAD_NAME;
// //                 botResponse =
// //                     "Désolé, nous n'avons trouvé aucun logement correspondant à vos critères.\nPour que nous puissions vous notifier lorsqu'un logement sera disponible, veuillez nous laisser vos informations.\n\nQuel est votre nom ?";
// //             }
// //             break;

// //         case BOT_STATES.AWAITING_INTEREST:
// //             const selectedIndex = parseInt(normalizedUserMessage) - 1;
// //             if (
// //                 !isNaN(selectedIndex) &&
// //                 selectedIndex >= 0 &&
// //                 selectedIndex < user.lastSearchResults.length
// //             ) {
// //                 const selectedHouseRef =
// //                     user.lastSearchResults[selectedIndex].reference;
// //                 user.searchCriteria.selectedHouseRef = selectedHouseRef; // Stocker la référence
// //                 user.currentState = BOT_STATES.AWAITING_USER_NAME;
// //                 botResponse = `Vous avez sélectionné le logement avec la référence ${selectedHouseRef}. Pour confirmer votre choix et pour que notre équipe vous contacte, veuillez nous donner votre nom complet.`;
// //             } else {
// //                 botResponse =
// //                     "Choix invalide. Veuillez entrer le numéro du logement qui vous intéresse ou 'menu' pour revenir au menu.";
// //             }
// //             break;

// //         case BOT_STATES.AWAITING_USER_NAME:
// //             user.name = userMessage.trim();
// //             user.currentState = BOT_STATES.AWAITING_USER_PHONE;
// //             botResponse = `Merci ${user.name}. Veuillez maintenant nous donner un numéro de téléphone où notre équipe peut vous joindre.`;
// //             break;

// //         case BOT_STATES.AWAITING_USER_PHONE:
// //             user.phoneNumber = userMessage.trim(); // Met à jour le numéro de téléphone si l'utilisateur en donne un autre
// //             user.currentState = BOT_STATES.AWAITING_USER_ADDRESS;
// //             botResponse = `Parfait. Pour terminer, veuillez nous indiquer votre adresse actuelle.`;
// //             break;

// //         case BOT_STATES.AWAITING_USER_ADDRESS:
// //             user.address = userMessage.trim();
// //             const selectedHouse = await House.findOne({
// //                 reference: user.searchCriteria.selectedHouseRef,
// //             });
// //             const finalMessage = `🎉 Félicitations ${user.name} !\n\nVoici le récapitulatif de votre sélection :\n\nLogement : ${selectedHouse.description}\nRéférence : ${selectedHouse.reference}\nCommune : ${selectedHouse.commune}\nType : ${selectedHouse.type}\nDurée : ${selectedHouse.duration}\nBudget : ${selectedHouse.price}$\n\nNous avons enregistré vos informations et votre demande. L'équipe KonnectHouse vous contactera sous peu au ${user.phoneNumber} à votre adresse ${user.address} pour finaliser la procédure.\n\nMerci de votre confiance !`;
// //             botResponse = finalMessage;
// //             user.currentState = BOT_STATES.START; // On réinitialise l'état
// //             break;

// //         case BOT_STATES.AWAITING_LEAD_NAME:
// //             user.name = userMessage.trim();
// //             user.currentState = BOT_STATES.AWAITING_LEAD_PHONE;
// //             botResponse = `Merci ${user.name}. Quel est votre numéro de téléphone pour que notre équipe vous contacte ?`;
// //             break;

// //         case BOT_STATES.AWAITING_LEAD_PHONE:
// //             user.phoneNumber = userMessage.trim();
// //             const leadMessage = `🎉 Merci pour votre intérêt !\n\nNous avons enregistré votre demande de logement avec les critères suivants :\n\nCommune : ${user.searchCriteria.commune}\nDurée : ${user.searchCriteria.duration}\nType : ${user.searchCriteria.type}\nBudget : ${user.searchCriteria.price}$\n\nVous serez notifié dès qu'un logement correspondant à votre recherche sera disponible.`;
// //             botResponse = leadMessage;
// //             user.currentState = BOT_STATES.START;
// //             break;

// //         default:
// //             botResponse =
// //                 "Désolé, une erreur est survenue. Veuillez taper 'menu' pour recommencer.";
// //             user.currentState = BOT_STATES.START;
// //             break;
// //     }

// //     await user.save();
// //     return botResponse;
// // }

// // exports.converseWithIA = async (req, res) => {
// //     const { message, from } = req.body;
// //     try {
// //         const botResponse = await getBotResponseForWhatsapp(from, message);
// //         return botResponse;
// //     } catch (error) {
// //         console.error("Erreur dans getBotResponseForWhatsapp :", error);
// //         return "Désolé, une erreur interne est survenue. Veuillez réessayer plus tard.";
// //     }
// // };

// // controllers/iaController.js

// const User = require("../models/User");
// const House = require("../models/House");
// const Log = require("../models/Log");

// const BOT_STATES = {
//     START: "START",
//     AWAITING_MAIN_MENU_CHOICE: "AWAITING_MAIN_MENU_CHOICE",
//     AWAITING_DURATION: "AWAITING_DURATION",
//     AWAITING_COMMUNE: "AWAITING_COMMUNE",
//     AWAITING_PRICE: "AWAITING_PRICE",
//     AWAITING_TYPE: "AWAITING_TYPE",
//     DISPLAYING_RESULTS: "DISPLAYING_RESULTS",
//     AWAITING_INTEREST: "AWAITING_INTEREST",
//     AWAITING_USER_NAME: "AWAITING_USER_NAME",
//     AWAITING_USER_PHONE: "AWAITING_USER_PHONE",
//     AWAITING_USER_ADDRESS: "AWAITING_USER_ADDRESS",
//     PUT_HOUSE_START: "PUT_HOUSE_START",
//     AWAITING_LEAD_NAME: "AWAITING_LEAD_NAME",
//     AWAITING_LEAD_PHONE: "AWAITING_LEAD_PHONE",
//     AWAITING_PUT_HOUSE_TYPE: "AWAITING_PUT_HOUSE_TYPE",
//     AWAITING_PUT_HOUSE_COMMUNE: "AWAITING_PUT_HOUSE_COMMUNE",
//     AWAITING_PUT_HOUSE_PRICE: "AWAITING_PUT_HOUSE_PRICE",
//     AWAITING_PUT_HOUSE_DESCRIPTION: "AWAITING_PUT_HOUSE_DESCRIPTION",
//     AWAITING_PUT_HOUSE_ROOMS: "AWAITING_PUT_HOUSE_ROOMS",
//     AWAITING_PUT_HOUSE_BATHROOMS: "AWAITING_PUT_HOUSE_BATHROOMS",
//     AWAITING_PUT_HOUSE_AVAILABILITY: "AWAITING_PUT_HOUSE_AVAILABILITY",
//     CONFIRM_PUT_HOUSE: "CONFIRM_PUT_HOUSE",
// };

// async function getBotResponseForWhatsapp(userPhoneNumber, userMessage) {
//     let botResponse = "";
//     let user = await User.findOne({ phoneNumber: userPhoneNumber });
//     const normalizedUserMessage = userMessage.toLowerCase().trim();

//     if (!user || user.currentState === BOT_STATES.START) {
//         user = await User.findOneAndUpdate(
//             { phoneNumber: userPhoneNumber },
//             {
//                 $set: {
//                     currentState: BOT_STATES.AWAITING_MAIN_MENU_CHOICE,
//                     searchCriteria: {},
//                     lastSearchResults: [],
//                     name: "",
//                     address: "",
//                 },
//                 $unset: { houseToPut: "" },
//             },
//             { upsert: true, new: true, setDefaultsOnInsert: true }
//         );
//         botResponse =
//             "🏡 Bienvenue chez KonnectHouse, votre service de recherche de maison !\n\nChoisissez une option :\n1. 🔍 Rechercher une maison\n2. 🏠 Mettre votre logement";
//         await user.save();
//         return botResponse;
//     }

//     if (normalizedUserMessage === "menu") {
//         user.currentState = BOT_STATES.START;
//         await user.save();
//         return await getBotResponseForWhatsapp(userPhoneNumber, "bonjour");
//     }

//     switch (user.currentState) {
//         case BOT_STATES.AWAITING_MAIN_MENU_CHOICE:
//             if (normalizedUserMessage === "1") {
//                 user.currentState = BOT_STATES.AWAITING_DURATION;
//                 user.searchCriteria = {};
//                 user.lastSearchResults = [];
//                 botResponse =
//                     "📍 D'accord, vous cherchez une maison à Kinshasa (RDC). Pour quelle durée souhaitez-vous louer ?\n\nChoisissez le chiffre correspondant :\n1. 🕐 24h (Une journée)\n2. 📆 Quelques jours\n3. 📅 Des mois";
//             } else if (normalizedUserMessage === "2") {
//                 user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_TYPE;
//                 user.houseToPut = { postedBy: userPhoneNumber };
//                 botResponse =
//                     "🏠 Super ! Quel type de bien voulez-vous mettre en location ?\n\nChoisissez le chiffre :\n1. Appartement\n2. Maison de passage (meublée)\n3. Maison à louer (résidence)\n4. Hôtel";
//             } else {
//                 botResponse =
//                     "Désolé, je n'ai pas compris. Veuillez choisir le chiffre '1' pour rechercher ou '2' pour mettre un logement.";
//             }
//             break;

//         case BOT_STATES.AWAITING_DURATION:
//             const durations = ["24h", "Quelques jours", "Des mois"];
//             const selectedDuration =
//                 durations[parseInt(normalizedUserMessage) - 1];
//             if (selectedDuration) {
//                 user.searchCriteria.duration = selectedDuration;
//                 user.currentState = BOT_STATES.AWAITING_COMMUNE;
//                 botResponse =
//                     "🌍 Ok. Dans quelle commune de Kinshasa cherchez-vous une maison ?\n\nSuggestions :\nGombe, Ngaliema, Masina, Limete...";
//             } else {
//                 botResponse =
//                     "Veuillez choisir un chiffre valide pour la durée : 1, 2 ou 3.";
//             }
//             break;

//         case BOT_STATES.AWAITING_COMMUNE:
//             if (normalizedUserMessage.length > 2) {
//                 user.searchCriteria.commune = userMessage.trim();
//                 user.currentState = BOT_STATES.AWAITING_PRICE;
//                 botResponse = `💰 Quel est votre budget pour un logement à ${user.searchCriteria.commune} ? (Ex: 250, 400, 1000)`;
//             } else {
//                 botResponse = "Veuillez entrer une commune valide (ex: Gombe).";
//             }
//             break;

//         case BOT_STATES.AWAITING_PRICE:
//             const price = parseFloat(normalizedUserMessage);
//             if (!isNaN(price) && price > 0) {
//                 user.searchCriteria.price = price;
//                 user.currentState = BOT_STATES.AWAITING_TYPE;
//                 botResponse = `🏠 Quel type de bien cherchez-vous ?\n\nChoisissez le chiffre correspondant :\n1. Appartement\n2. Maison de passage (meublée)\n3. Maison à louer (résidence)\n4. Hôtel`;
//             } else {
//                 botResponse =
//                     "Veuillez entrer un montant valide pour votre budget (ex: 300, 500).";
//             }
//             break;

//         case BOT_STATES.AWAITING_TYPE:
//             const types = [
//                 "Appartement",
//                 "Maison de passage (meublée)",
//                 "Maison à louer (résidence)",
//                 "Hôtel",
//             ];
//             const selectedType = types[parseInt(normalizedUserMessage) - 1];
//             if (!selectedType) {
//                 botResponse =
//                     "Veuillez choisir un chiffre valide pour le type de bien : 1, 2, 3 ou 4.";
//                 break;
//             }
//             user.searchCriteria.type = selectedType;
//             user.currentState = BOT_STATES.DISPLAYING_RESULTS;

//             const priceRangeFilter =
//                 user.searchCriteria.price < 200
//                     ? "Moins de 200$"
//                     : user.searchCriteria.price >= 200 &&
//                       user.searchCriteria.price <= 500
//                     ? "Entre 200$ et 500$"
//                     : "Plus de 500$";
//             const query = {
//                 city: "Kinshasa",
//                 duration: user.searchCriteria.duration,
//                 commune: new RegExp(user.searchCriteria.commune, "i"),
//                 priceRange: priceRangeFilter,
//                 type: user.searchCriteria.type,
//                 isAvailable: true,
//             };
//             const foundHouses = await House.find(query).limit(5);

//             if (foundHouses.length > 0) {
//                 let resultsMessage = `🔍 Voici les ${user.searchCriteria.type}s disponibles à ${user.searchCriteria.commune} :\n\n`;
//                 user.lastSearchResults = [];
//                 foundHouses.forEach((house, index) => {
//                     resultsMessage += `${index + 1}. ${
//                         house.description
//                     } (Prix: ${house.price}$)\nRéférence: ${
//                         house.reference
//                     }\n\n`;
//                     user.lastSearchResults.push({
//                         houseId: house._id,
//                         reference: house.reference,
//                     });
//                 });
//                 botResponse =
//                     resultsMessage +
//                     `Quel logement vous intéresse ? Entrez le numéro correspondant (ex: 1) ou 'menu' pour revenir au menu principal.`;
//                 user.currentState = BOT_STATES.AWAITING_INTEREST;
//             } else {
//                 user.currentState = BOT_STATES.AWAITING_LEAD_NAME;
//                 botResponse =
//                     "Désolé, nous n'avons trouvé aucun logement correspondant à vos critères.\nPour que nous puissions vous notifier lorsqu'un logement sera disponible, veuillez nous laisser vos informations.\n\nQuel est votre nom ?";
//             }
//             break;

//         case BOT_STATES.AWAITING_INTEREST:
//             const selectedIndex = parseInt(normalizedUserMessage) - 1;
//             if (
//                 !isNaN(selectedIndex) &&
//                 selectedIndex >= 0 &&
//                 selectedIndex < user.lastSearchResults.length
//             ) {
//                 const selectedHouseRef =
//                     user.lastSearchResults[selectedIndex].reference;
//                 user.searchCriteria.selectedHouseRef = selectedHouseRef;
//                 user.currentState = BOT_STATES.AWAITING_USER_NAME;
//                 botResponse = `Vous avez sélectionné le logement avec la référence ${selectedHouseRef}. Pour confirmer votre choix et pour que notre équipe vous contacte, veuillez nous donner votre nom complet.`;
//             } else {
//                 botResponse =
//                     "Choix invalide. Veuillez entrer le numéro du logement qui vous intéresse ou 'menu' pour revenir au menu.";
//             }
//             break;

//         case BOT_STATES.AWAITING_USER_NAME:
//             user.name = userMessage.trim();
//             user.currentState = BOT_STATES.AWAITING_USER_PHONE;
//             botResponse = `Merci ${user.name}. Veuillez maintenant nous donner un numéro de téléphone où notre équipe peut vous joindre.`;
//             break;

//         case BOT_STATES.AWAITING_USER_PHONE:
//             user.phoneNumber = userMessage.trim();
//             user.currentState = BOT_STATES.AWAITING_USER_ADDRESS;
//             botResponse = `Parfait. Pour terminer, veuillez nous indiquer votre adresse actuelle.`;
//             break;

//         case BOT_STATES.AWAITING_USER_ADDRESS:
//             user.address = userMessage.trim();
//             const selectedHouse = await House.findOne({
//                 reference: user.searchCriteria.selectedHouseRef,
//             });
//             const finalMessage = `🎉 Félicitations ${user.name} !\n\nVoici le récapitulatif de votre sélection :\n\nLogement : ${selectedHouse.description}\nRéférence : ${selectedHouse.reference}\nCommune : ${selectedHouse.commune}\nType : ${selectedHouse.type}\nDurée : ${selectedHouse.duration}\nBudget : ${selectedHouse.price}$\n\nNous avons enregistré vos informations et votre demande. L'équipe KonnectHouse vous contactera sous peu au ${user.phoneNumber} à votre adresse ${user.address} pour finaliser la procédure.\n\nMerci de votre confiance !`;
//             botResponse = finalMessage;
//             user.currentState = BOT_STATES.START;
//             break;

//         case BOT_STATES.AWAITING_LEAD_NAME:
//             user.name = userMessage.trim();
//             user.currentState = BOT_STATES.AWAITING_LEAD_PHONE;
//             botResponse = `Merci ${user.name}. Quel est votre numéro de téléphone pour que notre équipe vous contacte ?`;
//             break;

//         case BOT_STATES.AWAITING_LEAD_PHONE:
//             user.phoneNumber = userMessage.trim();
//             const leadMessage = `🎉 Merci pour votre intérêt !\n\nNous avons enregistré votre demande de logement avec les critères suivants :\n\nCommune : ${user.searchCriteria.commune}\nDurée : ${user.searchCriteria.duration}\nType : ${user.searchCriteria.type}\nBudget : ${user.searchCriteria.price}$\n\nVous serez notifié dès qu'un logement correspondant à votre recherche sera disponible.`;
//             botResponse = leadMessage;
//             user.currentState = BOT_STATES.START;
//             break;

//         // --- NOUVEAUX CAS POUR LA FONCTIONNALITÉ "METTRE UN LOGEMENT" ---

//         case BOT_STATES.AWAITING_PUT_HOUSE_TYPE:
//             const houseTypes = [
//                 "Appartement",
//                 "Maison de passage (meublée)",
//                 "Maison à louer (résidence)",
//                 "Hôtel",
//             ];
//             const selectedHouseType =
//                 houseTypes[parseInt(normalizedUserMessage) - 1];
//             if (selectedHouseType) {
//                 user.houseToPut.type = selectedHouseType;
//                 user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_COMMUNE;
//                 botResponse = `📍 Dans quelle commune de Kinshasa se trouve ce ${selectedHouseType.toLowerCase()} ?\n\nSuggestions : Gombe, Ngaliema, Masina...`;
//             } else {
//                 botResponse =
//                     "Veuillez choisir un chiffre valide pour le type de bien : 1, 2, 3 ou 4.";
//             }
//             break;

//         case BOT_STATES.AWAITING_PUT_HOUSE_COMMUNE:
//             if (userMessage.length > 2) {
//                 user.houseToPut.commune = userMessage.trim();
//                 user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_PRICE;
//                 botResponse = `💰 Quel est le prix du loyer par mois pour ce bien à ${user.houseToPut.commune} ? (Entrez le chiffre uniquement, ex: 500)`;
//             } else {
//                 botResponse = "Veuillez entrer une commune valide (ex: Gombe).";
//             }
//             break;

//         case BOT_STATES.AWAITING_PUT_HOUSE_PRICE:
//             const putPrice = parseFloat(normalizedUserMessage);
//             if (!isNaN(putPrice) && putPrice > 0) {
//                 user.houseToPut.price = putPrice;
//                 user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_DESCRIPTION;
//                 botResponse = `📝 Parfait ! Veuillez décrire votre logement en quelques mots. Par exemple : 'Maison spacieuse avec 4 chambres et une cour'.`;
//             } else {
//                 botResponse =
//                     "Veuillez entrer un montant valide pour le prix du loyer (ex: 500).";
//             }
//             break;

//         case BOT_STATES.AWAITING_PUT_HOUSE_DESCRIPTION:
//             if (userMessage.length > 10) {
//                 user.houseToPut.description = userMessage.trim();
//                 user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_ROOMS;
//                 botResponse =
//                     "🛏️ Combien de chambres ce logement a-t-il ? (Entrez le chiffre)";
//             } else {
//                 botResponse =
//                     "La description est trop courte. Veuillez donner plus de détails sur le logement.";
//             }
//             break;

//         case BOT_STATES.AWAITING_PUT_HOUSE_ROOMS:
//             const numRooms = parseInt(normalizedUserMessage);
//             if (!isNaN(numRooms) && numRooms >= 0) {
//                 user.houseToPut.rooms = numRooms;
//                 user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_BATHROOMS;
//                 botResponse =
//                     "🛁 Combien de salles de bain y a-t-il ? (Entrez le chiffre)";
//             } else {
//                 botResponse =
//                     "Veuillez entrer un nombre de chambres valide (ex: 3).";
//             }
//             break;

//         case BOT_STATES.AWAITING_PUT_HOUSE_BATHROOMS:
//             const numBathrooms = parseInt(normalizedUserMessage);
//             if (!isNaN(numBathrooms) && numBathrooms >= 0) {
//                 user.houseToPut.bathrooms = numBathrooms;
//                 user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_AVAILABILITY;
//                 botResponse = `✅ Le logement est-il disponible pour la location ?\n\nRépondez par :\n1. Oui\n2. Non`;
//             } else {
//                 botResponse =
//                     "Veuillez entrer un nombre de salles de bain valide (ex: 2).";
//             }
//             break;

//         case BOT_STATES.AWAITING_PUT_HOUSE_AVAILABILITY:
//             const isAvailable =
//                 normalizedUserMessage === "1" ||
//                 normalizedUserMessage === "oui";
//             user.houseToPut.isAvailable = isAvailable;
//             user.currentState = BOT_STATES.CONFIRM_PUT_HOUSE;

//             // Générer une référence unique
//             const houseCount = await House.countDocuments({
//                 type: user.houseToPut.type,
//             });
//             const typeCode =
//                 user.houseToPut.type === "Appartement"
//                     ? "APT"
//                     : user.houseToPut.type === "Maison de passage (meublée)"
//                     ? "MSG"
//                     : user.houseToPut.type === "Maison à louer (résidence)"
//                     ? "RES"
//                     : "HTL";
//             const newRef = `KH-${typeCode}-${(houseCount + 1)
//                 .toString()
//                 .padStart(3, "0")}`;
//             user.houseToPut.reference = newRef;

//             botResponse = `Merci ! Voici le récapitulatif de votre logement :\n\nType : ${
//                 user.houseToPut.type
//             }\nCommune : ${user.houseToPut.commune}\nPrix : ${
//                 user.houseToPut.price
//             }$\nDescription : ${user.houseToPut.description}\nChambres : ${
//                 user.houseToPut.rooms
//             }\nSalles de bain : ${user.houseToPut.bathrooms}\nDisponibilité : ${
//                 isAvailable ? "Oui" : "Non"
//             }\n\nConfirmez-vous ces informations ? (Répondez par 'oui' ou 'non')`;
//             break;

//         case BOT_STATES.CONFIRM_PUT_HOUSE:
//             if (normalizedUserMessage === "oui") {
//                 const priceRangeFilter =
//                     user.houseToPut.price < 200
//                         ? "Moins de 200$"
//                         : user.houseToPut.price >= 200 &&
//                           user.houseToPut.price <= 500
//                         ? "Entre 200$ et 500$"
//                         : "Plus de 500$";

//                 const newHouse = new House({
//                     ...user.houseToPut,
//                     country: "République Démocratique du Congo",
//                     city: "Kinshasa",
//                     duration: "Des mois",
//                     priceRange: priceRangeFilter,
//                 });
//                 await newHouse.save();

//                 botResponse =
//                     "🎉 Félicitations ! Votre logement a été ajouté avec succès à notre plateforme. Notre équipe va vérifier les informations et vous contacter si nécessaire.\n\nMerci pour votre confiance ! Tapez 'menu' pour revenir au menu principal.";
//                 user.currentState = BOT_STATES.START;
//                 user.houseToPut = {};
//             } else {
//                 botResponse =
//                     "D'accord, nous n'avons pas enregistré le logement. Tapez '2' pour recommencer la saisie ou 'menu' pour revenir au menu principal.";
//                 user.currentState = BOT_STATES.AWAITING_MAIN_MENU_CHOICE;
//             }
//             break;

//         default:
//             botResponse =
//                 "Désolé, une erreur est survenue. Veuillez taper 'menu' pour recommencer.";
//             user.currentState = BOT_STATES.START;
//             break;
//     }

//     await user.save();
//     return botResponse;
// }

// exports.converseWithIA = async (req, res) => {
//     const { message, from } = req.body;
//     try {
//         const botResponse = await getBotResponseForWhatsapp(from, message);
//         return botResponse;
//     } catch (error) {
//         console.error("Erreur dans getBotResponseForWhatsapp :", error);
//         return "Désolé, une erreur interne est survenue. Veuillez réessayer plus tard.";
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
    AWAITING_USER_NAME: "AWAITING_USER_NAME",
    AWAITING_USER_PHONE: "AWAITING_USER_PHONE",
    AWAITING_USER_ADDRESS: "AWAITING_USER_ADDRESS",
    PUT_HOUSE_START: "PUT_HOUSE_START",
    AWAITING_LEAD_NAME: "AWAITING_LEAD_NAME",
    AWAITING_LEAD_PHONE: "AWAITING_LEAD_PHONE",
    AWAITING_PUT_HOUSE_TYPE: "AWAITING_PUT_HOUSE_TYPE",
    AWAITING_PUT_HOUSE_COMMUNE: "AWAITING_PUT_HOUSE_COMMUNE",
    AWAITING_PUT_HOUSE_PRICE: "AWAITING_PUT_HOUSE_PRICE",
    AWAITING_PUT_HOUSE_DESCRIPTION: "AWAITING_PUT_HOUSE_DESCRIPTION",
    AWAITING_PUT_HOUSE_ROOMS: "AWAITING_PUT_HOUSE_ROOMS",
    AWAITING_PUT_HOUSE_BATHROOMS: "AWAITING_PUT_HOUSE_BATHROOMS",
    AWAITING_PUT_HOUSE_AVAILABILITY: "AWAITING_PUT_HOUSE_AVAILABILITY",
    CONFIRM_PUT_HOUSE: "CONFIRM_PUT_HOUSE",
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
                    name: "",
                    address: "",
                },
                $unset: { houseToPut: "" },
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        botResponse =
            "🏡 Bienvenue chez KonnectHouse, votre service de recherche de maison !\n\nChoisissez une option :\n1. 🔍 Rechercher une maison\n2. 🏠 Mettre votre logement";
        await user.save();
        return botResponse;
    }

    if (normalizedUserMessage === "menu") {
        user.currentState = BOT_STATES.START;
        await user.save();
        return await getBotResponseForWhatsapp(userPhoneNumber, "bonjour");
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
                user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_TYPE;
                user.houseToPut = { postedBy: userPhoneNumber };
                botResponse =
                    "🏠 Super ! Quel type de bien voulez-vous mettre en location ?\n\nChoisissez le chiffre :\n1. Appartement\n2. Maison de passage (meublée)\n3. Maison à louer (résidence)\n4. Hôtel";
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
                user.searchCriteria.commune = userMessage.trim();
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
                user.searchCriteria.selectedHouseRef = selectedHouseRef;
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
            user.phoneNumber = userMessage.trim();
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
            user.currentState = BOT_STATES.START;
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

        // --- NOUVEAUX CAS POUR LA FONCTIONNALITÉ "METTRE UN LOGEMENT" ---

        case BOT_STATES.AWAITING_PUT_HOUSE_TYPE:
            const houseTypes = [
                "Appartement",
                "Maison de passage (meublée)",
                "Maison à louer (résidence)",
                "Hôtel",
            ];
            const selectedHouseType =
                houseTypes[parseInt(normalizedUserMessage) - 1];
            if (selectedHouseType) {
                user.houseToPut.type = selectedHouseType;
                user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_COMMUNE;
                botResponse = `📍 Dans quelle commune de Kinshasa se trouve ce ${selectedHouseType.toLowerCase()} ?\n\nSuggestions : Gombe, Ngaliema, Masina...`;
            } else {
                botResponse =
                    "Veuillez choisir un chiffre valide pour le type de bien : 1, 2, 3 ou 4.";
            }
            break;

        case BOT_STATES.AWAITING_PUT_HOUSE_COMMUNE:
            if (userMessage.length > 2) {
                user.houseToPut.commune = userMessage.trim();
                user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_PRICE;
                botResponse = `💰 Quel est le prix du loyer par mois pour ce bien à ${user.houseToPut.commune} ? (Entrez le chiffre uniquement, ex: 500)`;
            } else {
                botResponse = "Veuillez entrer une commune valide (ex: Gombe).";
            }
            break;

        case BOT_STATES.AWAITING_PUT_HOUSE_PRICE:
            const putPrice = parseFloat(normalizedUserMessage);
            if (!isNaN(putPrice) && putPrice > 0) {
                user.houseToPut.price = putPrice;
                user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_DESCRIPTION;
                botResponse = `📝 Parfait ! Veuillez décrire votre logement en quelques mots. Par exemple : 'Maison spacieuse avec 4 chambres et une cour'.`;
            } else {
                botResponse =
                    "Veuillez entrer un montant valide pour le prix du loyer (ex: 500).";
            }
            break;

        case BOT_STATES.AWAITING_PUT_HOUSE_DESCRIPTION:
            if (userMessage.length > 10) {
                user.houseToPut.description = userMessage.trim();
                user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_ROOMS;
                botResponse =
                    "🛏️ Combien de chambres ce logement a-t-il ? (Entrez le chiffre)";
            } else {
                botResponse =
                    "La description est trop courte. Veuillez donner plus de détails sur le logement.";
            }
            break;

        case BOT_STATES.AWAITING_PUT_HOUSE_ROOMS:
            const numRooms = parseInt(normalizedUserMessage);
            if (!isNaN(numRooms) && numRooms >= 0) {
                user.houseToPut.rooms = numRooms;
                user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_BATHROOMS;
                botResponse =
                    "🛁 Combien de salles de bain y a-t-il ? (Entrez le chiffre)";
            } else {
                botResponse =
                    "Veuillez entrer un nombre de chambres valide (ex: 3).";
            }
            break;

        case BOT_STATES.AWAITING_PUT_HOUSE_BATHROOMS:
            const numBathrooms = parseInt(normalizedUserMessage);
            if (!isNaN(numBathrooms) && numBathrooms >= 0) {
                user.houseToPut.bathrooms = numBathrooms;
                user.currentState = BOT_STATES.AWAITING_PUT_HOUSE_AVAILABILITY;
                botResponse = `✅ Le logement est-il disponible pour la location ?\n\nRépondez par :\n1. Oui\n2. Non`;
            } else {
                botResponse =
                    "Veuillez entrer un nombre de salles de bain valide (ex: 2).";
            }
            break;

        case BOT_STATES.AWAITING_PUT_HOUSE_AVAILABILITY:
            const isAvailable =
                normalizedUserMessage === "1" ||
                normalizedUserMessage === "oui";
            user.houseToPut.isAvailable = isAvailable;
            user.currentState = BOT_STATES.CONFIRM_PUT_HOUSE;

            // Générer une référence unique
            const houseCount = await House.countDocuments({
                type: user.houseToPut.type,
            });
            const typeCode =
                user.houseToPut.type === "Appartement"
                    ? "APT"
                    : user.houseToPut.type === "Maison de passage (meublée)"
                    ? "MSG"
                    : user.houseToPut.type === "Maison à louer (résidence)"
                    ? "RES"
                    : "HTL";
            const newRef = `KH-${typeCode}-${(houseCount + 1)
                .toString()
                .padStart(3, "0")}`;
            user.houseToPut.reference = newRef;

            botResponse = `Merci ! Voici le récapitulatif de votre logement :\n\nType : ${
                user.houseToPut.type
            }\nCommune : ${user.houseToPut.commune}\nPrix : ${
                user.houseToPut.price
            }$\nDescription : ${user.houseToPut.description}\nChambres : ${
                user.houseToPut.rooms
            }\nSalles de bain : ${user.houseToPut.bathrooms}\nDisponibilité : ${
                isAvailable ? "Oui" : "Non"
            }\n\nConfirmez-vous ces informations ? (Répondez par 'oui' ou 'non')`;
            break;

        case BOT_STATES.CONFIRM_PUT_HOUSE:
            if (normalizedUserMessage === "oui") {
                const priceRangeFilter =
                    user.houseToPut.price < 200
                        ? "Moins de 200$"
                        : user.houseToPut.price >= 200 &&
                          user.houseToPut.price <= 500
                        ? "Entre 200$ et 500$"
                        : "Plus de 500$";

                const newHouse = new House({
                    ...user.houseToPut,
                    country: "République Démocratique du Congo",
                    city: "Kinshasa",
                    duration: "Des mois",
                    priceRange: priceRangeFilter,
                });
                await newHouse.save();

                botResponse =
                    "🎉 Félicitations ! Votre logement a été ajouté avec succès à notre plateforme. Notre équipe va vérifier les informations et vous contacter si nécessaire.\n\nMerci pour votre confiance ! Tapez 'menu' pour revenir au menu principal.";
                user.currentState = BOT_STATES.START;
                user.houseToPut = {};
            } else {
                botResponse =
                    "D'accord, nous n'avons pas enregistré le logement. Tapez '2' pour recommencer la saisie ou 'menu' pour revenir au menu principal.";
                user.currentState = BOT_STATES.AWAITING_MAIN_MENU_CHOICE;
            }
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
