import { useEffect, useState } from 'react'
import { Workbench } from './components/workbench/Workbench'
import './App.css'

function App() {
  const [runtimeLabel, setRuntimeLabel] = useState('Web 预览模式')

  useEffect(() => {
    window.promptOptimizer?.getRuntimeInfo().then((runtimeInfo) => {
      setRuntimeLabel(
        `Electron ${runtimeInfo.electronVersion} / ${runtimeInfo.platform}`,
      )
    })
  }, [])

  return <Workbench runtimeLabel={runtimeLabel} />
}

export default App
