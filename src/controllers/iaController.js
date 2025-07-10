const { OpenAI } = require("openai");
require("dotenv").config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

exports.converseWithIA = async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: "Le message est requis." });
    }

    try {
        // Utilise l'API de complétion de chat d'OpenAI
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: message }],
        });

        // Extrait la réponse de l'IA
        const iaResponse = completion.choices[0].message.content;

        // Envoie la réponse de l'IA à l'utilisateur
        res.status(200).json({ response: iaResponse });
    } catch (error) {
        console.error("Erreur lors de la communication avec OpenAI :", error);
        res.status(500).json({
            error: "Erreur interne du serveur lors de la communication avec l'IA.",
        });
    }
};
