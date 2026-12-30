import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { DialogoProvider } from './components/Dialogo.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(<DialogoProvider><App /></DialogoProvider>);