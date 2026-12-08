import { Link } from 'react-router-dom'
import type { Equipamento } from '../types'
import { addDias, diasRestantes, formatarData, hoje, situacao } from '../lib/manutencao'

const INICIO = -21
const FIM = 35
const LARGURA_ITEM = 15 // % da faixa ocupada por uma etiqueta, para evitar sobreposição

interface Item {
  e: Equipamento
  dias: number
  x: number
  lane: number
  alemDoInicio: boolean
}

function posicionar(equipamentos: Equipamento[]): Item[] {
  const itens = equipamentos
    .map((e) => ({ e, dias: diasRestantes(e) }))
    .filter((i): i is { e: Equipamento; dias: number } => i.dias !== null && i.dias <= FIM)
    .map(({ e, dias }) => {
      const clamp = Math.max(dias, INICIO)
      return { e, dias, x: ((clamp - INICIO) / (FIM - INICIO)) * 100, lane: 0, alemDoInicio: dias < INICIO }
    })
    .sort((a, b) => a.x - b.x)

  const fimDaFaixa: number[] = []
  for (const item of itens) {
    let lane = fimDaFaixa.findIndex((fim) => fim <= item.x)
    if (lane === -1) lane = fimDaFaixa.length
    fimDaFaixa[lane] = item.x + LARGURA_ITEM
    item.lane = lane
  }
  return itens
}

/** Agenda das preventivas: cada etiqueta fica no dia em que a manutenção vence. */
export function MaintenanceTimeline({ equipamentos }: { equipamentos: Equipamento[] }) {
  const itens = posicionar(equipamentos)
  const faixas = Math.max(1, ...itens.map((i) => i.lane + 1))
  const xHoje = ((0 - INICIO) / (FIM - INICIO)) * 100
  const marcas = Array.from({ length: Math.floor((FIM - INICIO) / 7) + 1 }, (_, i) => INICIO + i * 7)

  return (
    <div className="timeline-scroll" tabIndex={0} aria-label="Agenda de manutenção, role para os lados">
      <div className="timeline" style={{ ['--faixas' as string]: faixas }}>
        <div className="timeline__passado" style={{ width: `${xHoje}%` }} aria-hidden="true" />
        <div className="timeline__hoje" style={{ left: `${xHoje}%` }}>
          <span>Hoje</span>
        </div>

        <ol className="timeline__itens">
          {itens.map(({ e, dias, x, lane, alemDoInicio }) => (
            <li key={e.id} style={{ left: `${x}%`, top: `calc(${lane} * var(--faixa-altura))` }} data-situacao={situacao(e)}>
              <Link to={`/equipamentos/${e.id}`} className="marker">
                <span className="marker__pat">
                  {alemDoInicio && <span aria-hidden="true">« </span>}
                  {e.patrimonio}
                </span>
                <span className="marker__nome">{e.nome}</span>
                <span className="sr-only">
                  {dias < 0 ? `, atrasado há ${-dias} dias` : `, vence em ${dias} dias`}
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="timeline__eixo" aria-hidden="true">
          {marcas.map((d) => (
            <span key={d} style={{ left: `${((d - INICIO) / (FIM - INICIO)) * 100}%` }}>
              {formatarData(addDias(hoje(), d), true)}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
