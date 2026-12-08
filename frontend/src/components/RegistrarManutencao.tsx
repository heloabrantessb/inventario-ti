import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import type { Equipamento, Tecnico, TipoManutencao } from '../types'

interface Props {
  equipamento: Equipamento | null
  tecnicos: Tecnico[]
  onFechar: () => void
  onSalvo: (mensagem: string) => void
}

export function RegistrarManutencao({ equipamento, tecnicos, onFechar, onSalvo }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [tipo, setTipo] = useState<TipoManutencao>('Preventiva')
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (equipamento && !dialog.open) {
      setTipo('Preventiva')
      setErro(null)
      dialog.showModal()
    }
    if (!equipamento && dialog.open) dialog.close()
  }, [equipamento])

  async function salvar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (!equipamento) return
    const form = new FormData(ev.currentTarget)
    const descricao = String(form.get('descricao') ?? '').trim()
    if (descricao.length < 5) {
      setErro('Descreva o que foi feito, para quem fizer a próxima manutenção.')
      return
    }
    setSalvando(true)
    try {
      await api.registrarManutencao({
        equipamento_id: equipamento.id,
        tecnico_id: Number(form.get('tecnico_id')),
        tipo_manutencao: tipo,
        descricao,
      })
      onSalvo(`Manutenção registrada em ${equipamento.patrimonio}.`)
    } catch (e) {
      setErro((e as Error).message)
    } finally {
      setSalvando(false)
    }
  }

  const ativos = tecnicos.filter((t) => t.ativo)

  return (
    <dialog ref={ref} className="dialog" onClose={onFechar} aria-labelledby="registrar-titulo">
      {equipamento && (
        <form onSubmit={salvar} className="form">
          <header>
            <h2 id="registrar-titulo" className="h-section">Registrar manutenção</h2>
            <p className="muted">
              {equipamento.nome}, patrimônio {equipamento.patrimonio}
            </p>
          </header>

          <fieldset className="field">
            <legend className="label">Tipo</legend>
            <div className="segmented">
              {(['Preventiva', 'Corretiva'] as const).map((t) => (
                <label key={t}>
                  <input type="radio" name="tipo" value={t} checked={tipo === t} onChange={() => setTipo(t)} />
                  <span>{t}</span>
                </label>
              ))}
            </div>
            <p className="hint">
              {tipo === 'Preventiva'
                ? `Reinicia o ciclo de ${equipamento.periodicidade_dias} dias a partir de hoje.`
                : 'Não altera a data da próxima preventiva.'}
            </p>
          </fieldset>

          <div className="field">
            <label className="label" htmlFor="tecnico_id">Técnico</label>
            <select id="tecnico_id" name="tecnico_id" className="input" defaultValue={equipamento.tecnico_responsavel_id}>
              {ativos.map((t) => (
                <option key={t.id} value={t.id}>{t.nome}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="label" htmlFor="descricao">O que foi feito</label>
            <textarea id="descricao" name="descricao" rows={4} className="input" placeholder="Ex.: Limpeza interna, troca da pasta térmica e atualização do sistema." />
          </div>

          {erro && <p className="error" role="alert">{erro}</p>}

          <footer className="form__actions">
            <button type="submit" className="btn btn--primary" disabled={salvando}>
              {salvando ? 'Registrando…' : 'Registrar manutenção'}
            </button>
            <button type="button" className="btn btn--ghost" onClick={onFechar}>Cancelar</button>
          </footer>
        </form>
      )}
    </dialog>
  )
}
