import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { AssetTag } from '../components/AssetTag'
import { Carregando, Erro } from '../components/Feedback'
import { useAsync } from '../lib/useAsync'
import { TIPOS_EQUIPAMENTO, type TipoEquipamento } from '../types'

const PERIODOS = [30, 60, 90, 180, 365]

export function NovoEquipamento() {
  const tecnicos = useAsync(() => api.listarTecnicos())
  const navigate = useNavigate()
  const [patrimonio, setPatrimonio] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  async function salvar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const f = new FormData(ev.currentTarget)
    setSalvando(true)
    setErro(null)
    try {
      const novo = await api.criarEquipamento({
        nome: String(f.get('nome')).trim(),
        tipo: f.get('tipo') as TipoEquipamento,
        patrimonio: patrimonio.trim().toUpperCase(),
        setor: String(f.get('setor')).trim(),
        tecnico_responsavel_id: Number(f.get('tecnico')),
        data_aquisicao: f.get('aquisicao') ? new Date(String(f.get('aquisicao'))).toISOString() : null,
        periodicidade_dias: Number(f.get('periodicidade')),
      })
      navigate(`/equipamentos/${novo.id}`)
    } catch (e) {
      setErro((e as Error).message)
      setSalvando(false)
    }
  }

  if (tecnicos.status === 'carregando') return <Carregando />
  if (tecnicos.status === 'erro') return <Erro erro={tecnicos.error} onTentar={tecnicos.recarregar} />

  return (
    <>
      <Link to="/equipamentos" className="back">Voltar para equipamentos</Link>
      <header className="page-header">
        <h1 className="h-page">Cadastrar equipamento</h1>
        <p className="lede">Use o número da etiqueta de patrimônio colada no equipamento.</p>
      </header>

      <div className="form-layout">
        <form className="form panel" onSubmit={salvar}>
          <div className="field">
            <label className="label" htmlFor="patrimonio">Número de patrimônio</label>
            <input id="patrimonio" className="input input--pat" required value={patrimonio} onChange={(e) => setPatrimonio(e.target.value)} placeholder="UNP-000000" autoComplete="off" />
          </div>
          <div className="field">
            <label className="label" htmlFor="nome">Nome</label>
            <input id="nome" name="nome" className="input" required placeholder="Ex.: Desktop laboratório 2, bancada 4" />
          </div>
          <div className="form__row">
            <div className="field">
              <label className="label" htmlFor="tipo">Tipo</label>
              <select id="tipo" name="tipo" className="input" defaultValue="Desktop">
                {TIPOS_EQUIPAMENTO.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="setor">Setor</label>
              <input id="setor" name="setor" className="input" required placeholder="Ex.: Laboratório 2" />
            </div>
          </div>
          <div className="form__row">
            <div className="field">
              <label className="label" htmlFor="tecnico">Técnico responsável</label>
              <select id="tecnico" name="tecnico" className="input">
                {tecnicos.data.filter((t) => t.ativo).map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="aquisicao">Data de aquisição</label>
              <input id="aquisicao" name="aquisicao" type="date" className="input" />
            </div>
          </div>
          <fieldset className="field">
            <legend className="label">Preventiva a cada</legend>
            <div className="segmented">
              {PERIODOS.map((p) => (
                <label key={p}>
                  <input type="radio" name="periodicidade" value={p} defaultChecked={p === 90} />
                  <span>{p} dias</span>
                </label>
              ))}
            </div>
          </fieldset>

          {erro && <p className="error" role="alert">{erro}</p>}

          <div className="form__actions">
            <button className="btn btn--primary" disabled={salvando}>{salvando ? 'Cadastrando…' : 'Cadastrar equipamento'}</button>
            <Link to="/equipamentos" className="btn btn--ghost">Cancelar</Link>
          </div>
        </form>

        <aside className="form-preview" aria-hidden="true">
          <p className="muted">Como a etiqueta vai aparecer</p>
          <AssetTag patrimonio={patrimonio.trim().toUpperCase() || 'UNP-000000'} size="lg" />
        </aside>
      </div>
    </>
  )
}
