import type { Equipamento, HistoricoManutencao, Tecnico } from '../types'

// Datas relativas a hoje, para a agenda sempre ter algo para mostrar.
function diasAtras(n: number): string {
  const d = new Date()
  d.setHours(9, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

export const tecnicos: Tecnico[] = [
  { id: 1, nome: 'Helo Abrantes', email: 'helo@unespar.edu.br', especialidades: ['Redes', 'Servidores', 'Windows'], ativo: true },
  { id: 2, nome: 'Marcos Tavares', email: 'marcos@unespar.edu.br', especialidades: ['Impressoras', 'Hardware'], ativo: true },
  { id: 3, nome: 'Bianca Rocha', email: 'bianca@unespar.edu.br', especialidades: ['Notebooks', 'Windows', 'Linux'], ativo: true },
  { id: 4, nome: 'Jorge Nunes', email: 'jorge@unespar.edu.br', especialidades: ['Cabeamento'], ativo: false },
]

type Linha = [number, string, Equipamento['tipo'], string, string, number, number | null, number, number]
// id, nome, tipo, patrimônio, setor, técnico, última manutenção (dias atrás), periodicidade, aquisição (dias atrás)
const linhas: Linha[] = [
  [1, 'Switch principal 48 portas', 'Switch', 'UNP-004812', 'Rack bloco B', 1, 98, 90, 1400],
  [2, 'Servidor de arquivos', 'Servidor', 'UNP-003390', 'Sala de servidores', 1, 34, 30, 1900],
  [3, 'Impressora multifuncional', 'Impressora', 'UNP-005127', 'Secretaria', 2, 64, 60, 800],
  [4, 'Roteador Wi-Fi da biblioteca', 'Roteador', 'UNP-005560', 'Biblioteca', 1, 85, 90, 600],
  [5, 'Desktop da direção', 'Desktop', 'UNP-004401', 'Direção', 3, 176, 180, 1200],
  [6, 'Notebook de empréstimo 03', 'Notebook', 'UNP-005902', 'Biblioteca', 3, 118, 120, 300],
  [7, 'Impressora laser P&B', 'Impressora', 'UNP-004988', 'Sala dos professores', 2, 50, 60, 1000],
  [8, 'Desktop laboratório 3, bancada 1', 'Desktop', 'UNP-005310', 'Laboratório 3', 3, 160, 180, 700],
  [9, 'Desktop laboratório 3, bancada 2', 'Desktop', 'UNP-005311', 'Laboratório 3', 3, 160, 180, 700],
  [10, 'Switch laboratório 1', 'Switch', 'UNP-004200', 'Laboratório 1', 1, 70, 90, 1600],
  [11, 'Roteador da secretaria', 'Roteador', 'UNP-005561', 'Secretaria', 1, 40, 90, 600],
  [12, 'Projetor do auditório', 'Outro', 'UNP-003877', 'Auditório', 2, 200, 180, 2100],
  [13, 'Notebook da coordenação', 'Notebook', 'UNP-006015', 'Coordenação', 3, 20, 120, 150],
  [14, 'Nobreak do rack', 'Outro', 'UNP-004813', 'Rack bloco B', 1, null, 365, 340],
]

export const equipamentos: Equipamento[] = linhas.map(
  ([id, nome, tipo, patrimonio, setor, tecnico, ultima, periodicidade, aquisicao]) => ({
    id,
    nome,
    tipo,
    patrimonio,
    setor,
    tecnico_responsavel_id: tecnico,
    data_aquisicao: diasAtras(aquisicao),
    ultima_manutencao: ultima === null ? null : diasAtras(ultima),
    periodicidade_dias: periodicidade,
    ativo: true,
  }),
)

export const historicos: HistoricoManutencao[] = [
  { id: 1, equipamento_id: 1, tecnico_id: 1, tipo_manutencao: 'Preventiva', descricao: 'Limpeza, revisão de firmware e conferência das portas com erro.', realizada_em: diasAtras(98), proxima_previsto: diasAtras(8) },
  { id: 2, equipamento_id: 1, tecnico_id: 4, tipo_manutencao: 'Corretiva', descricao: 'Troca do cabo da porta 17, que derrubava o laboratório 3.', realizada_em: diasAtras(140), proxima_previsto: null },
  { id: 3, equipamento_id: 1, tecnico_id: 1, tipo_manutencao: 'Preventiva', descricao: 'Limpeza e reorganização do cabeamento do rack.', realizada_em: diasAtras(190), proxima_previsto: diasAtras(100) },
  { id: 4, equipamento_id: 3, tecnico_id: 2, tipo_manutencao: 'Preventiva', descricao: 'Limpeza do rolo de tração e troca do kit de manutenção.', realizada_em: diasAtras(64), proxima_previsto: diasAtras(4) },
  { id: 5, equipamento_id: 3, tecnico_id: 2, tipo_manutencao: 'Corretiva', descricao: 'Papel atolando na bandeja 2. Mola da bandeja substituída.', realizada_em: diasAtras(90), proxima_previsto: null },
  { id: 6, equipamento_id: 2, tecnico_id: 1, tipo_manutencao: 'Preventiva', descricao: 'Verificação do RAID, atualização do sistema e teste de backup.', realizada_em: diasAtras(34), proxima_previsto: diasAtras(4) },
]
