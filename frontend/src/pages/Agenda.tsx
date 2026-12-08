import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { AssetTag } from '../components/AssetTag'
import { Carregando, Erro, Toast } from '../components/Feedback'
import { MaintenanceTimeline } from '../components/MaintenanceTimeline'
import { RegistrarManutencao } from '../components/RegistrarManutencao'
import { descreverPrazo, diasRestantes, plural, situacao } from '../lib/manutencao'
import { useAsync } from '../lib/useAsync'
import type { Equipamento, Tecnico } from '../types'

export function Agenda() {
  const dados = useAsync(() => Promise.all([api.listarEquipamentos(), api.listarTecnicos()]))
  const [registrando, setRegistrando] = useState<Equipamento | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const limparToast = useCallback(() => setToast(null), [])

  if (dados.status === 'carregando') return <Carregando texto="Carregando a agenda…" />
  if (dados.status === 'erro') return <Erro erro={dados.error} onTentar={dados.recarregar} />

  const [equipamentos, tecnicos] = dados.data
  const ativos = equipamentos.filter((e) => e.ativo)
  const porPrazo = (a: Equipamento, b: Equipamento) => (diasRestantes(a) ?? 0) - (diasRestantes(b) ?? 0)
  const atrasados = ativos.filter((e) => situacao(e) === 'atrasado').sort(porPrazo)
  const emBreve = ativos.filter((e) => situacao(e) === 'em-breve').sort(porPrazo)
  const semRegistro = ativos.filter((e) => situacao(e) === 'sem-registro')

  return (
    <>
      <header className="page-header">
        <h1 className="h-page">Agenda de manutenção</h1>
        <p className="lede">
          {atrasados.length === 0 && emBreve.length === 0
            ? 'Todas as preventivas estão em dia.'
            : <>
                <strong className="t-atrasado">{plural(atrasados.length, 'equipamento está', 'equipamentos estão')}</strong> com a preventiva atrasada
                e <strong className="t-em-breve">{plural(emBreve.length, 'vence', 'vencem')}</strong> nos próximos 7 dias.
              </>}
        </p>
      </header>

      <section aria-labelledby="linha-do-tempo" className="section">
        <h2 id="linha-do-tempo" className="sr-only">Linha do tempo das preventivas</h2>
        <MaintenanceTimeline equipamentos={ativos} />
        <ul className="legend" aria-label="Legenda">
          <li data-situacao="atrasado">Atrasado</li>
          <li data-situacao="em-breve">Vence em até 7 dias</li>
          <li data-situacao="em-dia">Em dia</li>
        </ul>
      </section>

      <div className="split section">
        <ListaPrazos
          titulo="Atrasados"
          vazio="Nenhuma preventiva atrasada."
          itens={atrasados}
          tecnicos={tecnicos}
          onRegistrar={setRegistrando}
        />
        <ListaPrazos
          titulo="Próximos 7 dias"
          vazio="Nada vence nesta semana."
          itens={emBreve}
          tecnicos={tecnicos}
          onRegistrar={setRegistrando}
        />
      </div>

      {semRegistro.length > 0 && (
        <p className="notice section">
          {plural(semRegistro.length, 'equipamento ainda não tem', 'equipamentos ainda não têm')} manutenção registrada nem data de aquisição:{' '}
          {semRegistro.map((e, i) => (
            <span key={e.id}>{i > 0 && ', '}<Link to={`/equipamentos/${e.id}`}>{e.nome}</Link></span>
          ))}.
        </p>
      )}

      <RegistrarManutencao
        equipamento={registrando}
        tecnicos={tecnicos}
        onFechar={() => setRegistrando(null)}
        onSalvo={(msg) => {
          setRegistrando(null)
          setToast(msg)
          dados.recarregar()
        }}
      />
      <Toast mensagem={toast} onFim={limparToast} />
    </>
  )
}

interface ListaProps {
  titulo: string
  vazio: string
  itens: Equipamento[]
  tecnicos: Tecnico[]
  onRegistrar: (e: Equipamento) => void
}

function ListaPrazos({ titulo, vazio, itens, tecnicos, onRegistrar }: ListaProps) {
  const id = `lista-${titulo.toLowerCase().replace(/\W+/g, '-')}`
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="h-section">{titulo} <span className="count">{itens.length}</span></h2>
      {itens.length === 0 ? (
        <p className="empty">{vazio}</p>
      ) : (
        <ul className="due-list">
          {itens.map((e) => {
            const tecnico = tecnicos.find((t) => t.id === e.tecnico_responsavel_id)
            return (
              <li key={e.id} className="due" data-situacao={situacao(e)}>
                <AssetTag patrimonio={e.patrimonio} size="sm" />
                <div className="due__info">
                  <Link to={`/equipamentos/${e.id}`} className="due__nome">{e.nome}</Link>
                  <span className="due__meta">
                    <span>{e.setor}</span>
                    {tecnico && <span>{tecnico.nome}</span>}
                  </span>
                </div>
                <span className="due__prazo">{descreverPrazo(diasRestantes(e))}</span>
                <button className="btn btn--small" onClick={() => onRegistrar(e)}>
                  Registrar<span className="sr-only"> manutenção de {e.nome}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
