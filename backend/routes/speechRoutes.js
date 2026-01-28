const express = require('express');
const router = express.Router();
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

// Set up file upload
const upload = multer({ dest: 'uploads/' });

// POST /api/speech/transcribe-base64 - Convert base64 audio to text
router.post('/transcribe-base64', async (req, res) => {
    try {
        const { audio } = req.body;
        if (!audio) {
            return res.status(400).json({ error: 'No base64 audio provided' });
        }

        const audioBuffer = Buffer.from(audio, 'base64');
        const audioPath = `uploads/temp_${Date.now()}.mp4`;
        fs.writeFileSync(audioPath, audioBuffer);

        const formData = new FormData();
        formData.append('file', fs.createReadStream(audioPath));
        formData.append('model', 'whisper-1');

        const response = await axios.post('https://api.openai.com/v1/audio/transcriptions', formData, {
            headers: {
                ...formData.getHeaders(),
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
            }
        });

        fs.unlinkSync(audioPath);

        res.json({
            text: response.data.text,
            success: true
        });

    } catch (error) {
        console.error('Base64 transcription error:', error);
        res.status(500).json({
            error: 'Failed to transcribe base64 audio',
            message: error.message
        });
    }
});

module.exports = router;
