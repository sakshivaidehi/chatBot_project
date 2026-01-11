const mongoose = require('mongoose');

const MemorySchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    fact: { type: String, required: true }, // e.g., "User lives in Delhi"
    category: { type: String, default: 'preference' }, // interest, identity, etc.
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Memory', MemorySchema);
