import type { Equipamento } from '../types'
import { descreverPrazo, diasRestantes, progressoCiclo, situacao } from '../lib/manutencao'

/** Quanto do ciclo de manutenção preventiva já passou. */
export function CycleBar({ equipamento }: { equipamento: Equipamento }) {
  const p = progressoCiclo(equipamento)
  const s = situacao(equipamento)
  const dias = diasRestantes(equipamento)
  return (
    <div className="cycle" data-situacao={s}>
      <div
        className="cycle__track"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(Math.min(p, 1) * 100)}
        aria-label={`Ciclo de ${equipamento.periodicidade_dias} dias`}
      >
        <span className="cycle__fill" style={{ width: `${Math.min(Math.max(p, 0), 1) * 100}%` }} />
      </div>
      <span className="cycle__label">{descreverPrazo(dias)}</span>
    </div>
  )
}
