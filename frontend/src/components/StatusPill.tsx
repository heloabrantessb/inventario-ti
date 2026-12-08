import { SITUACAO_LABEL, type Situacao } from '../lib/manutencao'

export function StatusPill({ situacao }: { situacao: Situacao }) {
  return (
    <span className="pill" data-situacao={situacao}>
      <span className="pill__dot" aria-hidden="true" />
      {SITUACAO_LABEL[situacao]}
    </span>
  )
}
