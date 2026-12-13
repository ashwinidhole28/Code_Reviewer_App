const { GoogleGenAI, Type } = require('@google/genai');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-3.8-flash',
    'gemini-3.1-flash-lite'
];

async function generateCodeReview(code) {
    const prompt = `
You are an expert senior software engineer. Review the following code, identify bugs, security issues, performance bottlenecks, and bad practices.
Then, provide the complete, corrected, and refactored version of the code.

Code to review:
${code}
    `.trim();

    const config = {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                review: {
                    type: Type.STRING,
                    description: 'Detailed markdown code review explaining bugs and improvements.'
                },
                fixedCode: {
                    type: Type.STRING,
                    description: 'The complete, corrected, and refactored code without markdown backticks.'
                }
            },
            required: ['review', 'fixedCode']
        }
    };

    let lastError;

    for (const model of MODELS) {
        try {
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config
            });
            return JSON.parse(response.text);
        } catch (error) {
            lastError = error;
            const errMsg = String(error?.message || error);
            const isTemporary =
                error?.status === 503 ||
                errMsg.includes('503') ||
                errMsg.includes('UNAVAILABLE') ||
                errMsg.includes('high demand');

            if (isTemporary) {
                console.warn(`Model ${model} busy (503), switching to next model...`);
                continue;
            }
            throw error;
        }   
    }

    throw lastError;
}

module.exports = generateCodeReview;