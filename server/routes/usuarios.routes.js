// ROTAS DE USUÁRIOS (todas exigem login)
const express = require('express');
const controller = require('../controllers/usuarios.controller');
const { exigirLogin, exigirPerfil } = require('../middleware/auth');

const router = express.Router();

router.get('/me', exigirLogin, controller.eu); // dados de quem está logado
router.patch('/me', exigirLogin, controller.atualizarEu); // altera nome e e-mail
router.put('/me/senha', exigirLogin, controller.trocarSenha); // altera a senha
router.get('/tecnicos', exigirLogin, exigirPerfil('tecnico'), controller.tecnicos); // lista de técnicos

module.exports = router;
