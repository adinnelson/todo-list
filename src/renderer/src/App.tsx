import Versions from './components/Versions'
import Todo from './components/Todo'
import electronLogo from './assets/electron.svg'

function App(): React.JSX.Element {
  // const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')

  return (
    <>
      <div className="max-w-2xl m-auto">
	<Todo></Todo>
	<Versions></Versions>
      </div>
    </>
  )
}

export default App
