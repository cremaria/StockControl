const db = require('../database');

exports.listarPorProduto = (req, res) => {
  const { produtoId } = req.params;
  const sql = `
    SELECT f.id, f.nome, f.cnpj, f.telefone, f.email, f.contato_principal, pf.id AS associacao_id
    FROM produto_fornecedor pf
    INNER JOIN fornecedores f ON f.id = pf.fornecedor_id
    WHERE pf.produto_id = ?
    ORDER BY f.nome ASC
  `;
  db.all(sql, [produtoId], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erro ao buscar fornecedores associados.' });
    return res.json(rows);
  });
};

exports.associar = (req, res) => {
  const { produto_id, fornecedor_id } = req.body;
  if (!produto_id || !fornecedor_id) {
    return res.status(400).json({ error: 'Informe produto_id e fornecedor_id.' });
  }
  const sql = `INSERT INTO produto_fornecedor (produto_id, fornecedor_id) VALUES (?, ?)`;
  db.run(sql, [produto_id, fornecedor_id], function (err) {
    if (err) {
      if (err.message && err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Fornecedor já está associado a este produto!' });
      }
      if (err.message && err.message.includes('FOREIGN KEY')) {
        return res.status(404).json({ error: 'Produto ou fornecedor não encontrado.' });
      }
      return res.status(500).json({ error: 'Erro ao associar fornecedor ao produto.' });
    }
    return res.status(201).json({ id: this.lastID, message: 'Fornecedor associado com sucesso ao produto!' });
  });
};

exports.desassociar = (req, res) => {
  const { produtoId, fornecedorId } = req.params;
  const sql = `DELETE FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?`;
  db.run(sql, [produtoId, fornecedorId], function (err) {
    if (err) return res.status(500).json({ error: 'Erro ao desassociar fornecedor.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Associação não encontrada.' });
    return res.json({ message: 'Fornecedor desassociado com sucesso!' });
  });
};
