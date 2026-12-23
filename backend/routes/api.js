const express = require('express');
const router = express.Router();

const fornecedorController = require('../controllers/fornecedorController');
const produtoController = require('../controllers/produtoController');
const associacaoController = require('../controllers/associacaoController');
const movimentacaoController = require('../controllers/movimentacaoController');

router.get('/fornecedores', fornecedorController.listar);
router.post('/fornecedores', fornecedorController.criar);
router.put('/fornecedores/:id', fornecedorController.atualizar);
router.delete('/fornecedores/:id', fornecedorController.excluir);

router.get('/produtos', produtoController.listar);
router.get('/produtos/:id', produtoController.buscarPorId);
router.post('/produtos', produtoController.criar);
router.put('/produtos/:id', produtoController.atualizar);
router.delete('/produtos/:id', produtoController.excluir);

router.get('/associacoes/produto/:produtoId', associacaoController.listarPorProduto);
router.post('/associacoes', associacaoController.associar);
router.delete('/associacoes/:produtoId/:fornecedorId', associacaoController.desassociar);

router.post('/movimentacoes', movimentacaoController.criarMovimentacao);
router.get('/alertas', movimentacaoController.listarAlertas);

module.exports = router;