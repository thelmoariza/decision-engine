import { DragEvent } from 'react'
import { NODE_PALETTE, NodePaletteItem } from '../../types/nodes'

interface Props {
  onDragStart: (event: DragEvent, item: NodePaletteItem) => void
}

export const NodePalette = ({ onDragStart }: Props) => {
  return (
    <div style={{
      width: 220,
      background: '#111827',
      borderRight: '1px solid #2d3748',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 16px 12px',
        borderBottom: '1px solid #2d3748',
      }}>
        <div style={{
          fontSize: 11,
          fontWeight: 700,
          color: '#64748b',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          marginBottom: 4,
        }}>Nodos disponibles</div>
        <div style={{ fontSize: 12, color: '#475569' }}>
          Arrastra al canvas para añadir
        </div>
      </div>

      {/* Node list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
        {NODE_PALETTE.map((item) => (
          <div
            key={item.type}
            draggable
            onDragStart={(e) => onDragStart(e, item)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 8,
              marginBottom: 6,
              background: item.bgColor,
              border: `1px solid ${item.borderColor}30`,
              cursor: 'grab',
              transition: 'all 0.15s',
              userSelect: 'none',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.border = `1px solid ${item.borderColor}80`
              ;(e.currentTarget as HTMLElement).style.transform = 'translateX(3px)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.border = `1px solid ${item.borderColor}30`
              ;(e.currentTarget as HTMLElement).style.transform = 'translateX(0)'
            }}
          >
            <span style={{ fontSize: 18, lineHeight: 1 }}>{item.icon}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13,
                fontWeight: 600,
                color: item.color,
                lineHeight: 1.2,
              }}>{item.label}</div>
              <div style={{
                fontSize: 11,
                color: '#475569',
                marginTop: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>{item.description}</div>
            </div>
            <svg width="10" height="16" viewBox="0 0 10 16" fill="none">
              {[0,1,2,3].map(i => (
                <g key={i}>
                  <circle cx="3" cy={3 + i * 4} r="1" fill="#475569" />
                  <circle cx="7" cy={3 + i * 4} r="1" fill="#475569" />
                </g>
              ))}
            </svg>
          </div>
        ))}
      </div>

      {/* Footer hint */}
      <div style={{
        padding: '10px 16px',
        borderTop: '1px solid #2d3748',
        fontSize: 11,
        color: '#334155',
        textAlign: 'center',
      }}>
        💡 Conecta nodos con flechas
      </div>
    </div>
  )
}
