import { useState } from 'react';
import { api, TIPOS } from '../api.js';
import { reduzirImagem } from '../imagem.js';
import LogoBanco from './LogoBanco.jsx';
import { useDialogo, avisarCampo } from './Dialogo.jsx';
import { Editar, Apagar } from './Icones.jsx';

const VAZIO = {
  banco_id: '', nome: '', tipo: 'deposito_prazo', taxa_anual: '', taxa_imposto: '10',
  montante_minimo: '', prazo_minimo_meses: '', prazo_maximo_meses: '', fonte: '',
};

const BANCO_VAZIO = { sigla: '', nome: '', imagem: null };

const CAMPOS = [
  ['nome', 'Nome do produto', 'text'], ['taxa_anual', 'Taxa anual %', 'number'], ['taxa_imposto', 'Imposto %', 'number'],
  ['montante_minimo', 'Montante mínimo (Kz)', 'number'], ['prazo_minimo_meses', 'Prazo mínimo (meses)', 'number'],
  ['prazo_maximo_meses', 'Prazo máximo (meses)', 'number'], ['fonte', 'Fonte da informação', 'text'],
];

export default function Admin() {
  const [chave, setChave] = useState('');
  const [verChave, setVerChave] = useState(false);
  const [aEntrar, setAEntrar] = useState(false);
  const [entrou, setEntrou] = useState(false);
  const [bancos, setBancos] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState(VAZIO);
  const [banco, setBanco] = useState(BANCO_VAZIO);
  const dialogo = useDialogo();

  async function carregar() {
    setProdutos(await api('/admin/produtos', { chave }));
    setBancos(await api('/bancos'));
    setEntrou(true);
  }

  async function executar(accao, mensagem) {
    try {
      await accao?.();
      await carregar();
      if (mensagem) dialogo.sucesso(mensagem);
    } catch (e) { dialogo.erro(e.message); }
  }

  async function escolherImagem(e) {
    const ficheiro = e.target.files[0];
    e.target.value = '';
    if (!ficheiro) return;
    try {
      const imagem = await reduzirImagem(ficheiro);
      setBanco((b) => ({ ...b, imagem }));
    } catch (err) { dialogo.erro(err.message); }
  }

  if (!entrou) {
    return (
      <section className="login">
        <div className="login-icone" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </div>
        <h2>Administração</h2>
        <p>Introduza a chave para gerir bancos e produtos.</p>
        <form onSubmit={async (e) => {
          e.preventDefault();
          setAEntrar(true);
          await executar();
          setAEntrar(false);
        }} className='Login' onInvalidCapture={avisarCampo(dialogo)}>
          <label>Chave de administrador
            <span className="campo-chave">
              <input type={verChave ? 'text' : 'password'} required autoFocus value={chave} onChange={(e) => setChave(e.target.value)} />
              <button type="button" onClick={() => setVerChave(!verChave)}>{verChave ? 'Ocultar' : 'Mostrar'}</button>
            </span>
          </label>
          <button className="principal" disabled={aEntrar}>{aEntrar ? 'A entrar…' : 'Entrar'}</button>
        </form>
      </section>
    );
  }

  const guardar = (e) => {
    e.preventDefault();
    const { id, ...body } = form;
    executar(async () => {
      await api(id ? `/admin/produtos/${id}` : '/admin/produtos', { method: id ? 'PUT' : 'POST', body, chave });
      setForm(VAZIO);
    }, id ? 'Produto actualizado.' : 'Produto adicionado.');
  };

  async function apagar(caminho, nome) {
    if (await dialogo.confirmar(`Apagar "${nome}"?`))
      executar(() => api(caminho, { method: 'DELETE', chave }), 'Registo apagado.');
  }

  return (
    <>
      <section>
        <h2>{banco.id ? 'Editar banco' : 'Bancos'}</h2>
        <form onSubmit={(e) => {
          e.preventDefault();
          const { id, ...body } = banco;
          executar(async () => {
            await api(id ? `/admin/bancos/${id}` : '/admin/bancos', { method: id ? 'PUT' : 'POST', body, chave });
            setBanco(BANCO_VAZIO);
          }, id ? 'Banco actualizado.' : 'Banco adicionado.');
        }} onInvalidCapture={avisarCampo(dialogo)}>
          <label>Sigla<input required maxLength="20" value={banco.sigla} onChange={(e) => setBanco({ ...banco, sigla: e.target.value })} /></label>
          <label>Nome<input required maxLength="120" value={banco.nome} onChange={(e) => setBanco({ ...banco, nome: e.target.value })} /></label>
          {/* obrigatória só ao criar um banco novo */}
          <label>Imagem do banco
            <input type="file" accept="image/png,image/jpeg,image/webp" required={!banco.id && !banco.imagem} onChange={escolherImagem} />
          </label>
          {banco.imagem && <LogoBanco banco={banco} />}
          <button className="principal">{banco.id ? 'Guardar banco' : 'Adicionar banco'}</button>
          {banco.id && <button type="button" onClick={() => setBanco(BANCO_VAZIO)}>Cancelar</button>}
        </form>
        <div className="tabela">
          <table>
            <thead><tr><th>Imagem</th><th>Sigla</th><th>Nome</th><th>Acções</th></tr></thead>
            <tbody>
              {bancos.map((b) => (
                <tr key={b.id}>
                  <td><LogoBanco banco={b} /></td>
                  <td><strong>{b.sigla}</strong></td>
                  <td>{b.nome}</td>
                  <td className="accoes">
                    <button type="button" className="icone-botao" title="Editar" aria-label={`Editar ${b.sigla}`} onClick={() => setBanco(b)}><Editar /></button>
                    <button type="button" className="icone-botao perigo" title="Apagar" aria-label={`Apagar ${b.sigla}`} onClick={() => apagar(`/admin/bancos/${b.id}`, `${b.sigla} e os seus produtos`)}><Apagar /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>{form.id ? 'Editar produto' : 'Novo produto'}</h2>
        <form onSubmit={guardar} onInvalidCapture={avisarCampo(dialogo)}>
          <label>Banco
            <select value={form.banco_id ?? ''} onChange={(e) => setForm({ ...form, banco_id: e.target.value })}>
              <option value="">Título público (todos os bancos)</option>
              {bancos.map((b) => <option key={b.id} value={b.id}>{b.sigla}</option>)}
            </select>
          </label>
          <label>Tipo
            <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              {Object.entries(TIPOS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
          </label>
          {CAMPOS.map(([campo, nome, tipo]) => (
            <label key={campo}>{nome}
              <input type={tipo} step="any" min="0" required value={form[campo]} onChange={(e) => setForm({ ...form, [campo]: e.target.value })} />
            </label>
          ))}
          <button className="principal">Guardar</button>
          {form.id && <button type="button" onClick={() => setForm(VAZIO)}>Cancelar</button>}
        </form>
        <div className="tabela">
          <table>
            <thead><tr><th>Banco</th><th>Produto</th><th>Taxa</th><th className="prazo">Prazo</th><th>Acções</th></tr></thead>
            <tbody>
              {produtos.map((p) => {
                const dono = bancos.find((b) => b.id === p.banco_id);
                return (
                  <tr key={p.id}>
                    <td><span className="celula"><LogoBanco banco={dono} />{dono?.sigla ?? 'Tesouro'}</span></td>
                    <td>{p.nome}</td>
                    <td>{p.taxa_anual}%</td>
                    <td className="prazo">{p.prazo_minimo_meses} a {p.prazo_maximo_meses} m</td>
                    <td className="accoes">
                      <button type="button" className="icone-botao" title="Editar" aria-label={`Editar ${p.nome}`} onClick={() => setForm(p)}><Editar /></button>
                      <button type="button" className="icone-botao perigo" title="Apagar" aria-label={`Apagar ${p.nome}`} onClick={() => apagar(`/admin/produtos/${p.id}`, p.nome)}><Apagar /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}