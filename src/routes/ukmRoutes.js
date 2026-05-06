const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/ukmController');
const auth    = require('../middleware/authMiddleware');
const upload  = require('../config/upload');

router.get('/',              ctrl.getAll);
router.get('/:id',           ctrl.getById);
router.put('/:id',      auth, ctrl.update);
router.post('/:id/foto', auth, upload.single('foto'), ctrl.uploadFoto);

module.exports = router;
