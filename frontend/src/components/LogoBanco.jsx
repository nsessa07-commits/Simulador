export default function LogoBanco({ banco }) {
  return banco?.imagem
    ? <img className="logo" src={banco.imagem} alt={`Imagem do ${banco.nome}`} />
    : <span className="logo">{(banco?.sigla ?? 'T').slice(0, 2)}</span>;
}
