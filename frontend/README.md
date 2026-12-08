# Inventário TI · frontend

React + TypeScript + Vite.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
```

## Dados

Por padrão (`VITE_USE_MOCK=true`) o app usa dados fictícios de `src/api/mock.ts`,
porque a API ainda só tem `POST /tecnicos/`. Com `VITE_USE_MOCK=false`, as chamadas
vão para `/api`, que o Vite encaminha para `http://localhost:8000`.

Endpoints que o frontend espera (ver `src/api/client.ts`):

| Método | Rota | Tela |
| --- | --- | --- |
| GET | `/equipamentos/` | Agenda, Equipamentos |
| GET | `/equipamentos/{id}` | Detalhe |
| POST | `/equipamentos/` | Cadastrar equipamento |
| GET | `/equipamentos/{id}/historico` | Detalhe |
| POST | `/manutencoes/` | Registrar manutenção |
| GET / POST | `/tecnicos/` | Técnicos |

## Estrutura

- `src/pages`: Agenda (início), Equipamentos, detalhe, cadastro e Técnicos
- `src/components`: etiqueta de patrimônio, linha do tempo, barra de ciclo, diálogo de manutenção
- `src/lib/manutencao.ts`: cálculo da próxima preventiva e da situação (atrasado, vence em breve, em dia)
