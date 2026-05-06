const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/userController');

router.get('/',                    ctrl.getUsers);
router.get('/students',            ctrl.getStudents);
router.get('/:id',                 ctrl.getUserById);
router.post('/',                   ctrl.createUser);
router.put('/:id',                 ctrl.updateUser);
router.delete('/:id',              ctrl.deleteUser);
router.put('/:id/reset-password',  ctrl.resetPassword);

module.exports = router;