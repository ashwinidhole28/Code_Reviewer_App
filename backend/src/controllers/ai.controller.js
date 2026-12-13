const aiService = require('../services/ai.service');

console.log('AI SERVICE TYPE:', typeof aiService);

module.exports.getReview = async (req, res) => {
    try {
        const code = req.body.prompt;

        if (!code || typeof code !== 'string' || !code.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Prompt is necessary'
            });
        }

        console.log('AI SERVICE TYPE INSIDE CONTROLLER:', typeof aiService);

        // Expects aiService(code) to return { review: "...", fixedCode: "..." }
        const result = await aiService(code);

        const reviewText = typeof result === 'string' ? result : result.review;
        const fixedCodeText = typeof result === 'object' && result !== null ? (result.fixedCode || '') : '';

        console.log('GEMINI RESPONSE RECEIVED');

        return res.status(200).json({
            success: true,
            review: reviewText,
            fixedCode: fixedCodeText
        });
    } catch (error) {
        console.error('========== CONTROLLER ERROR ==========');
        console.error(error);

        const statusCode = typeof error.status === 'number' ? error.status : 500;

        return res.status(statusCode).json({
            success: false,
            message: error.message || 'Failed to generate code review',
            status: statusCode
        });
    }
};