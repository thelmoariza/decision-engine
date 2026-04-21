import { Toaster } from 'react-hot-toast'
import { TreesSidebar } from './components/panels/TreesSidebar'
import { FlowEditor } from './components/FlowEditor'
import { RightPanel } from './components/panels/RightPanel'
import { useStore } from './stores/useStore'

export default function App() {
  const activeTree = useStore(s => s.activeTree)

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#0a0e1a' }}>
      <TreesSidebar />
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <FlowEditor />
        {activeTree && <RightPanel />}
      </div>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1a2235',
            border: '1px solid #2d3748',
            color: '#e2e8f0',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: 13,
          },
          success: { iconTheme: { primary: '#00ff88', secondary: '#0a0e1a' } },
          error: { iconTheme: { primary: '#ff4466', secondary: '#0a0e1a' } },
        }}
      />
    </div>
  )
}
