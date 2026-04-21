import { useState, useEffect } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../stores/useStore'
import { FlowNode } from '../../utils/api'
import { getNodeStyle } from '../../types/nodes'

export const PropertiesPanel = () => {
  const { selectedNode, setSelectedNode, nodes, setNodes } = useStore()
  const [localData, setLocalData] = useState<any>(null)

  useEffect(() => {
    if (selectedNode) {
      setLocalData(JSON.parse(JSON.stringify(selectedNode.data)))
    }
  }, [selectedNode?.id])

  if (!selectedNode || !localData) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: '#334155' }}>
        <div style={{ fontSize: 28, marginBottom: 8 }}>👆</div>
        <div style={{ fontSize: 13 }}>Selecciona un nodo para editar sus propiedades</div>
      </div>
    )
  }

  const style = getNodeStyle(localData.type)

  const save = () => {
    const updated = nodes.map((n: FlowNode) =>
      n.id === selectedNode.id ? { ...n, data: localData } : n
    )
    setNodes(updated as any)
    setSelectedNode({ ...selectedNode, data: localData })
  }

  const updateConfig = (key: string, value: any) => {
    setLocalData((prev: any) => ({
      ...prev,
      config: { ...prev.config, [key]: value },
    }))
  }

  const renderConfig = () => {
    const t = localData.type
    const cfg = localData.config || {}

    if (t === 'input') {
      return (
        <div>
          <label className="de-label">Variables de entrada (una por línea)</label>
          <textarea
            className="de-input"
            style={{ minHeight: 80, fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}
            value={(cfg.variables || []).join('\n')}
            onChange={e => updateConfig('variables', e.target.value.split('\n').filter(Boolean))}
            placeholder="variable1&#10;variable2&#10;score"
          />
          <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>
            Lista de variables que recibirá este árbol
          </div>
        </div>
      )
    }

    if (t === 'condition') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="de-label">Expresión (True/False)</label>
            <input
              className="de-input"
              style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}
              value={cfg.expression || ''}
              onChange={e => updateConfig('expression', e.target.value)}
              placeholder="score >= 700 and income > 50000"
            />
            <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>
              Usa: {'>'}, {'<'}, {'=='}, {'!='}, and, or, not, len, abs, etc.
            </div>
          </div>
          <div style={{
            background: '#0a0e1a',
            borderRadius: 6,
            padding: 10,
            fontSize: 11,
            color: '#475569',
            fontFamily: 'JetBrains Mono, monospace',
          }}>
            <div style={{ color: '#00ff88', marginBottom: 3 }}>✓ True → conector verde</div>
            <div style={{ color: '#ff4466' }}>✗ False → conector rojo</div>
          </div>
        </div>
      )
    }

    if (t === 'formula') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="de-label">Expresión matemática</label>
            <input
              className="de-input"
              style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}
              value={cfg.expression || ''}
              onChange={e => updateConfig('expression', e.target.value)}
              placeholder="round(score * 0.85 + income / 1000, 2)"
            />
          </div>
          <div>
            <label className="de-label">Variable de salida</label>
            <input
              className="de-input"
              value={cfg.output_variable || 'result'}
              onChange={e => updateConfig('output_variable', e.target.value)}
              placeholder="result"
            />
          </div>
          <div style={{
            background: '#0a0e1a', borderRadius: 6, padding: 10, fontSize: 11, color: '#475569',
          }}>
            <div style={{ color: '#a855f7', marginBottom: 4, fontWeight: 600 }}>Funciones disponibles:</div>
            <div>sqrt, pow, log, log10, exp, ceil, floor</div>
            <div>sin, cos, tan, abs, round, min, max</div>
            <div>mean, median, stdev, variance, mode</div>
          </div>
        </div>
      )
    }

    if (t === 'api_call') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ width: 90 }}>
              <label className="de-label">Método</label>
              <select
                className="de-input"
                value={cfg.method || 'GET'}
                onChange={e => updateConfig('method', e.target.value)}
              >
                {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label className="de-label">URL</label>
              <input
                className="de-input"
                value={cfg.url || ''}
                onChange={e => updateConfig('url', e.target.value)}
                placeholder="https://api.example.com/{{variable1}}"
                style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}
              />
            </div>
          </div>
          <div>
            <label className="de-label">Headers (JSON)</label>
            <textarea
              className="de-input"
              style={{ minHeight: 60, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}
              value={typeof cfg.headers === 'object' ? JSON.stringify(cfg.headers, null, 2) : cfg.headers || '{}'}
              onChange={e => {
                try { updateConfig('headers', JSON.parse(e.target.value)) } catch { }
              }}
            />
          </div>
          {['POST', 'PUT', 'PATCH'].includes(cfg.method || 'GET') && (
            <div>
              <label className="de-label">Body (JSON)</label>
              <textarea
                className="de-input"
                style={{ minHeight: 80, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}
                value={typeof cfg.body === 'object' ? JSON.stringify(cfg.body, null, 2) : cfg.body || '{}'}
                onChange={e => {
                  try { updateConfig('body', JSON.parse(e.target.value)) } catch { }
                }}
              />
            </div>
          )}
          <div>
            <label className="de-label">Autenticación</label>
            <select
              className="de-input"
              value={cfg.auth_type || 'none'}
              onChange={e => updateConfig('auth_type', e.target.value)}
            >
              <option value="none">Sin autenticación</option>
              <option value="bearer">Bearer Token</option>
              <option value="basic">Basic Auth</option>
              <option value="api_key">API Key</option>
            </select>
          </div>
          {cfg.auth_type === 'bearer' && (
            <div>
              <label className="de-label">Bearer Token</label>
              <input
                className="de-input"
                style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}
                value={cfg.auth_config?.token || ''}
                onChange={e => updateConfig('auth_config', { ...cfg.auth_config, token: e.target.value })}
                placeholder="{{token_variable}}"
              />
            </div>
          )}
          {cfg.auth_type === 'api_key' && (
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <label className="de-label">Header Name</label>
                <input
                  className="de-input"
                  value={cfg.auth_config?.key_name || 'X-API-Key'}
                  onChange={e => updateConfig('auth_config', { ...cfg.auth_config, key_name: e.target.value })}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label className="de-label">Value</label>
                <input
                  className="de-input"
                  value={cfg.auth_config?.key_value || ''}
                  onChange={e => updateConfig('auth_config', { ...cfg.auth_config, key_value: e.target.value })}
                  placeholder="{{api_key}}"
                />
              </div>
            </div>
          )}
          <div>
            <label className="de-label">Variable de salida</label>
            <input
              className="de-input"
              value={cfg.output_variable || 'api_response'}
              onChange={e => updateConfig('output_variable', e.target.value)}
            />
            <div style={{ fontSize: 11, color: '#475569', marginTop: 3 }}>
              Usa {'{{output_variable}}'} en nodos siguientes
            </div>
          </div>
          <div>
            <label className="de-label">Timeout (segundos)</label>
            <input
              className="de-input"
              type="number"
              value={cfg.timeout || 10}
              onChange={e => updateConfig('timeout', parseInt(e.target.value))}
            />
          </div>
        </div>
      )
    }

    if (t === 'transform') {
      const mappings = cfg.mappings || {}
      const entries = Object.entries(mappings)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="de-label" style={{ marginBottom: 0 }}>Mapeos de variables</label>
            <button
              className="de-btn de-btn-ghost"
              style={{ padding: '4px 8px', fontSize: 11 }}
              onClick={() => {
                const newKey = `var_${Date.now()}`
                updateConfig('mappings', { ...mappings, [newKey]: '' })
              }}
            >
              <Plus size={12} /> Añadir
            </button>
          </div>
          {entries.map(([key, val]) => (
            <div key={key} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <input
                className="de-input"
                style={{ width: 90, fontSize: 11, fontFamily: 'monospace' }}
                value={key}
                onChange={e => {
                  const newMap = { ...mappings }
                  delete newMap[key]
                  newMap[e.target.value] = val as string
                  updateConfig('mappings', newMap)
                }}
              />
              <span style={{ color: '#475569', fontSize: 12 }}>=</span>
              <input
                className="de-input"
                style={{ flex: 1, fontSize: 11, fontFamily: 'monospace' }}
                value={val as string}
                onChange={e => updateConfig('mappings', { ...mappings, [key]: e.target.value })}
                placeholder="expression"
              />
              <button
                onClick={() => {
                  const newMap = { ...mappings }
                  delete newMap[key]
                  updateConfig('mappings', newMap)
                }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ff4466' }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )
    }

    if (t === 'switch') {
      const cases = cfg.cases || {}
      const entries = Object.entries(cases)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="de-label">Expresión</label>
            <input
              className="de-input"
              style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}
              value={cfg.expression || ''}
              onChange={e => updateConfig('expression', e.target.value)}
              placeholder="status_code"
            />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label className="de-label" style={{ marginBottom: 0 }}>Casos</label>
              <button
                className="de-btn de-btn-ghost"
                style={{ padding: '4px 8px', fontSize: 11 }}
                onClick={() => updateConfig('cases', { ...cases, '': 'handle' })}
              >
                <Plus size={12} /> Caso
              </button>
            </div>
            {entries.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 6, marginBottom: 5 }}>
                <input
                  className="de-input"
                  style={{ width: 80, fontFamily: 'monospace', fontSize: 11 }}
                  value={k}
                  placeholder="valor"
                  onChange={e => {
                    const n = { ...cases }; delete n[k]; n[e.target.value] = v
                    updateConfig('cases', n)
                  }}
                />
                <span style={{ color: '#475569', fontSize: 12, lineHeight: '30px' }}>→</span>
                <input
                  className="de-input"
                  style={{ flex: 1, fontFamily: 'monospace', fontSize: 11 }}
                  value={v as string}
                  placeholder="handle"
                  onChange={e => updateConfig('cases', { ...cases, [k]: e.target.value })}
                />
                <button onClick={() => {
                  const n = { ...cases }; delete n[k]
                  updateConfig('cases', n)
                }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ff4466' }}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (t === 'output') {
      const tmpl = cfg.output_template || {}
      return (
        <div>
          <label className="de-label">Template JSON de salida</label>
          <textarea
            className="de-input"
            style={{ minHeight: 140, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}
            value={JSON.stringify(tmpl, null, 2)}
            onChange={e => {
              try { updateConfig('output_template', JSON.parse(e.target.value)) } catch { }
            }}
          />
          <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>
            Usa {'{{variable}}'} para interpolar valores del contexto
          </div>
        </div>
      )
    }

    return <div style={{ color: '#475569', fontSize: 13 }}>Sin configuración adicional</div>
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px',
        borderBottom: '1px solid #2d3748',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        <span style={{ fontSize: 20 }}>{style.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: style.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {style.label}
          </div>
          <div style={{ fontSize: 12, color: '#64748b' }}>{style.description}</div>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 4 }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Scroll body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {/* Label */}
        <div style={{ marginBottom: 16 }}>
          <label className="de-label">Nombre del nodo</label>
          <input
            className="de-input"
            value={localData.label}
            onChange={e => setLocalData((p: any) => ({ ...p, label: e.target.value }))}
          />
        </div>

        {/* Type-specific config */}
        {renderConfig()}
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid #2d3748' }}>
        <button className="de-btn de-btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={save}>
          ✓ Aplicar cambios
        </button>
      </div>
    </div>
  )
}
