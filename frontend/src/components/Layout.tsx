import { NavLink, Outlet } from 'react-router-dom'

export function Layout() {
  return (
    <>
      <a href="#conteudo" className="skip">Pular para o conteúdo</a>
      <header className="topbar">
        <div className="topbar__inner">
          <NavLink to="/" className="brand">
            <span className="brand__plate" aria-hidden="true">
              <span />
            </span>
            Inventário TI
          </NavLink>
          <nav aria-label="Principal" className="nav">
            <NavLink to="/" end>Agenda</NavLink>
            <NavLink to="/equipamentos">Equipamentos</NavLink>
            <NavLink to="/tecnicos">Técnicos</NavLink>
          </nav>
        </div>
      </header>
      <main id="conteudo" className="page">
        <Outlet />
      </main>
    </>
  )
}
