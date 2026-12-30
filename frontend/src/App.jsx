import { useState } from 'react';
import Simulador from './components/Simulador.jsx';
import Admin from './components/Admin.jsx';
import { Banco, Aviso } from './components/Icones.jsx';
import { Home, LayoutDashboard } from 'lucide-react'
import img from './asset/icon2.png'

export default function App() {
  const [pagina, setPagina] = useState('simulador');
  return (
    <>
      <header>
        <img src={img} alt="" />
        <nav>
          {[['simulador', <Home></Home>], ['admin', <LayoutDashboard></LayoutDashboard>]].map(([id, nome]) => (
            <button key={id} className={pagina === id ? 'activo' : ''} onClick={() => setPagina(id)}>{nome}</button>
          ))}
        </nav>
      </header>
      <main>{pagina === 'simulador' ? <Simulador /> : <Admin />}</main>
      <footer>
        <div>
          <p><Banco /><strong>Simulador de Investimentos</strong></p>
          <p><Aviso />Simulação indicativa, não é aconselhamento financeiro. Confirme as condições no banco.</p>
          <p>© {new Date().getFullYear()} Simulador de Investimentos · Nsessa Dev, Angola</p>
        </div>
      </footer>
    </>
  );
}
