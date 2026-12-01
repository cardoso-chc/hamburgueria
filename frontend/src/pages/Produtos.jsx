import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';

const CATEGORIAS = ['Hambúrguer', 'Acompanhamento', 'Bebida', 'Sobremesa', 'Combo'];
const FORM_VAZIO = { nome: '', descricao: '', preco: '', categoria: CATEGORIAS[0], imagem: '' };

const moeda = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Produtos() {
  const { usuario, logout } = useAuth();
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState(FORM_VAZIO);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    try {
      setProdutos(await api('/api/products'));
    } catch (err) {
      // Token expirado/inválido: volta para o login.
      if (err.status === 401) return logout();
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function alterar(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function cadastrar(e) {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      const novo = await api('/api/products', { method: 'POST', body: form });
      // Atualização dinâmica: o novo item entra na lista sem recarregar a página.
      setProdutos((atual) => [novo, ...atual]);
      setForm(FORM_VAZIO);
    } catch (err) {
      if (err.status === 401) return logout();
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  async function remover(id) {
    if (!window.confirm('Remover este produto?')) return;
    try {
      await api(`/api/products/${id}`, { method: 'DELETE' });
      setProdutos((atual) => atual.filter((p) => p._id !== id));
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <>
      <header className="topo">
        <h1>🍔 Hamburgueria</h1>
        <div className="topo-user">
          <span>Olá, {usuario?.nome}</span>
          <button className="sec" onClick={logout}>Sair</button>
        </div>
      </header>

      <main className="conteudo">
        <section className="card">
          <h2>Cadastrar produto</h2>
          <form className="form grid" onSubmit={cadastrar}>
            <label>
              Nome
              <input name="nome" value={form.nome} onChange={alterar} required />
            </label>

            <label>
              Categoria
              <select name="categoria" value={form.categoria} onChange={alterar}>
                {CATEGORIAS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>

            <label>
              Preço (R$)
              <input
                name="preco"
                type="number"
                min="0"
                step="0.01"
                value={form.preco}
                onChange={alterar}
                required
              />
            </label>

            <label>
              Imagem (URL, opcional)
              <input name="imagem" type="url" value={form.imagem} onChange={alterar} />
            </label>

            <label className="full">
              Descrição
              <textarea
                name="descricao"
                rows="3"
                value={form.descricao}
                onChange={alterar}
                required
              />
            </label>

            {erro && <p className="erro full">{erro}</p>}

            <button className="full" type="submit" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Cadastrar produto'}
            </button>
          </form>
        </section>

        <section>
          <h2>Cardápio ({produtos.length})</h2>

          {carregando && <p>Carregando...</p>}
          {!carregando && produtos.length === 0 && (
            <p className="vazio">Nenhum produto cadastrado ainda.</p>
          )}

          <div className="cards">
            {produtos.map((p) => (
              <article className="card produto" key={p._id}>
                {p.imagem ? (
                  <img src={p.imagem} alt={p.nome} loading="lazy" />
                ) : (
                  <div className="sem-img">🍔</div>
                )}
                <div className="info">
                  <span className="tag">{p.categoria}</span>
                  <h3>{p.nome}</h3>
                  <p>{p.descricao}</p>
                  <div className="rodape">
                    <strong>{moeda(p.preco)}</strong>
                    <button className="sec pequeno" onClick={() => remover(p._id)}>
                      Remover
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
