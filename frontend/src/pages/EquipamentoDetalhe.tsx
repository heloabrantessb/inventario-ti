import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { AssetTag } from '../components/AssetTag'
import { CycleBar } from '../components/CycleBar'
import { Carregando, Erro, Toast } from '../components/Feedback'
import { RegistrarManutencao } from '../components/RegistrarManutencao'
import { StatusPill } from '../components/StatusPill'
import { formatarData, proximaManutencao, situacao } from '../lib/manutencao'
import { useAsync } from '../lib/useAsync'
import type { Equipamento } from '../types'

export function EquipamentoDetalhe() {
  const id = Number(useParams().id)
  const dados = useAsync(
    () => Promise.all([api.buscarEquipamento(id), api.listarHistorico(id), api.listarTecnicos()]),
    [id],
  )
  const [registrando, setRegistrando] = useState<Equipamento | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const limparToast = useCallback(() => setToast(null), [])

  if (dados.status === 'carregando') return <Carregando />
  if (dados.status === 'erro') return <Erro erro={dados.error} onTentar={dados.recarregar} />

  const [e, historico, tecnicos] = dados.data
  const nomeTecnico = (tid: number) => tecnicos.find((t) => t.id === tid)?.nome ?? 'Técnico removido'
  const s = situacao(e)

  return (
    <>
      <Link to="/equipamentos" className="back">Voltar para equipamentos</Link>

      <header className="detail-hero">
        <AssetTag patrimonio={e.patrimonio} size="lg" situacao={s} />
        <div className="detail-hero__info">
          <h1 className="h-page">{e.nome}</h1>
          <p className="lede">{e.tipo} no setor {e.setor}</p>
          <div className="detail-hero__status">
            <StatusPill situacao={s} />
            <button className="btn btn--primary" onClick={() => setRegistrando(e)}>Registrar manutenção</button>
          </div>
        </div>
      </header>

      <div className="detail-grid section">
        <section aria-labelledby="ficha" className="panel">
          <h2 id="ficha" className="h-section">Ficha</h2>
          <dl className="facts">
            <div><dt>Responsável</dt><dd>{nomeTecnico(e.tecnico_responsavel_id)}</dd></div>
            <div><dt>Aquisição</dt><dd>{formatarData(e.data_aquisicao)}</dd></div>
            <div><dt>Última manutenção</dt><dd>{formatarData(e.ultima_manutencao)}</dd></div>
            <div><dt>Próxima preventiva</dt><dd>{formatarData(proximaManutencao(e))}</dd></div>
            <div><dt>Periodicidade</dt><dd>A cada {e.periodicidade_dias} dias</dd></div>
          </dl>
          <div className="facts__cycle">
            <CycleBar equipamento={e} />
          </div>
        </section>

        <section aria-labelledby="historico">
          <h2 id="historico" className="h-section">Histórico de manutenções</h2>
          {historico.length === 0 ? (
            <p className="empty">Nenhuma manutenção registrada. Registre a primeira para começar a contar o ciclo.</p>
          ) : (
            <ol className="history">
              {historico.map((h) => (
                <li key={h.id} data-tipo={h.tipo_manutencao}>
                  <div className="history__head">
                    <span className="history__tipo">{h.tipo_manutencao}</span>
                    <time dateTime={h.realizada_em}>{formatarData(h.realizada_em)}</time>
                  </div>
                  <p>{h.descricao}</p>
                  <p className="muted">{nomeTecnico(h.tecnico_id)}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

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
