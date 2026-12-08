import type {
  Equipamento,
  EquipamentoCreate,
  HistoricoCreate,
  HistoricoManutencao,
  Tecnico,
  TecnicoCreate,
} from '../types'
import * as mock from './mock'

const BASE = import.meta.env.VITE_API_URL ?? '/api'
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    let detail = `Erro ${res.status}`
    try {
      const body = await res.json()
      if (typeof body.detail === 'string') detail = body.detail
    } catch {
      /* resposta sem JSON */
    }
    throw new ApiError(res.status, detail)
  }
  return res.json() as Promise<T>
}

// Simula a latência da rede para os estados de carregamento aparecerem.
const delay = <T,>(value: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(structuredClone(value)), ms))

/*
 * Endpoints esperados no FastAPI (só POST /tecnicos/ existe hoje):
 *   GET  /equipamentos/            GET  /equipamentos/{id}
 *   POST /equipamentos/            GET  /equipamentos/{id}/historico
 *   POST /manutencoes/             GET  /tecnicos/   POST /tecnicos/
 */
export const api = {
  listarEquipamentos(): Promise<Equipamento[]> {
    return USE_MOCK ? delay(mock.equipamentos) : request('/equipamentos/')
  },

  buscarEquipamento(id: number): Promise<Equipamento> {
    if (!USE_MOCK) return request(`/equipamentos/${id}`)
    const e = mock.equipamentos.find((x) => x.id === id)
    return e ? delay(e) : Promise.reject(new ApiError(404, 'Equipamento não encontrado.'))
  },

  criarEquipamento(data: EquipamentoCreate): Promise<Equipamento> {
    if (!USE_MOCK) return request('/equipamentos/', { method: 'POST', body: JSON.stringify(data) })
    if (mock.equipamentos.some((e) => e.patrimonio === data.patrimonio)) {
      return Promise.reject(new ApiError(409, `Já existe um equipamento com o patrimônio ${data.patrimonio}.`))
    }
    const novo: Equipamento = { ...data, id: Date.now(), ultima_manutencao: null, ativo: true }
    mock.equipamentos.push(novo)
    return delay(novo)
  },

  listarHistorico(equipamentoId: number): Promise<HistoricoManutencao[]> {
    if (!USE_MOCK) return request(`/equipamentos/${equipamentoId}/historico`)
    return delay(
      mock.historicos
        .filter((h) => h.equipamento_id === equipamentoId)
        .sort((a, b) => b.realizada_em.localeCompare(a.realizada_em)),
    )
  },

  registrarManutencao(data: HistoricoCreate): Promise<HistoricoManutencao> {
    if (!USE_MOCK) return request('/manutencoes/', { method: 'POST', body: JSON.stringify(data) })
    const agora = new Date().toISOString()
    const equipamento = mock.equipamentos.find((e) => e.id === data.equipamento_id)
    let proxima: string | null = null
    if (equipamento && data.tipo_manutencao === 'Preventiva') {
      equipamento.ultima_manutencao = agora
      const d = new Date()
      d.setDate(d.getDate() + equipamento.periodicidade_dias)
      proxima = d.toISOString()
    }
    const registro: HistoricoManutencao = { ...data, id: Date.now(), realizada_em: agora, proxima_previsto: proxima }
    mock.historicos.push(registro)
    return delay(registro)
  },

  listarTecnicos(): Promise<Tecnico[]> {
    return USE_MOCK ? delay(mock.tecnicos) : request('/tecnicos/')
  },

  criarTecnico(data: TecnicoCreate): Promise<Tecnico> {
    if (!USE_MOCK) return request('/tecnicos/', { method: 'POST', body: JSON.stringify(data) })
    if (mock.tecnicos.some((t) => t.email === data.email)) {
      return Promise.reject(new ApiError(409, `O e-mail ${data.email} já está cadastrado.`))
    }
    const novo: Tecnico = { ...data, id: Date.now(), ativo: true }
    mock.tecnicos.push(novo)
    return delay(novo)
  },
}
