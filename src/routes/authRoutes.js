const express  = require('express');
const router   = express.Router();
const ctrl     = require('../controllers/authController');
const auth     = require('../middleware/authMiddleware');
const upload   = require('../config/upload');

// Public
router.post('/login',                      ctrl.login);
// Protected
router.put('/profile',          auth,      ctrl.updateProfile);
router.put('/change-password',  auth,      ctrl.changePassword);
router.post('/foto',            auth, upload.single('foto'), ctrl.uploadFoto);

module.exports = router;
