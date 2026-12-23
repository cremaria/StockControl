import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:3000/api";

export default function App() {
const [aba, setAba] = useState("fornecedores");
const [fornecedores, setFornecedores] = useState([]);
const [produtos, setProdutos] = useState([]);
const [mensagem, setMensagem] = useState({ tipo: "", texto: "" });
const [fornForm, setFornForm] = useState({
nome: "", cnpj: "", endereco: "", telefone: "", email: "", contato_principal: ""
});
const [prodForm, setProdForm] = useState({
nome: "", codigo_barras: "", descricao: "", quantidade: 0, categoria: "Eletrônicos", data_validade: "", imagem: ""
});
const [produtoSelecionadoId, setProdutoSelecionadoId] = useState("");
const [fornecedorSelecionadoId, setFornecedorSelecionadoId] = useState("");
const [associados, setAssociados] = useState([]);

async function carregarFornecedores() {
const res = await fetch(`${API}/fornecedores`);
const data = await res.json();
setFornecedores(Array.isArray(data) ? data : []);
}

async function carregarProdutos() {
const res = await fetch(`${API}/produtos`);
const data = await res.json();
const lista = Array.isArray(data) ? data : [];
setProdutos(lista);
if (lista.length > 0 && !produtoSelecionadoId) setProdutoSelecionadoId(String(lista[0].id));
}

async function carregarAssociados(prodId) {
if (!prodId) return setAssociados([]);
const res = await fetch(`${API}/associacoes/produto/${prodId}`);
const data = await res.json();
setAssociados(Array.isArray(data) ? data : []);
}

useEffect(() => { carregarFornecedores(); carregarProdutos(); }, []);
useEffect(() => { if (aba === "associacoes" && produtoSelecionadoId) carregarAssociados(produtoSelecionadoId); }, [aba, produtoSelecionadoId]);

function notificar(tipo, texto) { setMensagem({ tipo, texto }); }

async function salvarFornecedor(e) {
e.preventDefault();
const res = await fetch(`${API}/fornecedores`, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fornForm)
});
const data = await res.json();
if (!res.ok) return notificar("erro", data.error || "Erro ao cadastrar.");
notificar("ok", data.message);
setFornForm({ nome: "", cnpj: "", endereco: "", telefone: "", email: "", contato_principal: "" });
carregarFornecedores();
}

async function excluirFornecedor(id) { await fetch(`${API}/fornecedores/${id}`, { method: "DELETE" }); carregarFornecedores(); }

async function salvarProduto(e) {
e.preventDefault();
const res = await fetch(`${API}/produtos`, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(prodForm)
});
const data = await res.json();
if (!res.ok) return notificar("erro", data.error || "Erro ao cadastrar.");
notificar("ok", data.message);
setProdForm({ nome: "", codigo_barras: "", descricao: "", quantidade: 0, categoria: "Eletrônicos", data_validade: "", imagem: "" });
carregarProdutos();
}

async function excluirProduto(id) { await fetch(`${API}/produtos/${id}`, { method: "DELETE" }); carregarProdutos(); }

async function associarFornecedor(e) {
e.preventDefault();
const res = await fetch(`${API}/associacoes`, {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ produto_id: Number(produtoSelecionadoId), fornecedor_id: Number(fornecedorSelecionadoId) })
});
const data = await res.json();
if (!res.ok) return notificar("erro", data.error || "Erro ao associar.");
notificar("ok", data.message);
carregarAssociados(produtoSelecionadoId);
}

async function desassociarFornecedor(fornecedorId) {
const res = await fetch(`${API}/associacoes/${produtoSelecionadoId}/${fornecedorId}`, { method: "DELETE" });
const data = await res.json();
if (res.ok) { notificar("ok", data.message); carregarAssociados(produtoSelecionadoId); }
}

const produtoAtual = produtos.find((p) => String(p.id) === String(produtoSelecionadoId));

return (
<div className="container">
  <header className="topo">
    <div><h1>StockControl</h1><p>Controle de Estoque, Fornecedores e Associações</p></div>
    <nav className="abas">
      <button className={aba === "fornecedores" ? "ativa" : ""} onClick={() => setAba("fornecedores")}>Fornecedores</button>
      <button className={aba === "produtos" ? "ativa" : ""} onClick={() => setAba("produtos")}>Produtos</button>
      <button className={aba === "associacoes" ? "ativa" : ""} onClick={() => setAba("associacoes")}>Associação</button>
    </nav>
  </header>
  {mensagem.texto && <div className={`alerta ${mensagem.tipo}`}>{mensagem.texto}</div>}
  {aba === "fornecedores" && (
    <section className="card">
      <h2>Cadastro de Fornecedor</h2>
      <form onSubmit={salvarFornecedor} className="grid">
        <input placeholder="Insira o nome da empresa" value={fornForm.nome} onChange={(e) => setFornForm({ ...fornForm, nome: e.target.value })} required />
        <input placeholder="00.000.000/0000-00" value={fornForm.cnpj} onChange={(e) => setFornForm({ ...fornForm, cnpj: e.target.value })} required />
        <input placeholder="Insira o endereço completo da empresa" value={fornForm.endereco} onChange={(e) => setFornForm({ ...fornForm, endereco: e.target.value })} required />
        <input placeholder="(00) 0000-0000" value={fornForm.telefone} onChange={(e) => setFornForm({ ...fornForm, telefone: e.target.value })} required />
        <input type="email" placeholder="E-mail" value={fornForm.email} onChange={(e) => setFornForm({ ...fornForm, email: e.target.value })} required />
        <input placeholder="Nome do contato principal" value={fornForm.contato_principal} onChange={(e) => setFornForm({ ...fornForm, contato_principal: e.target.value })} required />
        <button type="submit">Cadastrar</button>
      </form>
      <table><thead><tr><th>Empresa</th><th>CNPJ</th><th>Telefone</th><th>Contato</th><th>Ações</th></tr></thead><tbody>
        {fornecedores.map((f) => <tr key={f.id}><td>{f.nome}</td><td>{f.cnpj}</td><td>{f.telefone}</td><td>{f.contato_principal}</td><td><button onClick={() => excluirFornecedor(f.id)}>Excluir</button></td></tr>)}
      </tbody></table>
    </section>
  )}
  {aba === "produtos" && (
    <section className="card">
      <h2>Cadastro de Produto</h2>
      <form onSubmit={salvarProduto} className="grid">
        <input placeholder="Insira o nome do produto" value={prodForm.nome} onChange={(e) => setProdForm({ ...prodForm, nome: e.target.value })} required />
        <input placeholder="Insira o código de barras" value={prodForm.codigo_barras} onChange={(e) => setProdForm({ ...prodForm, codigo_barras: e.target.value })} />
        <input type="number" placeholder="Quantidade disponível" value={prodForm.quantidade} onChange={(e) => setProdForm({ ...prodForm, quantidade: e.target.value })} />
        <select value={prodForm.categoria} onChange={(e) => setProdForm({ ...prodForm, categoria: e.target.value })}>
          <option value="Eletrônicos">Eletrônicos</option><option value="Alimentos">Alimentos</option><option value="Vestuário">Vestuário</option><option value="Outro">Outro</option>
        </select>
        <input type="date" value={prodForm.data_validade} onChange={(e) => setProdForm({ ...prodForm, data_validade: e.target.value })} />
        <textarea placeholder="Descreva brevemente o produto" value={prodForm.descricao} onChange={(e) => setProdForm({ ...prodForm, descricao: e.target.value })} required />
        <button type="submit">Cadastrar</button>
      </form>
      <table><thead><tr><th>Produto</th><th>Código de Barras</th><th>Categoria</th><th>Qtd</th><th>Ações</th></tr></thead><tbody>
        {produtos.map((p) => <tr key={p.id}><td>{p.nome}</td><td>{p.codigo_barras || "-"}</td><td>{p.categoria}</td><td>{p.quantidade}</td><td><button onClick={() => excluirProduto(p.id)}>Excluir</button></td></tr>)}
      </tbody></table>
    </section>
  )}
  {aba === "associacoes" && (
    <section className="card">
      <h2>Associação de Fornecedor a Produto</h2>
      <div className="grid">
        <label>Produto
          <select value={produtoSelecionadoId} onChange={(e) => setProdutoSelecionadoId(e.target.value)}>
            <option value="">Selecione um produto</option>
            {produtos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </select>
        </label>
        <form onSubmit={associarFornecedor} className="inline-form">
          <select value={fornecedorSelecionadoId} onChange={(e) => setFornecedorSelecionadoId(e.target.value)} required>
            <option value="">Selecione um fornecedor</option>
            {fornecedores.map((f) => <option key={f.id} value={f.id}>{f.nome} ({f.cnpj})</option>)}
          </select>
          <button type="submit">Associar Fornecedor</button>
        </form>
      </div>
      {produtoAtual && <div className="detalhes"><strong>Detalhes:</strong> {produtoAtual.nome} — {produtoAtual.descricao}</div>}
      <table><thead><tr><th>Nome do Fornecedor</th><th>CNPJ</th><th>Ação</th></tr></thead><tbody>
        {associados.map((f) => <tr key={f.id}><td>{f.nome}</td><td>{f.cnpj}</td><td><button onClick={() => desassociarFornecedor(f.id)}>Desassociar</button></td></tr>)}
        {associados.length === 0 && <tr><td colSpan="3">Nenhum fornecedor associado a este produto.</td></tr>}
      </tbody></table>
    </section>
  )}
</div>
);
}
