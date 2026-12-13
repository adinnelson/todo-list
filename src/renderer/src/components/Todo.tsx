function Header(): React.JSX.Element {
  return (
    <>
      <form>
	<label htmlFor="new-todo-input">
	  Add item
	</label>
	<br />
	<input
	  type="text"
	  id="new-todo-input"
	  className="border-2 rounded-md m-1"
	  name="text"
	  autoComplete="off"
	/>
	<button type="submit" className="border-2 rounded-md m-1 py-0.5 px-1.5 bg-green-300 hover:bg-green-400 hover:scale-110">
	  Add
	</button>
      </form>
    </>
  )
}

function Item(): React.JSX.Element {
  return (
    <>
      <li className="bg-blue-200 flex items-center">
	<input type="checkbox" className="appearance-none bg-red-400 mx-1.5 size-4 border-2 rounded-sm" /> Item
      </li>
    </>
  )
}

export default function Todo(): React.JSX.Element {
  return (
    <>
      <h1 className="text-xl text-purple-700" >Todo</h1>
      <Header></Header>
      <ul>
	<Item />
	<Item />
	<Item />
	<Item />
	<Item />
	<Item />
	<Item />
      </ul>
    </>
  )
}
