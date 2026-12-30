const icone = (d) => function Icone() {
  return (
    <svg className="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
  );
};

export const Editar = icone('M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z');
export const Apagar = icone('M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5');
export const Banco = icone('M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18');
export const Aviso = icone('M12 8v5M12 16.5v.5M12 3a9 9 0 100 18 9 9 0 000-18z');
