import { useEffect, useState } from 'react'
import { Settings2, Play, History, RefreshCw } from 'lucide-react'
import { useStore } from '../../stores/useStore'
import { PropertiesPanel } from './PropertiesPanel'
import { TestPanel } from './TestPanel'
import { treesApi } from '../../utils/api'

export const RightPanel = () => {
  const { rightPanelTab, setRightPanelTab, activeTree } = useStore()
  const [logs, setLogs] = useState<any[]>([])
  const [loadingLogs, setLoadingLogs] = useState(false)

  const fetchLogs = async () => {
    if (!activeTree) return
    setLoadingLogs(true)
    try {
      const data = await treesApi.logs(activeTree.id)
      setLogs(data)
    } catch { }
    finally { setLoadingLogs(false) }
  }

  useEffect(() => {
    if (rightPanelTab === 'logs') fetchLogs()
  }, [rightPanelTab, activeTree?.id])

  const tabs = [
    { id: 'properties', icon: Settings2, label: 'Propiedades' },
    { id: 'test', icon: Play, label: 'Probar' },
    { id: 'logs', icon: History, label: 'Historial' },
  ] as const

  return (
    <div style={{
      width: 300,
      background: '#111827',
      borderLeft: '1px solid #2d3748',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid #2d3748',
        background: '#0d1420',
      }}>
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setRightPanelTab(id)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              padding: '10px 6px',
              background: 'none',
              border: 'none',
              borderBottom: rightPanelTab === id ? '2px solid #00d4ff' : '2px solid transparent',
              cursor: 'pointer',
              color: rightPanelTab === id ? '#00d4ff' : '#475569',
              transition: 'all 0.15s',
              fontSize: 10,
              fontWeight: rightPanelTab === id ? 600 : 400,
            }}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {rightPanelTab === 'properties' && <PropertiesPanel />}
        {rightPanelTab === 'test' && <TestPanel />}
        {rightPanelTab === 'logs' && (
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <div style={{
              padding: '14px 16px',
              borderBottom: '1px solid #2d3748',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Historial
                </div>
                <div style={{ fontSize: 12, color: '#334155', marginTop: 1 }}>Últimas 50 ejecuciones</div>
              </div>
              <button className="de-btn de-btn-ghost" style={{ padding: '4px 8px' }} onClick={fetchLogs}>
                <RefreshCw size={12} />
              </button>
            </div>
            <div style={{ padding: 12, flex: 1, overflowY: 'auto' }}>
              {loadingLogs && (
                <div style={{ textAlign: 'center', color: '#334155', padding: 20, fontSize: 12 }}>Cargando...</div>
              )}
              {!loadingLogs && logs.length === 0 && (
                <div style={{ textAlign: 'center', color: '#334155', padding: 20, fontSize: 12 }}>
                  Sin ejecuciones aún
                </div>
              )}
              {logs.map((log: any) => (
                <div key={log.id} style={{
                  background: '#0a0e1a',
                  border: `1px solid ${log.success ? '#2d374840' : '#ff446640'}`,
                  borderRadius: 7,
                  padding: 10,
                  marginBottom: 8,
                  fontSize: 11,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{
                      color: log.success ? '#00ff88' : '#ff4466',
                      fontWeight: 600,
                    }}>
                      {log.success ? '✓ OK' : '✗ Error'}
                    </span>
                    <span style={{ color: '#334155' }}>{log.duration_ms}ms</span>
                  </div>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', color: '#475569', fontSize: 10, marginBottom: 4 }}>
                    {new Date(log.created_at).toLocaleString('es-CO')}
                  </div>
                  {log.error && (
                    <div style={{ color: '#ff4466', marginTop: 4, fontSize: 10 }}>{log.error}</div>
                  )}
                  <details style={{ marginTop: 5 }}>
                    <summary style={{ color: '#334155', cursor: 'pointer', fontSize: 10 }}>Ver datos</summary>
                    <pre style={{
                      marginTop: 5,
                      padding: 6,
                      background: '#111827',
                      borderRadius: 4,
                      color: '#64748b',
                      fontSize: 10,
                      fontFamily: 'monospace',
                      overflow: 'auto',
                      maxHeight: 120,
                    }}>
                      {JSON.stringify({ in: log.input_data, out: log.output_data }, null, 2)}
                    </pre>
                  </details>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
