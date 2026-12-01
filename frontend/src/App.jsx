import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Produtos from './pages/Produtos.jsx';

// Só deixa entrar na área interna se houver sessão (login válido).
function Protegida({ children }) {
  const { usuario } = useAuth();
  return usuario ? children : <Navigate to="/login" replace />;
}

// Se já está logado, não precisa ver login/cadastro.
function Publica({ children }) {
  const { usuario } = useAuth();
  return usuario ? <Navigate to="/produtos" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/produtos" replace />} />
      <Route path="/login" element={<Publica><Login /></Publica>} />
      <Route path="/cadastro" element={<Publica><Register /></Publica>} />
      <Route path="/produtos" element={<Protegida><Produtos /></Protegida>} />
      <Route path="*" element={<Navigate to="/produtos" replace />} />
    </Routes>
  );
}
