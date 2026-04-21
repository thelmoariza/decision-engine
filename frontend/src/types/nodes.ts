export interface NodePaletteItem {
  type: string
  label: string
  icon: string
  color: string
  bgColor: string
  borderColor: string
  description: string
  defaultConfig: Record<string, any>
}

export const NODE_PALETTE: NodePaletteItem[] = [
  {
    type: 'input',
    label: 'Entrada',
    icon: '📥',
    color: '#00d4ff',
    bgColor: 'rgba(0,212,255,0.08)',
    borderColor: '#00d4ff',
    description: 'Variables de entrada del árbol',
    defaultConfig: { variables: [] },
  },
  {
    type: 'condition',
    label: 'Condición',
    icon: '🔀',
    color: '#ffaa00',
    bgColor: 'rgba(255,170,0,0.08)',
    borderColor: '#ffaa00',
    description: 'Evalúa una expresión True/False',
    defaultConfig: { expression: 'variable1 > 0' },
  },
  {
    type: 'formula',
    label: 'Fórmula',
    icon: '🧮',
    color: '#a855f7',
    bgColor: 'rgba(168,85,247,0.08)',
    borderColor: '#a855f7',
    description: 'Ejecuta una fórmula matemática',
    defaultConfig: { expression: 'round(variable1 * 1.16, 2)', output_variable: 'result' },
  },
  {
    type: 'api_call',
    label: 'API Externa',
    icon: '🌐',
    color: '#00ff88',
    bgColor: 'rgba(0,255,136,0.08)',
    borderColor: '#00ff88',
    description: 'Consulta una API REST externa',
    defaultConfig: {
      method: 'GET',
      url: 'https://api.example.com/data',
      headers: {},
      body: {},
      output_variable: 'api_response',
      auth_type: 'none',
      auth_config: {},
      timeout: 10,
    },
  },
  {
    type: 'transform',
    label: 'Transformar',
    icon: '⚙️',
    color: '#64748b',
    bgColor: 'rgba(100,116,139,0.08)',
    borderColor: '#64748b',
    description: 'Mapea y transforma variables',
    defaultConfig: { mappings: { output: 'variable1' } },
  },
  {
    type: 'switch',
    label: 'Switch',
    icon: '🔄',
    color: '#f97316',
    bgColor: 'rgba(249,115,22,0.08)',
    borderColor: '#f97316',
    description: 'Ramifica por múltiples casos',
    defaultConfig: { expression: 'variable1', cases: { '100': 'handle_a', default: 'handle_b' } },
  },
  {
    type: 'output',
    label: 'Salida',
    icon: '📤',
    color: '#ff4466',
    bgColor: 'rgba(255,68,102,0.08)',
    borderColor: '#ff4466',
    description: 'Define la respuesta JSON final',
    defaultConfig: {
      output_template: {
        decision: 'approved',
        reason: '{{result}}',
        score: '{{variable1}}',
      },
    },
  },
]

export const getNodeStyle = (type: string) => {
  return NODE_PALETTE.find(n => n.type === type) || NODE_PALETTE[0]
}
