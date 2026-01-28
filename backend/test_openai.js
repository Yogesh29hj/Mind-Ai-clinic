require('dotenv').config();
const OpenAI = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

async function testConnection() {
    console.log("Testing OpenAI Key:", process.env.OPENAI_API_KEY ? "EXISTS (Length: " + process.env.OPENAI_API_KEY.length + ")" : "MISSING");
    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: "Say hello" }],
            max_tokens: 5,
        });
        console.log("SUCCESS! Response:", completion.choices[0].message.content);
    } catch (error) {
        console.error("FAILED! Error Code:", error.code);
        console.error("Error Message:", error.message);
        if (error.response) {
            console.error("HTTP Status:", error.response.status);
            console.error("Response Data:", JSON.stringify(error.response.data, null, 2));
        }
    }
}

testConnection();
