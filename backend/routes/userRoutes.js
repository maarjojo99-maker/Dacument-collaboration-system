const express = require('express');
const User = require('../models/userModel');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

const router = express.Router();

// Get basic user info for sharing (All authenticated users)
router.get('/list-for-sharing', authenticateJWT, async (req, res) => {
    try {
        const users = await User.find({}, '_id username');
        res.status(200).json(users);
    } catch (error) {
        console.error('List Users Error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Get all users (Admin only)
router.get('/', authenticateJWT, authorizeRoles('Admin'), async (req, res) => {
    try {
        const users = await User.find({}, '-password');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Update user role (Admin only)
router.put('/:id/role', authenticateJWT, authorizeRoles('Admin'), async (req, res) => {
    const { role } = req.body;
    try {
        if (!['Admin', 'User'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }
        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ message: 'User role updated successfully', user });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Delete user (Admin only)
router.delete('/:id', authenticateJWT, authorizeRoles('Admin'), async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

module.exports = router;
