import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { AssetTag } from '../components/AssetTag'
import { CycleBar } from '../components/CycleBar'
import { Carregando, Erro } from '../components/Feedback'
import { diasRestantes, SITUACAO_LABEL, situacao, type Situacao } from '../lib/manutencao'
import { useAsync } from '../lib/useAsync'
import { TIPOS_EQUIPAMENTO } from '../types'

export function Equipamentos() {
  const dados = useAsync(() => Promise.all([api.listarEquipamentos(), api.listarTecnicos()]))
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState('')
  const [setor, setSetor] = useState('')
  const [sit, setSit] = useState<Situacao | ''>('')

  const lista = useMemo(() => {
    if (dados.status !== 'ok') return []
    const termo = busca.trim().toLowerCase()
    return dados.data[0]
      .filter((e) => !termo || e.nome.toLowerCase().includes(termo) || e.patrimonio.toLowerCase().includes(termo))
      .filter((e) => !tipo || e.tipo === tipo)
      .filter((e) => !setor || e.setor === setor)
      .filter((e) => !sit || situacao(e) === sit)
      .sort((a, b) => (diasRestantes(a) ?? 9999) - (diasRestantes(b) ?? 9999))
  }, [dados, busca, tipo, setor, sit])

  if (dados.status === 'carregando') return <Carregando texto="Carregando equipamentos…" />
  if (dados.status === 'erro') return <Erro erro={dados.error} onTentar={dados.recarregar} />

  const [equipamentos, tecnicos] = dados.data
  const setores = [...new Set(equipamentos.map((e) => e.setor))].sort()
  const filtrando = busca || tipo || setor || sit

  return (
    <>
      <header className="page-header page-header--actions">
        <div>
          <h1 className="h-page">Equipamentos</h1>
          <p className="lede">{equipamentos.length} itens patrimoniados, ordenados pela próxima preventiva.</p>
        </div>
        <Link to="/equipamentos/novo" className="btn btn--primary">Cadastrar equipamento</Link>
      </header>

      <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="field field--grow">
          <label className="label" htmlFor="busca">Buscar</label>
          <input id="busca" className="input" type="search" placeholder="Nome ou patrimônio" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <div className="field">
          <label className="label" htmlFor="f-tipo">Tipo</label>
          <select id="f-tipo" className="input" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos</option>
            {TIPOS_EQUIPAMENTO.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="f-setor">Setor</label>
          <select id="f-setor" className="input" value={setor} onChange={(e) => setSetor(e.target.value)}>
            <option value="">Todos</option>
            {setores.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="f-sit">Situação</label>
          <select id="f-sit" className="input" value={sit} onChange={(e) => setSit(e.target.value as Situacao | '')}>
            <option value="">Todas</option>
            {(Object.keys(SITUACAO_LABEL) as Situacao[]).map((s) => <option key={s} value={s}>{SITUACAO_LABEL[s]}</option>)}
          </select>
        </div>
      </form>

      {lista.length === 0 ? (
        <div className="empty empty--box">
          <p>Nenhum equipamento com esses filtros.</p>
          {filtrando && (
            <button className="btn btn--ghost" onClick={() => { setBusca(''); setTipo(''); setSetor(''); setSit('') }}>
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Patrimônio</th>
              <th scope="col">Equipamento</th>
              <th scope="col">Setor</th>
              <th scope="col">Responsável</th>
              <th scope="col">Ciclo da preventiva</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((e) => (
              <tr key={e.id}>
                <td data-col="Patrimônio"><AssetTag patrimonio={e.patrimonio} size="sm" situacao={situacao(e)} /></td>
                <td data-col="Equipamento">
                  <Link to={`/equipamentos/${e.id}`} className="row-link">{e.nome}</Link>
                  <span className="muted block">{e.tipo}</span>
                </td>
                <td data-col="Setor">{e.setor}</td>
                <td data-col="Responsável">{tecnicos.find((t) => t.id === e.tecnico_responsavel_id)?.nome ?? 'Sem responsável'}</td>
                <td data-col="Ciclo"><CycleBar equipamento={e} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
