const db = require('../database');

exports.listar = (req, res) => {
  db.all('SELECT * FROM produtos ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erro ao buscar produtos.' });
    return res.json(rows);
  });
};

exports.buscarPorId = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM produtos WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: 'Erro ao buscar produto.' });
    if (!row) return res.status(404).json({ error: 'Produto não encontrado.' });
    return res.json(row);
  });
};

exports.criar = (req, res) => {
  const { nome, codigo_barras, descricao, quantidade, categoria, data_validade, imagem } = req.body;
  if (!nome || !descricao || !categoria) {
    return res.status(400).json({ error: 'Nome, descrição e categoria são obrigatórios.' });
  }
  const codigoLimpo = codigo_barras ? String(codigo_barras).trim() : null;
  const qtd = quantidade !== undefined && quantidade !== '' ? Number(quantidade) : 0;
  const sql = `INSERT INTO produtos (nome, codigo_barras, descricao, quantidade, categoria, data_validade, imagem) VALUES (?, ?, ?, ?, ?, ?, ?)`;
  db.run(sql, [nome, codigoLimpo, descricao, qtd, categoria, data_validade || null, imagem || null], function (err) {
    if (err) {
      if (err.message && err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Produto com este código de barras já está cadastrado!' });
      }
      return res.status(500).json({ error: 'Erro ao cadastrar produto.' });
    }
    return res.status(201).json({ id: this.lastID, message: 'Produto cadastrado com sucesso!' });
  });
};

exports.atualizar = (req, res) => {
  const { id } = req.params;
  const { nome, codigo_barras, descricao, quantidade, categoria, data_validade, imagem } = req.body;
  const codigoLimpo = codigo_barras ? String(codigo_barras).trim() : null;
  const qtd = quantidade !== undefined && quantidade !== '' ? Number(quantidade) : 0;
  const sql = `UPDATE produtos SET nome = ?, codigo_barras = ?, descricao = ?, quantidade = ?, categoria = ?, data_validade = ?, imagem = ? WHERE id = ?`;
  db.run(sql, [nome, codigoLimpo, descricao, qtd, categoria, data_validade || null, imagem || null, id], function (err) {
    if (err) {
      if (err.message && err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Produto com este código de barras já está cadastrado!' });
      }
      return res.status(500).json({ error: 'Erro ao atualizar produto.' });
    }
    if (this.changes === 0) return res.status(404).json({ error: 'Produto não encontrado.' });
    return res.json({ message: 'Produto atualizado com sucesso!' });
  });
};

exports.excluir = (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM produtos WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: 'Erro ao excluir produto.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Produto não encontrado.' });
    return res.json({ message: 'Produto removido com sucesso!' });
  });
};
