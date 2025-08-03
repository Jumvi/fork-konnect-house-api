const axios = require("axios");
require("dotenv").config();

// const WHATSAPP_API_URL =
// "https://graph.facebook.com/v22.0/738323396028419/messages";
const WHATSAPP_API_URL = "https://graph.facebook.com/v19.0";
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_ID;
const ACCESS_TOKEN = process.env.WHATSAPP_TOKEN;

async function sendWhatsAppMessage(to, message) {
    try {
        const response = await axios.post(
            `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
            {
                messaging_product: "whatsapp",
                to: to,
                type: "text",
                text: { body: message },
            },
            {
                headers: {
                    Authorization: `Bearer ${ACCESS_TOKEN}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("Message envoyé à WhatsApp :", response.data);
        return response.data;
    } catch (error) {
        console.error(
            "Erreur lors de l'envoi du message WhatsApp :",
            error.response?.data || error.message
        );
        throw error;
    }
}

module.exports = { sendWhatsAppMessage };
