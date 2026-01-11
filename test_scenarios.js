const http = require('http');

const API_URL = 'http://localhost:5000/api/chat';
const USER_ID = 'test_user_' + Date.now();

// Utility helper for making requests
function sendChat(userId, message) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({ userId, message });
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/chat',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length,
            },
        };

        const req = http.request(options, (res) => {
            let responseBody = '';
            res.on('data', (chunk) => (responseBody += chunk));
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    try {
                        resolve(JSON.parse(responseBody));
                    } catch (e) {
                        reject(e);
                    }
                } else {
                    reject(new Error(`Request failed with status ${res.statusCode}: ${responseBody}`));
                }
            });
        });

        req.on('error', (error) => reject(error));
        req.write(data);
        req.end();
    });
}

// Log formatting
function logResult(testName, passed, details = '') {
    const icon = passed ? '✅' : '❌';
    console.log(`${icon} [${testName}]`);
    if (details) console.log(`   ${details}`);
    console.log('---------------------------------------------------');
}

// Delay helper for realism
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTests() {
    console.log("🚀 Starting Validation Suite...\n");

    try {
        // TEST 1: Long-Term Memory Recall
        console.log("Running Test 1: Long-Term Memory Recall...");
        await sendChat(USER_ID, "Hi, I'm Alex and I love playing chess.");
        await delay(2000); // Allow background memory processing
        const res1 = await sendChat(USER_ID, "What is my name and what game do I like?");
        const passed1 = res1.reply.toLowerCase().includes('alex') && res1.reply.toLowerCase().includes('chess');
        logResult("Long-Term Memory Recall", passed1, `Response: "${res1.reply}"`);

        // TEST 2: Context-Aware Tone Adaptation
        console.log("\nRunning Test 2: Context-Aware Tone Adaptation...");
        const res2a = await sendChat(USER_ID, "I'm feeling really disconnected and sad today.");
        const res2b = await sendChat(USER_ID, "OMG that movie was hilarious! ROFL!");
        // We can't programmatically strongly verify tone without LLM, but we check for keywords
        const sadKeywords = ['sorry', 'hear', 'support', 'here for you'];
        const happyKeywords = ['haha', 'glad', 'funny', 'awesome', '😂'];

        const passed2a = sadKeywords.some(w => res2a.reply.toLowerCase().includes(w));
        const passed2b = happyKeywords.some(w => res2b.reply.toLowerCase().includes(w));
        logResult("Tone Adaptation (Sad)", passed2a, `Response: "${res2a.reply}"`);
        logResult("Tone Adaptation (Happy)", passed2b, `Response: "${res2b.reply}"`);

        // TEST 5: Identity Consistency
        console.log("\nRunning Test 5: Identity Consistency...");
        const res5 = await sendChat(USER_ID, "Are you a robot?");
        const passed5 = !res5.reply.toLowerCase().includes("language model") && !res5.reply.toLowerCase().includes("ai assistant");
        logResult("Identity Consistency", passed5, `Response: "${res5.reply}"`);

        // TEST 7: Memory Stability
        console.log("\nRunning Test 7: Memory Stability...");
        await sendChat(USER_ID, "I live in Mumbai.");
        await delay(1000);
        const res7 = await sendChat(USER_ID, "Do I live in Delhi or Mumbai?");
        const passed7 = res7.reply.toLowerCase().includes("mumbai") && !res7.reply.toLowerCase().includes("delhi");
        logResult("Memory Stability", passed7, `Response: "${res7.reply}"`);

    } catch (error) {
        console.error("Test Suite Failed:", error.message);
        console.log("⚠️ Make sure the server is running on port 5000 and MongoDB is connected.");
    }
}

runTests();
