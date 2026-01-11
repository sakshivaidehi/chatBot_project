const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    messages: [
        {
            role: { type: String, enum: ['user', 'model'], required: true },
            content: { type: String, required: true },
            timestamp: { type: Date, default: Date.now }
        }
    ],
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Chat', ChatSchema);
