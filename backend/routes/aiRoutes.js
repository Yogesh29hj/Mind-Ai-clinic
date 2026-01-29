const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const OpenAI = require('openai');
const authMiddleware = require('../middleware/authMiddleware');
const PDFDocument = require('pdfkit');

// Initialize OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// Configure Multer for audio uploads
const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 25 * 1024 * 1024 } // 25MB limit (Whisper limit)
});

// @route   POST /api/ai/transcribe
// @desc    Transcribe audio file using Whisper
router.post('/transcribe', authMiddleware, upload.single('audio'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No audio file uploaded' });
    }

    const filePath = req.file.path;

    try {
        const transcription = await openai.audio.transcriptions.create({
            file: fs.createReadStream(filePath),
            model: "whisper-1",
            language: "en"
        });

        // Cleanup file
        fs.unlinkSync(filePath);

        res.json({
            text: transcription.text,
            status: 'success'
        });

    } catch (error) {
        console.error('OpenAI Whisper Error:', error);
        // Cleanup file on error
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).json({ message: 'Transcription failed', error: error.message });
    }
});

// @route   POST /api/ai/summarize
// @desc    Generate clinical summary from session notes
router.post('/summarize', async (req, res) => {
    const { notes } = req.body;

    if (!notes) {
        return res.status(400).json({ message: 'No notes provided' });
    }

    try {
        console.log('📝 Attempting to summarize notes...');
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini", // Stable and cost-effective model
            messages: [
                { role: "system", content: "You are a clinical assistant. Summarize the following therapy session notes into a professional clinical format (SOAP note style)." },
                { role: "user", content: notes }
            ],
            temperature: 0.7,
            max_tokens: 1000
        });

        console.log('✅ Summary generated successfully');
        res.json({
            summary: completion.choices[0].message.content,
            usage: completion.usage
        });

    } catch (error) {
        console.error('❌ OpenAI Summarize Error:', error.message);
        console.error('Full error:', error);
        res.status(500).json({
            message: 'Summarization failed',
            error: error.message,
            details: error.response?.data || 'No additional details'
        });
    }
});

// @route   POST /api/ai/dsm-insight
// @desc    Analyze symptoms for potential DSM-5 matches
router.post('/dsm-insight', async (req, res) => {
    const { symptoms } = req.body;

    if (!symptoms) {
        return res.status(400).json({ message: 'No symptoms provided' });
    }

    try {
        console.log('🧠 Analyzing symptoms for DSM-5 insights...');
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are a DSM-5 expert. Analyze the provided symptoms and suggest top 3 potential DSM-5 disorders with their diagnostic codes. Return valid JSON only: { 'suggestions': [{ 'name': '', 'code': '', 'reason': '' }] }" },
                { role: "user", content: symptoms }
            ],
            response_format: { type: "json_object" },
            temperature: 0.3,
            max_tokens: 800
        });

        const result = JSON.parse(completion.choices[0].message.content);
        console.log('✅ DSM-5 analysis completed');
        res.json(result);

    } catch (error) {
        console.error('❌ OpenAI DSM Insight Error:', error.message);
        console.error('Full error:', error);
        res.status(500).json({
            message: 'Analysis failed',
            error: error.message,
            details: error.response?.data || 'No additional details'
        });
    }
});

// @route   POST /api/ai/generate-report
// @desc    Generate a clinical PDF report
router.post('/generate-report', async (req, res) => {
    const { patientName, patientId, summary, dsmMatches } = req.body;

    try {
        const doc = new PDFDocument({ margin: 50 });

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=ClinicalReport_${patientId}.pdf`);

        doc.pipe(res);

        // Header
        doc.fillColor('#0284C7').fontSize(24).text('DynaCare', { align: 'center' });
        doc.fontSize(10).fillColor('#64748B').text('Clinical AI Intelligence Report', { align: 'center' });
        doc.moveDown();
        doc.strokeColor('#E2E8F0').moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();

        // Patient Details
        doc.fillColor('#1E293B').fontSize(14).text('Patient Information', { underline: true });
        doc.fontSize(11).fillColor('#334155');
        doc.text(`Name: ${patientName}`);
        doc.text(`Patient ID: ${patientId}`);
        doc.text(`Date: ${new Date().toLocaleDateString()}`);
        doc.moveDown();

        // AI Summary
        doc.fillColor('#1E293B').fontSize(14).text('Clinical AI Summary', { underline: true });
        doc.fontSize(11).fillColor('#334155');
        doc.text(summary || 'No summary available.', { align: 'justify', lineGap: 5 });
        doc.moveDown();

        // DSM-5 Matches
        doc.fillColor('#1E293B').fontSize(14).text('DSM-5 References', { underline: true });
        doc.moveDown(0.5);
        if (dsmMatches && dsmMatches.length > 0) {
            dsmMatches.forEach(match => {
                doc.fontSize(11).fillColor('#0369A1').text(`${match.code} - ${match.name}`, { indent: 20 });
                doc.fontSize(10).fillColor('#64748B').text(`Reasoning: ${match.reason}`, { indent: 40 });
                doc.moveDown(0.5);
            });
        } else {
            doc.fontSize(11).fillColor('#64748B').text('No DSM-5 matches detected.', { indent: 20 });
        }

        // Footer
        doc.moveDown(2);
        doc.fontSize(9).fillColor('#94A3B8').text('---', { align: 'center' });
        doc.text('This report was generated by DynaCare Clinical AI. It is intended for healthcare professional review and should not be used as a standalone diagnosis.', { align: 'center' });
        doc.text(`© ${new Date().getFullYear()} DynaCare Inc.`, { align: 'center' });

        doc.end();

    } catch (error) {
        console.error('PDF Generation Error:', error);
        res.status(500).json({ message: 'Failed to generate PDF', error: error.message });
    }
});

module.exports = router;
