const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

console.log('🔐 Auth routes carregadas');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/forgot-password', authController.forgotPassword);

module.exports = router;