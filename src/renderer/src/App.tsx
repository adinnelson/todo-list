import Versions from './components/Versions'
import Todo from './components/Todo'
import electronLogo from './assets/electron.svg'

function App(): React.JSX.Element {
  // const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')

  return (
    <>
      <img alt="logo" className="h-8 w-auto" src={electronLogo} />
      <Todo></Todo>
      <Versions></Versions>
    </>
  )
}

export default App
