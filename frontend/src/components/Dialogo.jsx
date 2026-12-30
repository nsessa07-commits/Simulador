import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import './dialogo.css';

const TIPOS = {
  sucesso: ['Sucesso', 'M20 6L9 17l-5-5'],
  erro: ['Erro', 'M18 6L6 18M6 6l12 12'],
  aviso: ['Atenção', 'M12 7v7M12 17.5v.5'],
  confirmar: ['Confirmar', 'M9.5 9a2.5 2.5 0 115 .2c0 1.8-2.5 2-2.5 4M12 17.5v.5'],
};

const Contexto = createContext(null);
export const useDialogo = () => useContext(Contexto);

export function DialogoProvider({ children }) {
  const [msg, setMsg] = useState(null);
  const caixa = useRef(null);
  const resolver = useRef(null);

  const accoes = useMemo(() => {
    const abrir = (tipo, texto) => new Promise((resolve) => {
      resolver.current?.(false);
      resolver.current = resolve;
      setMsg({ tipo, texto });
    });
    return {
      sucesso: (texto) => abrir('sucesso', texto),
      erro: (texto) => abrir('erro', texto),
      aviso: (texto) => abrir('aviso', texto),
      confirmar: (texto) => abrir('confirmar', texto),
    };
  }, []);

  useEffect(() => {
    if (msg && !caixa.current.open) caixa.current.showModal();
  }, [msg]);

  function fechar(resposta) {
    resolver.current?.(resposta);
    resolver.current = null;
    caixa.current.close();
    setMsg(null);
  }

  return (
    <Contexto.Provider value={accoes}>
      {children}
      <dialog ref={caixa} className="dialogo" onCancel={(e) => { e.preventDefault(); fechar(false); }}>
        {msg && (
          <div className={`dialogo-cartao tipo-${msg.tipo}`}>
            <div className="dialogo-corpo">
              <span className="dialogo-icone">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={TIPOS[msg.tipo][1]} />
                </svg>
              </span>
              <div>
                <h3>{TIPOS[msg.tipo][0]}</h3>
                <p>{msg.texto}</p>
              </div>
            </div>
            <div className="dialogo-botoes">
              {msg.tipo === 'confirmar' && <button type="button" onClick={() => fechar(false)}>Cancelar</button>}
              <button type="button" className="principal" autoFocus={msg.tipo !== 'confirmar'} onClick={() => fechar(true)}>
                {msg.tipo === 'confirmar' ? 'Sim, continuar' : 'OK'}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </Contexto.Provider>
  );
}

// Substitui os balões de validação do navegador pelo cartão de diálogo
export function avisarCampo(dialogo) {
  return (e) => {
    e.preventDefault();
    const campo = e.target;
    if (campo !== campo.form.querySelector(':invalid')) return; // só o primeiro erro
    const nome = campo.closest('label')?.firstChild.textContent.trim() ?? 'campo';
    const v = campo.validity;
    dialogo.aviso(
      v.valueMissing ? `Preencha o campo "${nome}".`
        : v.rangeUnderflow ? `"${nome}": o mínimo é ${campo.min}.`
          : v.rangeOverflow ? `"${nome}": o máximo é ${campo.max}.`
            : `Valor inválido em "${nome}".`);
  };
}