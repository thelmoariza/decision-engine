import { create } from 'zustand'
import { Tree, treesApi, FlowNode, FlowEdge } from '../utils/api'

interface AppState {
  // Trees list
  trees: Tree[]
  loadingTrees: boolean
  fetchTrees: () => Promise<void>
  deleteTree: (id: string) => Promise<void>
  duplicateTree: (id: string) => Promise<void>

  // Editor
  activeTree: Tree | null
  nodes: FlowNode[]
  edges: FlowEdge[]
  isDirty: boolean
  setActiveTree: (tree: Tree | null) => void
  setNodes: (nodes: FlowNode[]) => void
  setEdges: (edges: FlowEdge[]) => void
  saveTree: () => Promise<void>
  createTree: (name: string, description?: string) => Promise<Tree>

  // Panels
  selectedNode: FlowNode | null
  setSelectedNode: (node: FlowNode | null) => void
  rightPanelTab: 'properties' | 'test' | 'logs'
  setRightPanelTab: (tab: 'properties' | 'test' | 'logs') => void
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void

  // Test execution
  testInput: string
  testOutput: any
  testLoading: boolean
  testPath: string[]
  setTestInput: (v: string) => void
  runTest: () => Promise<void>
}

export const useStore = create<AppState>((set, get) => ({
  trees: [],
  loadingTrees: false,
  fetchTrees: async () => {
    set({ loadingTrees: true })
    try {
      const trees = await treesApi.list()
      set({ trees })
    } finally {
      set({ loadingTrees: false })
    }
  },
  deleteTree: async (id) => {
    await treesApi.delete(id)
    set(s => ({ trees: s.trees.filter(t => t.id !== id) }))
    if (get().activeTree?.id === id) set({ activeTree: null, nodes: [], edges: [] })
  },
  duplicateTree: async (id) => {
    const copy = await treesApi.duplicate(id)
    set(s => ({ trees: [copy, ...s.trees] }))
  },

  activeTree: null,
  nodes: [],
  edges: [],
  isDirty: false,
  setActiveTree: (tree) => {
    set({
      activeTree: tree,
      nodes: (tree?.nodes as FlowNode[]) ?? [],
      edges: (tree?.edges as FlowEdge[]) ?? [],
      isDirty: false,
      selectedNode: null,
    })
  },
  setNodes: (nodes) => set({ nodes, isDirty: true }),
  setEdges: (edges) => set({ edges, isDirty: true }),
  saveTree: async () => {
    const { activeTree, nodes, edges } = get()
    if (!activeTree) return
    const updated = await treesApi.update(activeTree.id, { nodes: nodes as any, edges: edges as any })
    set({ activeTree: updated, isDirty: false })
    set(s => ({ trees: s.trees.map(t => t.id === updated.id ? updated : t) }))
  },
  createTree: async (name, description) => {
    const tree = await treesApi.create({ name, description, nodes: [], edges: [] })
    set(s => ({ trees: [tree, ...s.trees] }))
    return tree
  },

  selectedNode: null,
  setSelectedNode: (node) => set({ selectedNode: node }),
  rightPanelTab: 'properties',
  setRightPanelTab: (tab) => set({ rightPanelTab: tab }),
  sidebarOpen: true,
  setSidebarOpen: (v) => set({ sidebarOpen: v }),

  testInput: '{\n  "variable1": 100\n}',
  testOutput: null,
  testLoading: false,
  testPath: [],
  setTestInput: (v) => set({ testInput: v }),
  runTest: async () => {
    const { activeTree, testInput } = get()
    if (!activeTree) return
    set({ testLoading: true, testOutput: null, testPath: [] })
    try {
      const variables = JSON.parse(testInput)
      const result = await treesApi.execute(activeTree.id, variables)
      set({ testOutput: result, testPath: result.execution_path })
    } catch (e: any) {
      set({ testOutput: { error: e?.response?.data?.detail || e.message } })
    } finally {
      set({ testLoading: false })
    }
  },
}))
