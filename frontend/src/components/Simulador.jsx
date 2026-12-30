import { useEffect, useRef, useState } from 'react';
import { api, kz, TIPOS } from '../api.js';
import Resultado from './Resultado.jsx';
import LogoBanco from './LogoBanco.jsx';
import { useDialogo, avisarCampo } from './Dialogo.jsx';
import central from '../asset/central.png'

const rolar = (ref) => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function Simulador() {
  const [bancos, setBancos] = useState([]);
  const [bancoId, setBancoId] = useState('');
  const [produtos, setProdutos] = useState([]);
  const [produto, setProduto] = useState(null);
  const [form, setForm] = useState({ montante: '500000', meses: '12', inflacao: '', composto: false });
  const [resultado, setResultado] = useState(null);
  const [comparacao, setComparacao] = useState([]);
  const dialogo = useDialogo();
  const refBancos = useRef(null);
  const refProdutos = useRef(null);
  const refForm = useRef(null);

  useEffect(() => { api('/bancos').then(setBancos).catch((e) => dialogo.erro(e.message)); }, [dialogo]);

  useEffect(() => {
    setProdutos([]); setProduto(null); setResultado(null); setComparacao([]);
    if (!bancoId) return;
    let actual = true;
    api(`/bancos/${bancoId}/produtos`)
      .then((p) => actual && setProdutos(p))
      .catch((e) => actual && dialogo.erro(e.message));
    return () => { actual = false; };
  }, [bancoId, dialogo]);

  // Leva o utilizador ao passo seguinte
  useEffect(() => { if (produtos.length) rolar(refProdutos); }, [produtos]);
  useEffect(() => { if (produto) rolar(refForm); }, [produto]);

  function escolher(p) {
    setProduto(p); setResultado(null); setComparacao([]);
    setForm((f) => ({
      ...f,
      meses: String(Math.min(Math.max(Number(f.meses), p.prazo_minimo_meses), p.prazo_maximo_meses)),
    }));
  }

    useEffect(() => {
    const els = document.querySelectorAll(
      '.recepcao-texto, .imagem-central, .passo > h2, .passo > h3, .banco, .cartao, .passo form > *, .resultado section'
    );

    const mostrar = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { if (e.isIntersecting) e.target.dataset.anim = 'sim'; });
    }, { rootMargin: '0px 0px -40px 0px' });

    const esconder = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { if (!e.isIntersecting) e.target.dataset.anim = 'nao'; });
    }, { rootMargin: '60px' });

    els.forEach((el, i) => {
      el.style.setProperty('--atraso', `${(i % 4) * 0.1}s`);
      mostrar.observe(el);
      esconder.observe(el);
    });

    return () => { mostrar.disconnect(); esconder.disconnect(); };
  });

  const mudar = (campo) => (e) => {
    setForm({ ...form, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
    setResultado(null); setComparacao([]);
  };

  async function simular(e) {
    e.preventDefault();
    setResultado(null); setComparacao([]);
    try {
      const body = { ...form, produtoId: produto.id };
      setResultado(await api('/simular', { method: 'POST', body }));
      setComparacao(await api('/comparar', { method: 'POST', body }));
    } catch (err) { dialogo.erro(err.message); }
  }

  return (
    <div className="simulador">
      <div className="recepcao">
        <div className="recepcao-texto">
          <h3>Veja quanto o seu dinheiro pode render antes de investir</h3>
          <p>
            Escolha um banco, conheça os produtos de investimento e simule o montante e o prazo.
            Compare as opções, considere a inflação e decida com mais segurança.
          </p>
          <button className="principal" onClick={() => rolar(refBancos)}>Começar a simular</button>
        </div>
        <div className="barras" aria-hidden="true">
        </div>
      </div>

      <section className="passo" ref={refBancos}>
        <h3> Escolha o banco</h3>

        <div className="bancos">
          {bancos.map((b) => (
            <button key={b.id} className={'banco' + (bancoId === b.id ? ' activo' : '')}
              aria-pressed={bancoId === b.id} onClick={() => setBancoId(b.id)}>
              <span className="capa" style={{ backgroundImage: `url(/bancos/${b.sigla.toLowerCase()}.jpg)` }}>
                <LogoBanco banco={b} />
              </span>
              <span className="corpo">
                <strong>{b.sigla}</strong>
                <span>{b.nome}</span>
                <span className="mais">Ver investimentos</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {produtos.length > 0 && (
        <section className="passo" ref={refProdutos}>
          <h3>2. Escolha o investimento</h3>
          <div className="grelha">
            {produtos.map((p) => (
              <button key={p.id} className={'cartao' + (produto?.id === p.id ? ' activo' : '')} onClick={() => escolher(p)}>
                <span className="capa">
                  <span className="taxa">{p.taxa_anual}% ao ano</span>
                </span>
                <span className="corpo">
                  <strong>{p.nome}</strong>
                  <span>{TIPOS[p.tipo]}</span>
                  <span>Mínimo {kz(p.montante_minimo)}, de {p.prazo_minimo_meses} a {p.prazo_maximo_meses} meses</span>
                  <small>{p.fonte} ({p.actualizado_em})</small>
                  <span className="mais">Simular este</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {produto && (
        <section className="passo" ref={refForm}>
          <h3>3. Simule</h3>
          <form onSubmit={simular} onInvalidCapture={avisarCampo(dialogo)}>
            <label>Montante (Kz)
              <input type="number" min={produto.montante_minimo} step="any" required value={form.montante} onChange={mudar('montante')} />
            </label>
            <label>Prazo (meses)
              <input type="number" min={produto.prazo_minimo_meses} max={produto.prazo_maximo_meses} required value={form.meses} onChange={mudar('meses')} />
            </label>
            <label>Inflação anual % (opcional)
              <input type="number" min="0" step="0.01" value={form.inflacao} onChange={mudar('inflacao')} />
            </label>
            <label className="linha">
              <input type="checkbox" checked={form.composto} onChange={mudar('composto')} /> Reinvestir juros todos os meses (hipótese)
            </label>
            <button className="principal">Simular</button>
          </form>
        </section>
      )}

      {resultado && (
        <div className="resultado">
          <Resultado dados={resultado} comparacao={comparacao} comInflacao={Number(form.inflacao) > 0} />
        </div>
      )}
    </div>
  );
}