import { type Node, type Edge } from 'reactflow';

export interface Template {
  id: string;
  name: string;
  description: string;
  icon: string;
  examples: string[];
  nodes: Node[];
  edges: Edge[];
}

export const templates: Template[] = [
  {
    id: 'venda-produtos',
    name: 'Venda de Produtos Físicos',
    description: 'Para quem compra e revende produtos',
    icon: '📦',
    examples: ['Loja de roupas', 'Revenda', 'E-commerce'],
    nodes: [
      {
        id: 'node-1',
        type: 'investimento',
        position: { x: 100, y: 100 },
        data: {
          label: 'Investimento Inicial',
          valorInvestido: 0,
          placeholder: 'Ex: R$ 1000 para comprar estoque'
        }
      },
      {
        id: 'node-2',
        type: 'custos',
        position: { x: 100, y: 250 },
        data: {
          label: 'Compra de Estoque',
          items: [
            { nome: 'Produto 1', valor: 0, quantidade: 0 },
            { nome: 'Produto 2', valor: 0, quantidade: 0 }
          ],
          placeholder: 'Adicione os produtos que você comprou'
        }
      },
      {
        id: 'node-3',
        type: 'produto',
        position: { x: 100, y: 400 },
        data: {
          label: 'Produto para Venda',
          nomeProduto: '',
          custoUnitario: 0,
          precoVenda: 0,
          placeholder: 'Defina o preço de venda'
        }
      },
      {
        id: 'node-4',
        type: 'vendas',
        position: { x: 100, y: 550 },
        data: {
          label: 'Registro de Vendas',
          quantidade: 0,
          precoVenda: 0,
          placeholder: 'Quantos produtos você vendeu?'
        }
      },
      {
        id: 'node-5',
        type: 'resumo',
        position: { x: 400, y: 325 },
        data: {
          label: 'Resumo Financeiro'
        }
      }
    ],
    edges: [
      {
        id: 'edge-1-2',
        source: 'node-1',
        target: 'node-2',
        animated: true
      },
      {
        id: 'edge-2-3',
        source: 'node-2',
        target: 'node-3',
        animated: true
      },
      {
        id: 'edge-3-4',
        source: 'node-3',
        target: 'node-4',
        animated: true
      },
      {
        id: 'edge-4-5',
        source: 'node-4',
        target: 'node-5',
        animated: true
      },
      {
        id: 'edge-1-5',
        source: 'node-1',
        target: 'node-5',
        animated: true
      }
    ]
  },
{
    id: 'producao-caseira',
    name: 'Produção Caseira',
    description: 'Para quem produz em casa',
    icon: '🏠',
    examples: ['Bolos', 'Marmitas', 'Artesanato'],
    nodes: [
      {
        id: 'node-1',
        type: 'custos',
        position: { x: 100, y: 100 },
        data: {
          label: 'Matéria-Prima',
          items: [
            { nome: 'Farinha', valor: 0, unidade: 'kg' },
            { nome: 'Ovos', valor: 0, unidade: 'dúzia' },
            { nome: 'Açúcar', valor: 0, unidade: 'kg' },
            { nome: 'Manteiga', valor: 0, unidade: 'kg' }
          ],
          quantidadeProduzida: 0,
          placeholder: 'Liste os ingredientes e custos'
        }
      },
      {
        id: 'node-2',
        type: 'custos',
        position: { x: 100, y: 250 },
        data: {
          label: 'Custos Fixos Mensais',
          items: [
            { nome: 'Gás', valor: 0, tipo: 'mensal' },
            { nome: 'Luz', valor: 0, tipo: 'mensal' },
            { nome: 'Água', valor: 0, tipo: 'mensal' },
            { nome: 'Embalagens', valor: 0, tipo: 'unitário' }
          ],
          rateio: true,
          placeholder: 'Custos que você paga mensalmente'
        }
      },
      {
        id: 'node-3',
        type: 'produto',
        position: { x: 100, y: 400 },
        data: {
          label: 'Produto Pronto',
          nomeProduto: 'Bolo',
          custoUnitario: 0,
          precoVenda: 0,
          tempoProducao: 0,
          placeholder: 'Seu produto final para venda'
        }
      },
      {
        id: 'node-4',
        type: 'vendas',
        position: { x: 100, y: 550 },
        data: {
          label: 'Registro de Vendas',
          quantidade: 0,
          precoVenda: 0,
          placeholder: 'Quantos produtos você vendeu?'
        }
      },
      {
        id: 'node-5',
        type: 'resumo',
        position: { x: 400, y: 325 },
        data: {
          label: 'Resumo Financeiro'
        }
      }
    ],
    edges: [
      {
        id: 'edge-1-3',
        source: 'node-1',
        target: 'node-3',
        animated: true
      },
      {
        id: 'edge-2-3',
        source: 'node-2',
        target: 'node-3',
        animated: true
      },
      {
        id: 'edge-3-4',
        source: 'node-3',
        target: 'node-4',
        animated: true
      },
      {
        id: 'edge-4-5',
        source: 'node-4',
        target: 'node-5',
        animated: true
      }
    ]
  },
{
    id: 'servicos',
    name: 'Prestação de Serviços',
    description: 'Para freelancers e profissionais autônomos',
    icon: '💼',
    examples: ['Designer', 'Manicure', 'Professor'],
    nodes: [
      {
        id: 'node-1',
        type: 'custos',
        position: { x: 100, y: 100 },
        data: {
          label: 'Custos Operacionais',
          items: [
            { nome: 'Internet', valor: 0, tipo: 'mensal' },
            { nome: 'Ferramentas/Software', valor: 0, tipo: 'mensal' },
            { nome: 'Transporte', valor: 0, tipo: 'variável' },
            { nome: 'Material de escritório', valor: 0, tipo: 'mensal' }
          ],
          placeholder: 'Seus custos para prestar o serviço'
        }
      },
      {
        id: 'node-2',
        type: 'produto',
        position: { x: 100, y: 250 },
        data: {
          label: 'Serviço Oferecido',
          nomeServico: '',
          custoOperacional: 0,
          valorCobrado: 0,
          tempoMedio: 0,
          valorPorHora: 0,
          placeholder: 'Defina o valor do seu serviço'
        }
      },
      {
        id: 'node-3',
        type: 'vendas',
        position: { x: 100, y: 400 },
        data: {
          label: 'Clientes Atendidos',
          clientes: [
            { nome: '', servico: '', valorCobrado: 0, pago: false }
          ],
          placeholder: 'Registre seus clientes e projetos'
        }
      },
      {
        id: 'node-4',
        type: 'resumo',
        position: { x: 400, y: 250 },
        data: {
          label: 'Resumo Financeiro'
        }
      }
    ],
    edges: [
      {
        id: 'edge-1-2',
        source: 'node-1',
        target: 'node-2',
        animated: true
      },
      {
        id: 'edge-2-3',
        source: 'node-2',
        target: 'node-3',
        animated: true
      },
      {
        id: 'edge-3-4',
        source: 'node-3',
        target: 'node-4',
        animated: true
      }
    ]
  }
];