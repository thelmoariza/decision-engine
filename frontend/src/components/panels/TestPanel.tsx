import { Play, Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { useStore } from '../../stores/useStore'

export const TestPanel = () => {
  const { testInput, setTestInput, runTest, testLoading, testOutput, testPath } = useStore()

  const isError = testOutput?.error || testOutput?.success === false

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid #2d3748' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Probar árbol
        </div>
        <div style={{ fontSize: 12, color: '#334155', marginTop: 2 }}>
          Envía variables y visualiza la decisión
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Input */}
        <div>
          <label className="de-label">Variables de entrada (JSON)</label>
          <textarea
            className="de-input"
            style={{
              minHeight: 120,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              resize: 'vertical',
            }}
            value={testInput}
            onChange={e => setTestInput(e.target.value)}
            spellCheck={false}
          />
        </div>

        <button
          className="de-btn de-btn-primary"
          style={{ justifyContent: 'center', width: '100%' }}
          onClick={runTest}
          disabled={testLoading}
        >
          {testLoading
            ? <><Loader2 size={14} className="animate-spin" /> Ejecutando...</>
            : <><Play size={14} /> Ejecutar árbol</>
          }
        </button>

        {/* Output */}
        {testOutput && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Status */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              borderRadius: 6,
              background: isError ? 'rgba(255,68,102,0.1)' : 'rgba(0,255,136,0.1)',
              border: `1px solid ${isError ? '#ff446640' : '#00ff8840'}`,
            }}>
              {isError
                ? <XCircle size={14} color="#ff4466" />
                : <CheckCircle2 size={14} color="#00ff88" />
              }
              <span style={{ fontSize: 12, color: isError ? '#ff4466' : '#00ff88', fontWeight: 600 }}>
                {isError ? 'Error en ejecución' : `OK · ${testOutput.duration_ms?.toFixed(1)}ms`}
              </span>
            </div>

            {/* Decision output */}
            {!isError && testOutput.decision && (
              <div>
                <label className="de-label">Decisión resultante</label>
                <pre style={{
                  background: '#0a0e1a',
                  border: '1px solid #2d3748',
                  borderRadius: 6,
                  padding: 10,
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono, monospace',
                  color: '#00ff88',
                  overflow: 'auto',
                  maxHeight: 160,
                  whiteSpace: 'pre-wrap',
                }}>
                  {JSON.stringify(testOutput.decision, null, 2)}
                </pre>
              </div>
            )}

            {/* Error */}
            {isError && (
              <div>
                <label className="de-label">Error</label>
                <pre style={{
                  background: '#0a0e1a',
                  border: '1px solid #ff446640',
                  borderRadius: 6,
                  padding: 10,
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono, monospace',
                  color: '#ff4466',
                  overflow: 'auto',
                  maxHeight: 100,
                  whiteSpace: 'pre-wrap',
                }}>
                  {testOutput.error || JSON.stringify(testOutput, null, 2)}
                </pre>
              </div>
            )}

            {/* Execution path */}
            {testPath && testPath.length > 0 && (
              <div>
                <label className="de-label">Camino de ejecución</label>
                <div style={{
                  background: '#0a0e1a',
                  border: '1px solid #2d3748',
                  borderRadius: 6,
                  padding: 10,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 4,
                }}>
                  {testPath.map((nodeId: string, i: number) => (
                    <div key={nodeId} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{
                        background: '#1a2235',
                        border: '1px solid #2d3748',
                        borderRadius: 4,
                        padding: '2px 6px',
                        fontSize: 10,
                        fontFamily: 'JetBrains Mono, monospace',
                        color: '#00d4ff',
                      }}>
                        {nodeId.slice(-6)}
                      </span>
                      {i < testPath.length - 1 && (
                        <span style={{ color: '#334155', fontSize: 10 }}>→</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
