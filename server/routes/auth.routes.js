// ROTAS DE AUTENTICAÇÃO
const express = require('express');
const controller = require('../controllers/auth.controller');
const { exigirLogin } = require('../middleware/auth');

const router = express.Router();

router.post('/login', controller.login); // POST /api/auth/login (qualquer pessoa)
router.post('/logout', exigirLogin, controller.logout); // POST /api/auth/logout

module.exports = router;
