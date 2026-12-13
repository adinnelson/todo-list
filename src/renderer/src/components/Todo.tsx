function Header(): React.JSX.Element {
  return (
    <>
      <form className="flex flex-nowrap gap-2 mbe-2">
	<button type="submit" className="text-sm border-3 rounded-md px-2 py-0.5 bg-green-300 transition-all hover:bg-green-400 hover:scale-105">
	  Add
	</button>
	<input
	  type="text"
	  id="new-todo-input"
	  className="border-3 rounded-md px-2 py0.5 field-sizing-content min-w-2xs max-w-full"
	  name="text"
	  autoComplete="off"
	/>
      </form>
    </>
  )
}

function Checkbox(): React.JSX.Element {
  return (
    <>
      <input type="checkbox" className="appearance-none bg-red-400 mx-1.5 size-4 border-2 rounded-sm transition-all hover:scale-115 checked:bg-green-400 checked:border-green-800 checked:rotate-45" />
    </>
  )
}

function Item(): React.JSX.Element {
  return (
    <>
      <li className="bg-blue-200 flex items-center has-checked:text-zinc-500 has-checked:line-through">
	<Checkbox /> Item
      </li>
    </>
  )
}

export default function Todo(): React.JSX.Element {
  return (
    <>
      <h1 className="text-xl text-purple-700 mbe-1" >Todo</h1>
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
