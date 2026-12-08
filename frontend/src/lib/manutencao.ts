import type { Equipamento } from '../types'

const DIA = 86_400_000

export type Situacao = 'atrasado' | 'em-breve' | 'em-dia' | 'sem-registro'

export const JANELA_EM_BREVE = 7

export const SITUACAO_LABEL: Record<Situacao, string> = {
  atrasado: 'Atrasado',
  'em-breve': 'Vence em breve',
  'em-dia': 'Em dia',
  'sem-registro': 'Sem manutenção registrada',
}

export function hoje(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function diasEntre(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / DIA)
}

export function addDias(d: Date, dias: number): Date {
  return new Date(d.getTime() + dias * DIA)
}

/** Data prevista da próxima preventiva: última manutenção + periodicidade. */
export function proximaManutencao(e: Equipamento): Date | null {
  const base = e.ultima_manutencao ?? e.data_aquisicao
  if (!base) return null
  const d = new Date(base)
  d.setHours(0, 0, 0, 0)
  return addDias(d, e.periodicidade_dias)
}

/** Dias até a próxima preventiva (negativo = atrasada). */
export function diasRestantes(e: Equipamento): number | null {
  const prox = proximaManutencao(e)
  return prox ? diasEntre(hoje(), prox) : null
}

export function situacao(e: Equipamento): Situacao {
  const dias = diasRestantes(e)
  if (dias === null) return 'sem-registro'
  if (dias < 0) return 'atrasado'
  if (dias <= JANELA_EM_BREVE) return 'em-breve'
  return 'em-dia'
}

/** Quanto do ciclo já passou, de 0 a 1 (pode passar de 1 se atrasado). */
export function progressoCiclo(e: Equipamento): number {
  const dias = diasRestantes(e)
  if (dias === null) return 0
  return (e.periodicidade_dias - dias) / e.periodicidade_dias
}

export function descreverPrazo(dias: number | null): string {
  if (dias === null) return 'sem data prevista'
  if (dias === 0) return 'vence hoje'
  if (dias === 1) return 'vence amanhã'
  if (dias === -1) return 'venceu ontem'
  if (dias < 0) return `atrasado há ${-dias} dias`
  return `vence em ${dias} dias`
}

const fmt = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
const fmtCurto = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' })

export function formatarData(iso: string | Date | null, curto = false): string {
  if (!iso) return 'Não informada'
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return (curto ? fmtCurto : fmt).format(d).replace('.', '')
}

export function plural(n: number, singular: string, pluralForm: string): string {
  return `${n} ${n === 1 ? singular : pluralForm}`
}
