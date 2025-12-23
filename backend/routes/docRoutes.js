const express = require('express');
const multer = require('multer');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const Document = require('../models/documentModel');
const User = require('../models/userModel');

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, './uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only PDF, DOCX, PNG, and JPG are allowed.'), false);
    }
};

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter,
});

router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        const { originalname, mimetype, size, path } = req.file;
        const document = new Document({
            name: originalname,
            type: mimetype,
            size,
            path,
            owner: req.user.id,
        });
        await document.save();
        res.status(201).json({ message: 'File uploaded successfully', document });
    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Get all documents (Admin sees all, User sees own and shared)
router.get('/', async (req, res) => {
    try {
        let query = {};
        if (req.user.role !== 'Admin') {
            query = {
                $or: [
                    { owner: req.user.id },
                    { sharedWith: req.user.id }
                ]
            };
        }
        const documents = await Document.find(query).populate('owner', 'username').populate('sharedWith', 'username');
        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Delete document (Owner or Admin only)
router.delete('/:id', async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);
        if (!document) {
            return res.status(404).json({ message: 'Document not found' });
        }

        if (req.user.role !== 'Admin' && document.owner.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to delete this document' });
        }

        await Document.findByIdAndDelete(req.params.id);
        // Note: In real app, also delete the file from storage
        res.status(200).json({ message: 'Document deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Share document
router.post('/share', async (req, res) => {
    const { documentId, userId } = req.body;
    try {
        if (!mongoose.Types.ObjectId.isValid(documentId) || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: 'Invalid ID format' });
        }
        const document = await Document.findById(documentId);
        if (!document) {
            return res.status(404).json({ message: 'Document not found' });
        }

        const recipient = await User.findById(userId);
        if (!recipient) {
            return res.status(404).json({ message: 'User to share with not found' });
        }

        if (document.owner.toString() !== req.user.id && req.user.role !== 'Admin') {
            return res.status(403).json({ message: 'Only owner can share the document' });
        }

        if (!document.sharedWith.map(id => id.toString()).includes(userId.toString())) {
            document.sharedWith.push(userId);
            await document.save();
        }

        res.status(200).json({ message: 'Document shared successfully' });
    } catch (error) {
        console.error('Share Error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Download/View document
router.get('/download/:id', async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);
        if (!document) {
            return res.status(404).json({ message: 'Document not found' });
        }

        const isOwner = document.owner.toString() === req.user.id;
        const isAdmin = req.user.role === 'Admin';
        const isShared = document.sharedWith.map(id => id.toString()).includes(req.user.id);

        if (!isOwner && !isAdmin && !isShared) {
            return res.status(403).json({ message: 'Not authorized to view this document' });
        }

        const filePath = path.resolve(__dirname, '..', document.path);
        if (fs.existsSync(filePath)) {
            res.sendFile(filePath);
        } else {
            res.status(404).json({ message: 'File not found on server' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

module.exports = router;
