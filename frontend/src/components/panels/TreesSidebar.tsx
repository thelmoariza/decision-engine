import { useEffect, useState } from 'react'
import { Plus, Trash2, Copy, ChevronRight, Loader2, Zap } from 'lucide-react'
import { useStore } from '../../stores/useStore'
import { Tree } from '../../utils/api'
import toast from 'react-hot-toast'

export const TreesSidebar = () => {
  const { trees, loadingTrees, fetchTrees, deleteTree, duplicateTree, activeTree, setActiveTree, createTree } = useStore()
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')

  useEffect(() => { fetchTrees() }, [])

  const handleCreate = async () => {
    if (!newName.trim()) return
    try {
      const tree = await createTree(newName.trim())
      setActiveTree(tree)
      setNewName('')
      setCreating(false)
      toast.success('Árbol creado')
    } catch {
      toast.error('Error al crear')
    }
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (!confirm('¿Eliminar este árbol?')) return
    try {
      await deleteTree(id)
      toast.success('Árbol eliminado')
    } catch {
      toast.error('Error al eliminar')
    }
  }

  const handleDuplicate = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    try {
      await duplicateTree(id)
      toast.success('Árbol duplicado')
    } catch {
      toast.error('Error al duplicar')
    }
  }

  return (
    <div style={{
      width: 260,
      background: '#0d1420',
      borderRight: '1px solid #1e2a3a',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{
        padding: '18px 16px 14px',
        borderBottom: '1px solid #1e2a3a',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32,
            background: 'linear-gradient(135deg, #00d4ff20, #a855f720)',
            border: '1px solid #00d4ff40',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={16} color="#00d4ff" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', fontFamily: 'Space Grotesk, sans-serif' }}>
              Decision Engine
            </div>
            <div style={{ fontSize: 11, color: '#334155' }}>Motor de decisiones</div>
          </div>
        </div>
      </div>

      {/* Section header */}
      <div style={{
        padding: '12px 16px 8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Árboles
        </span>
        <button
          className="de-btn de-btn-ghost"
          style={{ padding: '4px 8px', fontSize: 11 }}
          onClick={() => setCreating(true)}
        >
          <Plus size={12} /> Nuevo
        </button>
      </div>

      {/* New tree form */}
      {creating && (
        <div style={{ padding: '0 12px 10px', display: 'flex', gap: 6 }}>
          <input
            className="de-input"
            style={{ fontSize: 12 }}
            autoFocus
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setCreating(false) }}
            placeholder="Nombre del árbol..."
          />
          <button className="de-btn de-btn-primary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={handleCreate}>
            ✓
          </button>
        </div>
      )}

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 8px' }}>
        {loadingTrees && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 20 }}>
            <Loader2 size={16} color="#475569" className="animate-spin" />
          </div>
        )}
        {!loadingTrees && trees.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px 16px', color: '#334155', fontSize: 12 }}>
            No hay árboles aún.<br />Crea uno para comenzar.
          </div>
        )}
        {trees.map((tree: Tree) => (
          <div
            key={tree.id}
            onClick={() => setActiveTree(tree)}
            style={{
              padding: '9px 10px',
              borderRadius: 7,
              marginBottom: 2,
              cursor: 'pointer',
              background: activeTree?.id === tree.id ? 'rgba(0,212,255,0.08)' : 'transparent',
              border: `1px solid ${activeTree?.id === tree.id ? '#00d4ff30' : 'transparent'}`,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'all 0.12s',
              group: 'true',
            } as any}
            onMouseEnter={e => {
              if (activeTree?.id !== tree.id)
                (e.currentTarget as HTMLElement).style.background = '#1a2235'
            }}
            onMouseLeave={e => {
              if (activeTree?.id !== tree.id)
                (e.currentTarget as HTMLElement).style.background = 'transparent'
            }}
          >
            <ChevronRight size={12} color={activeTree?.id === tree.id ? '#00d4ff' : '#334155'} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13,
                fontWeight: 500,
                color: activeTree?.id === tree.id ? '#00d4ff' : '#94a3b8',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {tree.name}
              </div>
              <div style={{ fontSize: 10, color: '#334155', marginTop: 1 }}>
                {tree.nodes?.length || 0} nodos · {tree.edges?.length || 0} conexiones
              </div>
            </div>
            {/* Action icons */}
            <div style={{ display: 'flex', gap: 2, opacity: 0 }} className="tree-actions">
              <button
                onClick={(e) => handleDuplicate(e, tree.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 3 }}
                title="Duplicar"
              >
                <Copy size={12} />
              </button>
              <button
                onClick={(e) => handleDelete(e, tree.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ff4466', padding: 3 }}
                title="Eliminar"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{ padding: '10px 16px', borderTop: '1px solid #1e2a3a', fontSize: 10, color: '#1e3a4a' }}>
        API: <code style={{ color: '#334155' }}>/api/v1/execute/&#123;id&#125;</code>
      </div>
    </div>
  )
}
