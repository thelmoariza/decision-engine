import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || ''

export const api = axios.create({
  baseURL: `${BASE}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
})

export interface Tree {
  id: string
  name: string
  description?: string
  nodes: FlowNode[]
  edges: FlowEdge[]
  input_schema: Record<string, any>
  output_schema: Record<string, any>
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface FlowNode {
  id: string
  type: string
  position: { x: number; y: number }
  data: {
    label: string
    type: NodeType
    config: Record<string, any>
  }
}

export interface FlowEdge {
  id: string
  source: string
  target: string
  sourceHandle?: string
  targetHandle?: string
  label?: string
}

export type NodeType =
  | 'input'
  | 'condition'
  | 'formula'
  | 'api_call'
  | 'output'
  | 'transform'
  | 'switch'

export interface ExecuteResponse {
  tree_id: string
  decision: Record<string, any>
  execution_path: string[]
  duration_ms: number
  success: boolean
  error?: string
}

// API calls
export const treesApi = {
  list: () => api.get<Tree[]>('/trees/').then(r => r.data),
  get: (id: string) => api.get<Tree>(`/trees/${id}`).then(r => r.data),
  create: (data: Partial<Tree>) => api.post<Tree>('/trees/', data).then(r => r.data),
  update: (id: string, data: Partial<Tree>) => api.put<Tree>(`/trees/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/trees/${id}`),
  duplicate: (id: string) => api.post<Tree>(`/trees/${id}/duplicate`).then(r => r.data),
  execute: (id: string, variables: Record<string, any>) =>
    api.post<ExecuteResponse>(`/execute/${id}`, { variables }).then(r => r.data),
  logs: (id: string) => api.get(`/execute/${id}/logs`).then(r => r.data),
}
