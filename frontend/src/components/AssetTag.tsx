import type { Situacao } from '../lib/manutencao'

interface Props {
  patrimonio: string
  size?: 'sm' | 'md' | 'lg'
  situacao?: Situacao
  legenda?: string
}

/**
 * A etiqueta de patrimônio: a plaquinha de alumínio rebitada
 * em todo equipamento público. É a assinatura visual do app.
 */
export function AssetTag({ patrimonio, size = 'md', situacao, legenda = 'Patrimônio' }: Props) {
  const [prefixo, numero] = patrimonio.includes('-') ? patrimonio.split(/-(.*)/s) : ['', patrimonio]
  return (
    <span className={`tag tag--${size}`} data-situacao={situacao}>
      <span className="tag__rivet tag__rivet--l" aria-hidden="true" />
      <span className="tag__body">
        {size !== 'sm' && <span className="tag__legenda">{legenda}</span>}
        <span className="tag__numero">
          {prefixo && <span className="tag__prefixo">{prefixo}</span>}
          {numero}
        </span>
      </span>
      <span className="tag__rivet tag__rivet--r" aria-hidden="true" />
    </span>
  )
}
