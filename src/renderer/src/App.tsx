import Todo from './components/Todo'

function App(): React.JSX.Element {
  // const ipcHandle = (): void => window.electron.ipcRen0derer.send('ping')

  return (
    <>
      <div className="max-w-2xl m-auto p-[5%]">
	<Todo></Todo>
      </div>
    </>
  )
}

export default App
