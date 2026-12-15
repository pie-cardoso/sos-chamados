// ROTAS DE CHAMADOS
// Liga cada combinação "método HTTP + caminho" a uma função do controlador.
// Todas exigem login; a atualização do atendimento exige perfil de técnico.

const express = require('express');
const controller = require('../controllers/chamados.controller');
const { exigirLogin, exigirPerfil } = require('../middleware/auth');

const router = express.Router();
router.use(exigirLogin);

router.get('/', controller.listar); // GET   /api/chamados
router.get('/:id', controller.buscar); // GET   /api/chamados/3
router.post('/', controller.criar); // POST  /api/chamados
router.patch('/:id/atendimento', exigirPerfil('tecnico'), controller.atualizarAtendimento); // PATCH /api/chamados/3/atendimento

module.exports = router;
