import { useCallback, useState, type FormEvent, type KeyboardEvent } from 'react'
import { api } from '../api/client'
import { Carregando, Erro, Toast } from '../components/Feedback'
import { useAsync } from '../lib/useAsync'

export function Tecnicos() {
  const dados = useAsync(() => Promise.all([api.listarTecnicos(), api.listarEquipamentos()]))
  const [toast, setToast] = useState<string | null>(null)
  const limparToast = useCallback(() => setToast(null), [])

  if (dados.status === 'carregando') return <Carregando texto="Carregando técnicos…" />
  if (dados.status === 'erro') return <Erro erro={dados.error} onTentar={dados.recarregar} />

  const [tecnicos, equipamentos] = dados.data
  const ordenados = [...tecnicos].sort((a, b) => Number(b.ativo) - Number(a.ativo) || a.nome.localeCompare(b.nome))

  return (
    <>
      <header className="page-header">
        <h1 className="h-page">Técnicos</h1>
        <p className="lede">Quem cuida de cada equipamento e no que é especialista.</p>
      </header>

      <div className="form-layout">
        <ul className="people">
          {ordenados.map((t) => {
            const total = equipamentos.filter((e) => e.tecnico_responsavel_id === t.id).length
            return (
              <li key={t.id} className="person" data-ativo={t.ativo}>
                <div>
                  <p className="person__nome">
                    {t.nome}
                    {!t.ativo && <span className="person__inativo">Inativo</span>}
                  </p>
                  <p className="muted">{t.email}</p>
                  <ul className="chips" aria-label="Especialidades">
                    {t.especialidades.map((esp) => <li key={esp}>{esp}</li>)}
                  </ul>
                </div>
                <p className="person__total">
                  <span className="person__num">{total}</span>
                  <span className="muted">{total === 1 ? 'equipamento' : 'equipamentos'}</span>
                </p>
              </li>
            )
          })}
        </ul>

        <NovoTecnico
          onSalvo={(nome) => {
            setToast(`${nome} cadastrado.`)
            dados.recarregar()
          }}
        />
      </div>
      <Toast mensagem={toast} onFim={limparToast} />
    </>
  )
}

function NovoTecnico({ onSalvo }: { onSalvo: (nome: string) => void }) {
  const [especialidades, setEspecialidades] = useState<string[]>([])
  const [rascunho, setRascunho] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  function adicionar() {
    const valor = rascunho.trim().replace(/,$/, '')
    if (valor && !especialidades.includes(valor)) setEspecialidades([...especialidades, valor])
    setRascunho('')
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      adicionar()
    } else if (e.key === 'Backspace' && !rascunho && especialidades.length) {
      setEspecialidades(especialidades.slice(0, -1))
    }
  }

  async function salvar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const form = ev.currentTarget
    const f = new FormData(form)
    const nome = String(f.get('nome')).trim()
    const lista = rascunho.trim() ? [...especialidades, rascunho.trim()] : especialidades
    if (lista.length === 0) {
      setErro('Adicione pelo menos uma especialidade.')
      return
    }
    setSalvando(true)
    setErro(null)
    try {
      await api.criarTecnico({ nome, email: String(f.get('email')).trim(), especialidades: lista })
      form.reset()
      setEspecialidades([])
      setRascunho('')
      onSalvo(nome)
    } catch (e) {
      setErro((e as Error).message)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form className="form panel form--sticky" onSubmit={salvar} aria-labelledby="novo-tecnico">
      <h2 id="novo-tecnico" className="h-section">Cadastrar técnico</h2>
      <div className="field">
        <label className="label" htmlFor="t-nome">Nome</label>
        <input id="t-nome" name="nome" className="input" required />
      </div>
      <div className="field">
        <label className="label" htmlFor="t-email">E-mail</label>
        <input id="t-email" name="email" type="email" className="input" required />
      </div>
      <div className="field">
        <label className="label" htmlFor="t-esp">Especialidades</label>
        <div className="chip-input">
          <ul className="chips">
            {especialidades.map((esp) => (
              <li key={esp}>
                {esp}
                <button type="button" onClick={() => setEspecialidades(especialidades.filter((x) => x !== esp))} aria-label={`Remover ${esp}`}>×</button>
              </li>
            ))}
          </ul>
          <input id="t-esp" value={rascunho} onChange={(e) => setRascunho(e.target.value)} onKeyDown={onKey} onBlur={adicionar} placeholder={especialidades.length ? '' : 'Ex.: Redes'} aria-describedby="t-esp-hint" />
        </div>
        <p id="t-esp-hint" className="hint">Tecle Enter ou vírgula para adicionar.</p>
      </div>
      {erro && <p className="error" role="alert">{erro}</p>}
      <button className="btn btn--primary" disabled={salvando}>{salvando ? 'Cadastrando…' : 'Cadastrar técnico'}</button>
    </form>
  )
}
