import { memo, useCallback } from 'react'
import { Handle, Position, NodeProps } from '@xyflow/react'
import { getNodeStyle } from '../../types/nodes'
import { useStore } from '../../stores/useStore'

const HANDLE_STYLE = {
  width: 10,
  height: 10,
  border: '2px solid #2d3748',
  background: '#111827',
}

export const DecisionNode = memo(({ data, id, selected }: NodeProps) => {
  const nodeData = data as any
  const style = getNodeStyle(nodeData.type)
  const setSelectedNode = useStore(s => s.setSelectedNode)
  const nodes = useStore(s => s.nodes)
  const selectedNode = useStore(s => s.selectedNode)

  const isSelected = selected || selectedNode?.id === id

  const handleClick = useCallback(() => {
    const node = nodes.find(n => n.id === id)
    if (node) setSelectedNode(node)
  }, [id, nodes, setSelectedNode])

  return (
    <div
      onClick={handleClick}
      style={{
        background: style.bgColor,
        border: `1.5px solid ${isSelected ? style.color : style.borderColor + '60'}`,
        borderRadius: 10,
        minWidth: 180,
        maxWidth: 240,
        boxShadow: isSelected ? `0 0 0 2px ${style.color}40, 0 4px 20px rgba(0,0,0,0.4)` : '0 2px 12px rgba(0,0,0,0.3)',
        cursor: 'pointer',
        transition: 'all 0.15s',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top accent bar */}
      <div style={{
        height: 3,
        background: `linear-gradient(90deg, ${style.color}, ${style.color}80)`,
        width: '100%',
      }} />

      {/* Content */}
      <div style={{ padding: '10px 14px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 16 }}>{style.icon}</span>
          <span style={{
            fontSize: 10,
            fontWeight: 600,
            color: style.color,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            fontFamily: 'JetBrains Mono, monospace',
          }}>
            {style.label}
          </span>
        </div>
        <div style={{
          fontSize: 13,
          fontWeight: 600,
          color: '#e2e8f0',
          fontFamily: 'DM Sans, sans-serif',
          lineHeight: 1.3,
        }}>
          {nodeData.label}
        </div>
        {nodeData.config?.expression && (
          <div style={{
            marginTop: 6,
            padding: '3px 7px',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: 4,
            fontSize: 11,
            fontFamily: 'JetBrains Mono, monospace',
            color: '#94a3b8',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: '100%',
          }}>
            {nodeData.config.expression}
          </div>
        )}
        {nodeData.config?.url && (
          <div style={{
            marginTop: 6,
            padding: '3px 7px',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: 4,
            fontSize: 11,
            fontFamily: 'JetBrains Mono, monospace',
            color: '#94a3b8',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {nodeData.config.method || 'GET'} {nodeData.config.url?.replace('https://', '').substring(0, 25)}...
          </div>
        )}
      </div>

      {/* Handles */}
      {nodeData.type !== 'input' && (
        <Handle
          type="target"
          position={Position.Left}
          style={{ ...HANDLE_STYLE, left: -6 }}
        />
      )}

      {nodeData.type === 'condition' ? (
        <>
          <Handle
            type="source"
            position={Position.Right}
            id="true"
            style={{ ...HANDLE_STYLE, top: '35%', right: -6, background: '#00ff88', borderColor: '#00ff88' }}
          />
          <Handle
            type="source"
            position={Position.Right}
            id="false"
            style={{ ...HANDLE_STYLE, top: '65%', right: -6, background: '#ff4466', borderColor: '#ff4466' }}
          />
          {/* Labels */}
          <div style={{
            position: 'absolute', right: -36, top: 'calc(35% - 8px)',
            fontSize: 10, color: '#00ff88', fontFamily: 'monospace', fontWeight: 700,
          }}>T</div>
          <div style={{
            position: 'absolute', right: -36, top: 'calc(65% - 8px)',
            fontSize: 10, color: '#ff4466', fontFamily: 'monospace', fontWeight: 700,
          }}>F</div>
        </>
      ) : nodeData.type !== 'output' ? (
        <Handle
          type="source"
          position={Position.Right}
          style={{ ...HANDLE_STYLE, right: -6 }}
        />
      ) : null}
    </div>
  )
})

DecisionNode.displayName = 'DecisionNode'
