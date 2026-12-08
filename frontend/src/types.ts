// Espelha os models do backend (app/models/*.py)

export type TipoEquipamento =
  | 'Desktop'
  | 'Notebook'
  | 'Impressora'
  | 'Roteador'
  | 'Switch'
  | 'Servidor'
  | 'Outro'

export const TIPOS_EQUIPAMENTO: TipoEquipamento[] = [
  'Desktop',
  'Notebook',
  'Impressora',
  'Roteador',
  'Switch',
  'Servidor',
  'Outro',
]

export type TipoManutencao = 'Preventiva' | 'Corretiva'

export interface Tecnico {
  id: number
  nome: string
  email: string
  especialidades: string[]
  ativo: boolean
}

export type TecnicoCreate = Pick<Tecnico, 'nome' | 'email' | 'especialidades'>

export interface Equipamento {
  id: number
  nome: string
  tipo: TipoEquipamento
  patrimonio: string
  setor: string
  tecnico_responsavel_id: number
  data_aquisicao: string | null
  ultima_manutencao: string | null
  periodicidade_dias: number
  ativo: boolean
}

export type EquipamentoCreate = Pick<
  Equipamento,
  'nome' | 'tipo' | 'patrimonio' | 'setor' | 'tecnico_responsavel_id' | 'data_aquisicao' | 'periodicidade_dias'
>

export interface HistoricoManutencao {
  id: number
  equipamento_id: number
  tecnico_id: number
  tipo_manutencao: TipoManutencao
  descricao: string
  realizada_em: string
  proxima_previsto: string | null
}

export type HistoricoCreate = Pick<HistoricoManutencao, 'equipamento_id' | 'tecnico_id' | 'tipo_manutencao' | 'descricao'>
