const db = require('../database');

exports.listar = (req, res) => {
  db.all('SELECT * FROM fornecedores ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erro ao buscar fornecedores.' });
    return res.json(rows);
  });
};

exports.criar = (req, res) => {
  const { nome, cnpj, endereco, telefone, email, contato_principal } = req.body;
  if (!nome || !cnpj || !endereco || !telefone || !email || !contato_principal) {
    return res.status(400).json({ error: 'Preencha todos os campos obrigatórios.' });
  }
  const sql = `INSERT INTO fornecedores (nome, cnpj, endereco, telefone, email, contato_principal) VALUES (?, ?, ?, ?, ?, ?)`;
  db.run(sql, [nome, cnpj, endereco, telefone, email, contato_principal], function (err) {
    if (err) {
      if (err.message && err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Fornecedor com esse CNPJ já está cadastrado!' });
      }
      return res.status(500).json({ error: 'Erro ao cadastrar fornecedor.' });
    }
    return res.status(201).json({ id: this.lastID, message: 'Fornecedor cadastrado com sucesso!' });
  });
};

exports.atualizar = (req, res) => {
  const { id } = req.params;
  const { nome, cnpj, endereco, telefone, email, contato_principal } = req.body;
  const sql = `UPDATE fornecedores SET nome = ?, cnpj = ?, endereco = ?, telefone = ?, email = ?, contato_principal = ? WHERE id = ?`;
  db.run(sql, [nome, cnpj, endereco, telefone, email, contato_principal, id], function (err) {
    if (err) {
      if (err.message && err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Fornecedor com esse CNPJ já está cadastrado!' });
      }
      return res.status(500).json({ error: 'Erro ao atualizar fornecedor.' });
    }
    if (this.changes === 0) return res.status(404).json({ error: 'Fornecedor não encontrado.' });
    return res.json({ message: 'Fornecedor atualizado com sucesso!' });
  });
};

exports.excluir = (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM fornecedores WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: 'Erro ao excluir fornecedor.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Fornecedor não encontrado.' });
    return res.json({ message: 'Fornecedor removido com sucesso!' });
  });
};
