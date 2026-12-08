import { useEffect } from 'react'

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return <p className="loading" role="status">{texto}</p>
}

export function Erro({ erro, onTentar }: { erro: Error; onTentar?: () => void }) {
  return (
    <div className="notice notice--erro" role="alert">
      <p><strong>Não foi possível carregar os dados.</strong> {erro.message}</p>
      <p className="muted">Confira se a API está rodando em <code>localhost:8000</code> ou use os dados fictícios com <code>VITE_USE_MOCK=true</code>.</p>
      {onTentar && <button className="btn btn--ghost" onClick={onTentar}>Tentar de novo</button>}
    </div>
  )
}

export function Toast({ mensagem, onFim }: { mensagem: string | null; onFim: () => void }) {
  useEffect(() => {
    if (!mensagem) return
    const t = setTimeout(onFim, 4000)
    return () => clearTimeout(t)
  }, [mensagem, onFim])

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {mensagem && <div className="toast">{mensagem}</div>}
    </div>
  )
}
