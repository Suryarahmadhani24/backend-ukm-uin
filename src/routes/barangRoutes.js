const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/barangController');
const auth    = require('../middleware/authMiddleware');
const upload  = require('../config/upload');

router.get('/',        ctrl.getAll);
router.get('/:id',     ctrl.getById);
router.post('/',  auth, upload.single('foto'), ctrl.create);
router.put('/:id', auth, upload.single('foto'), ctrl.update);
router.delete('/:id', auth, ctrl.remove);

module.exports = router;
