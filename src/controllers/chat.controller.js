const { model } = require('../services/gemini');
const { getLongTermContext, extractAndSaveMemories } = require('../services/memoryMgr');
const Chat = require('../models/Chat');

exports.handleChat = async (req, res) => {
    const { userId, message, history } = req.body; // history = short term context from frontend if provided

    if (!userId || !message) {
        return res.status(400).json({ error: "userId and message are required" });
    }

    try {
        // 1. Fetch Long-term memory from MongoDB
        const userFacts = await getLongTermContext(userId);

        // 2. Prepare chat history
        // If history is not provided in body, we could fetch from Chat model here
        const formattedHistory = (history || []).map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }],
        }));

        // 3. Start chat session
        const chat = model.startChat({
            history: formattedHistory,
        });

        const contextualPrompt = `[User Memories: ${userFacts || "No prior memories"}] \n User: ${message}`;
        const result = await chat.sendMessage(contextualPrompt);
        const responseText = result.response.text();

        // 4. Save to short-term history (Chat model)
        await Chat.findOneAndUpdate(
            { userId },
            {
                $push: {
                    messages: [
                        { role: 'user', content: message },
                        { role: 'model', content: responseText }
                    ]
                },
                $set: { updatedAt: new Date() }
            },
            { upsert: true }
        );

        // 5. Async background task to update long-term memories
        extractAndSaveMemories(userId, `User: ${message} \n Bot: ${responseText}`).catch(console.error);

        res.json({ reply: responseText });
    } catch (error) {
        console.error("Chat Error:", error);
        res.status(500).json({ error: "Failed to generate response" });
    }
};
