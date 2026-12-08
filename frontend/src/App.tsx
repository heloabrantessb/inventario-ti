import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Agenda } from './pages/Agenda'
import { EquipamentoDetalhe } from './pages/EquipamentoDetalhe'
import { Equipamentos } from './pages/Equipamentos'
import { NovoEquipamento } from './pages/NovoEquipamento'
import { Tecnicos } from './pages/Tecnicos'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Agenda />} />
          <Route path="equipamentos" element={<Equipamentos />} />
          <Route path="equipamentos/novo" element={<NovoEquipamento />} />
          <Route path="equipamentos/:id" element={<EquipamentoDetalhe />} />
          <Route path="tecnicos" element={<Tecnicos />} />
          <Route
            path="*"
            element={
              <div className="empty empty--box">
                <p>Esta página não existe.</p>
                <Link to="/" className="btn btn--ghost">Ir para a agenda</Link>
              </div>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
