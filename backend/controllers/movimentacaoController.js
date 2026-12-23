const db = require('../database');

function criarMovimentacao(req, res) {
  const { produto_id, tipo, quantidade, motivo, usuario } = req.body;
  const tipoNorm = String(tipo || '').toUpperCase();
  const qtd = Number(quantidade);

  if (!produto_id || !['ENTRADA', 'SAIDA'].includes(tipoNorm) || !Number.isFinite(qtd) || qtd <= 0) {
    return res.status(400).json({ erro: 'Informe produto_id, tipo (ENTRADA/SAIDA) e quantidade > 0.' });
  }

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    db.get('SELECT * FROM produtos WHERE id = ?', [produto_id], (err, produto) => {
      if (err) {
        db.run('ROLLBACK');
        return res.status(500).json({ erro: 'Erro ao buscar produto.' });
      }
      if (!produto) {
        db.run('ROLLBACK');
        return res.status(404).json({ erro: 'Produto não encontrado.' });
      }

      const saldoAtual = Number(produto.quantidade ?? 0);
      const novoSaldo = tipoNorm === 'ENTRADA' ? saldoAtual + qtd : saldoAtual - qtd;

      if (novoSaldo < 0) {
        db.run('ROLLBACK');
        return res.status(409).json({ erro: 'Saldo insuficiente para saída.' });
      }

      db.run(
        'UPDATE produtos SET quantidade = ? WHERE id = ?',
        [novoSaldo, produto_id],
        function (updateErr) {
          if (updateErr) {
            db.run('ROLLBACK');
            return res.status(500).json({ erro: 'Erro ao atualizar saldo.' });
          }

          db.run(
            `INSERT INTO movimentacoes (produto_id, tipo, quantidade, motivo, usuario)
             VALUES (?, ?, ?, ?, ?)`,
            [produto_id, tipoNorm, qtd, motivo || null, usuario || 'operador'],
            function (insertErr) {
              if (insertErr) {
                db.run('ROLLBACK');
                return res.status(500).json({ erro: 'Erro ao registrar movimentação.' });
              }

              db.run('COMMIT');
              return res.status(201).json({
                id: this.lastID,
                produto_id,
                tipo: tipoNorm,
                quantidade: qtd,
                saldo_anterior: saldoAtual,
                saldo_atual: novoSaldo,
                motivo: motivo || null,
                usuario: usuario || 'operador'
              });
            }
          );
        }
      );
    });
  });
}

function listarAlertas(req, res) {
  const sql = `
    SELECT id, nome, quantidade, data_validade
    FROM produtos
    WHERE COALESCE(quantidade, 0) <= 5
       OR (data_validade IS NOT NULL AND data_validade != '' AND date(data_validade) <= date('now', '+7 days'))
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao consultar alertas.', detalhe: err.message });
    }
    return res.status(200).json({ total: rows.length, alertas: rows });
  });
}

module.exports = { criarMovimentacao, listarAlertas };