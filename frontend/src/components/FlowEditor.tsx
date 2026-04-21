import { useCallback, useRef, DragEvent } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  BackgroundVariant,
  MarkerType,
  Panel,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Save, Trash2, ZapOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../stores/useStore'
import { NodePalette } from '../panels/NodePalette'
import { DecisionNode } from '../nodes/DecisionNode'
import { NodePaletteItem } from '../../types/nodes'
import { FlowNode, FlowEdge } from '../../utils/api'

const nodeTypes = { decisionNode: DecisionNode }

let nodeIdCounter = 1

export const FlowEditor = () => {
  const {
    activeTree, nodes: storeNodes, edges: storeEdges,
    setNodes: setStoreNodes, setEdges: setStoreEdges,
    saveTree, isDirty, setSelectedNode,
  } = useStore()

  const [nodes, setNodes, onNodesChange] = useNodesState(storeNodes as any)
  const [edges, setEdges, onEdgesChange] = useEdgesState(storeEdges as any)
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [reactFlowInstance, setReactFlowInstance] = (useCallback as any)(
    () => [null, () => {}], []
  )
  const rfInstanceRef = useRef<any>(null)

  // Sync store → local when activeTree changes
  const prevTreeId = useRef<string | null>(null)
  if (activeTree?.id !== prevTreeId.current) {
    prevTreeId.current = activeTree?.id ?? null
    setNodes(storeNodes as any)
    setEdges(storeEdges as any)
  }

  const syncToStore = useCallback((newNodes: any, newEdges: any) => {
    setStoreNodes(newNodes)
    setStoreEdges(newEdges)
  }, [setStoreNodes, setStoreEdges])

  const onConnect = useCallback((params: Connection) => {
    const edge = {
      ...params,
      id: `e-${Date.now()}`,
      animated: true,
      style: { stroke: '#2d3748', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#2d3748', width: 16, height: 16 },
    }
    setEdges(eds => {
      const updated = addEdge(edge, eds)
      syncToStore(nodes, updated)
      return updated
    })
  }, [setEdges, syncToStore, nodes])

  const onNodesChangeHandler = useCallback((changes: any) => {
    onNodesChange(changes)
  }, [onNodesChange])

  const onEdgesChangeHandler = useCallback((changes: any) => {
    onEdgesChange(changes)
  }, [onEdgesChange])

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback((e: DragEvent) => {
    e.preventDefault()
    const itemStr = e.dataTransfer.getData('application/decisionnode')
    if (!itemStr) return
    const item: NodePaletteItem = JSON.parse(itemStr)
    const bounds = reactFlowWrapper.current?.getBoundingClientRect()
    if (!bounds || !rfInstanceRef.current) return
    const pos = rfInstanceRef.current.screenToFlowPosition({
      x: e.clientX - bounds.left,
      y: e.clientY - bounds.top,
    })
    const newNode: FlowNode = {
      id: `node-${Date.now()}-${nodeIdCounter++}`,
      type: 'decisionNode',
      position: pos,
      data: {
        label: item.label,
        type: item.type as any,
        config: { ...item.defaultConfig },
      },
    }
    const updatedNodes = [...nodes, newNode as any]
    setNodes(updatedNodes)
    syncToStore(updatedNodes, edges)
    setSelectedNode(newNode)
  }, [nodes, edges, setNodes, syncToStore, setSelectedNode])

  const onDragStart = useCallback((e: DragEvent, item: NodePaletteItem) => {
    e.dataTransfer.setData('application/decisionnode', JSON.stringify(item))
    e.dataTransfer.effectAllowed = 'move'
  }, [])

  const handleSave = useCallback(async () => {
    syncToStore(nodes, edges)
    try {
      await saveTree()
      toast.success('Árbol guardado')
    } catch {
      toast.error('Error al guardar')
    }
  }, [nodes, edges, syncToStore, saveTree])

  const handleDeleteSelected = useCallback(() => {
    const filtered = nodes.filter((n: any) => !n.selected)
    const edgesFiltered = edges.filter((e: any) => !e.selected)
    setNodes(filtered)
    setEdges(edgesFiltered)
    syncToStore(filtered, edgesFiltered)
    setSelectedNode(null)
  }, [nodes, edges, setNodes, setEdges, syncToStore, setSelectedNode])

  const onNodeClick = useCallback((_: any, node: any) => {
    setSelectedNode(node as FlowNode)
  }, [setSelectedNode])

  const onPaneClick = useCallback(() => {
    setSelectedNode(null)
  }, [setSelectedNode])

  if (!activeTree) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0e1a',
        flexDirection: 'column',
        gap: 16,
      }}>
        <div style={{ fontSize: 48 }}>⚡</div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#e2e8f0', fontFamily: 'Space Grotesk, sans-serif' }}>
            Decision Engine
          </div>
          <div style={{ fontSize: 14, color: '#334155', marginTop: 6 }}>
            Selecciona o crea un árbol de decisión para comenzar
          </div>
        </div>
        <div style={{
          background: '#111827',
          border: '1px solid #2d3748',
          borderRadius: 10,
          padding: '16px 24px',
          fontSize: 12,
          color: '#475569',
          maxWidth: 400,
          textAlign: 'center',
        }}>
          <div style={{ marginBottom: 8, color: '#64748b', fontWeight: 600 }}>Cómo funciona:</div>
          <div>1. Crea un árbol desde el panel izquierdo</div>
          <div>2. Arrastra nodos al canvas</div>
          <div>3. Conecta nodos con flechas</div>
          <div>4. Configura cada nodo y guarda</div>
          <div>5. Llama a la API REST para ejecutar</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
      <NodePalette onDragStart={onDragStart} />

      <div ref={reactFlowWrapper} style={{ flex: 1, position: 'relative' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={(changes) => {
            onNodesChangeHandler(changes)
            setTimeout(() => syncToStore(nodes, edges), 50)
          }}
          onEdgesChange={(changes) => {
            onEdgesChangeHandler(changes)
            setTimeout(() => syncToStore(nodes, edges), 50)
          }}
          onConnect={onConnect}
          onInit={(inst) => { rfInstanceRef.current = inst }}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          fitView
          deleteKeyCode="Delete"
          style={{ background: '#0a0e1a' }}
          defaultEdgeOptions={{
            animated: true,
            style: { stroke: '#2d3748', strokeWidth: 2 },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#2d3748' },
          }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="#1e2a3a"
          />
          <Controls
            style={{
              background: '#111827',
              border: '1px solid #2d3748',
              borderRadius: 8,
              overflow: 'hidden',
            }}
          />
          <MiniMap
            style={{ background: '#111827', border: '1px solid #2d3748' }}
            nodeColor={(n: any) => {
              const colors: Record<string, string> = {
                input: '#00d4ff', condition: '#ffaa00', formula: '#a855f7',
                api_call: '#00ff88', output: '#ff4466', transform: '#64748b', switch: '#f97316'
              }
              return colors[n.data?.type] || '#2d3748'
            }}
          />

          {/* Toolbar */}
          <Panel position="top-right" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {isDirty && (
              <div style={{
                fontSize: 11, color: '#ffaa00',
                background: 'rgba(255,170,0,0.1)',
                border: '1px solid rgba(255,170,0,0.3)',
                borderRadius: 5, padding: '4px 8px',
              }}>
                ● Sin guardar
              </div>
            )}
            <button
              className="de-btn de-btn-ghost"
              style={{ fontSize: 12 }}
              onClick={handleDeleteSelected}
            >
              <Trash2 size={12} /> Eliminar
            </button>
            <button
              className="de-btn de-btn-primary"
              style={{ fontSize: 12 }}
              onClick={handleSave}
            >
              <Save size={12} /> Guardar
            </button>
          </Panel>

          {/* Tree info */}
          <Panel position="top-left" style={{ pointerEvents: 'none' }}>
            <div style={{
              background: 'rgba(17,24,39,0.9)',
              border: '1px solid #2d3748',
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 12,
              color: '#64748b',
              backdropFilter: 'blur(8px)',
            }}>
              <span style={{ color: '#00d4ff', fontWeight: 600 }}>{activeTree.name}</span>
              <span style={{ marginLeft: 8 }}>
                {nodes.length} nodos · {edges.length} conexiones
              </span>
            </div>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  )
}
