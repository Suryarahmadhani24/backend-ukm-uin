const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/peminjamanController');
const auth    = require('../middleware/authMiddleware');

const upload  = require('../config/upload');

router.get('/',                                   auth, ctrl.getAll);
router.get('/:id',                                auth, ctrl.getById);
router.post('/',                                  auth, upload.single('surat'), ctrl.create);
router.put('/:id/status',                         auth, ctrl.updateStatus);
router.put('/:id/kembali',                        auth, upload.single('foto_kembali'), ctrl.submitReturn);
router.put('/:id/konfirmasi-kembali',             auth, ctrl.confirmReturn);

module.exports = router;