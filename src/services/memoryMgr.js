const Memory = require('../models/Memory');
const { model } = require('./gemini');

/**
 * Summarizes the conversation and extracts "Facts" about the user to store in DB.
 */
async function extractAndSaveMemories(userId, conversationText) {
    try {
        const prompt = `Analyze this conversation and extract "permanent facts" about the user.
    Categories: 
    - IDENTITY (Name, Age, Job)
    - PREFERENCE (Likes, Dislikes, Hobbies)
    - HISTORY (Past events mentioned)
    
    Return a JSON ARRAY of objects: { "fact": "string", "category": "IDENTITY|PREFERENCE|HISTORY" }
    If no new facts, return [].
    
    Chat: ${conversationText}`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();

        // Simple cleaning in case the model wraps JSON in code blocks
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const facts = JSON.parse(cleanText);

        if (Array.isArray(facts)) {
            for (const item of facts) {
                if (item.fact && item.category) {
                    await Memory.findOneAndUpdate(
                        { userId, fact: item.fact },
                        { userId, fact: item.fact, category: item.category },
                        { upsert: true }
                    );
                }
            }
        }
    } catch (error) {
        console.error("Error extracting memories:", error);
    }
}

async function getLongTermContext(userId) {
    try {
        const memories = await Memory.find({ userId }).sort({ createdAt: -1 }).limit(10);
        return memories.map(m => m.fact).join(". ");
    } catch (error) {
        console.error("Error getting long term context:", error);
        return "";
    }
}

module.exports = { extractAndSaveMemories, getLongTermContext };
