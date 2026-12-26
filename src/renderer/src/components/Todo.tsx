import { ChangeEvent, useState, useEffect } from "react";
import sync from "../../../storage/sync";

let syncWithDrive: boolean = false;

type Task = { id:string, complete: boolean, body: string };
type HeaderProps = {
  onAddTask: (body: string) => void;
};

type TaskItemProps = {
  task: Task;
  onChangeTask: (updatedTask: Task) => void;
};

type TaskListProps = {
  tasks: Task[];
  onChangeTask: (updatedTask: Task) => void;
};

const addTaskStyles = "text-sm rounded-md px-2.5 py-1 bg-green-300 transition-all hover:bg-green-400 hover:border-green-600 hover:scale-105 hover:drop-mid";
const taskInputStyles = "bg-mauve-300 rounded-sm px-2 py-1 field-sizing-content min-w-30 max-w-full sm:min-w-2xs";

function Header( { onAddTask }: HeaderProps ): React.JSX.Element {
  const [input, setInput] = useState('');
  
  return (
    <>
      <form className="flex flex-nowrap gap-2 mbe-3" onSubmit={ (e) => {
          e.preventDefault();
          onAddTask(input);
          setInput('');
        }}>
        <button type="submit" className={ addTaskStyles }>
          Add
        </button>
        <input
          type="text"
          placeholder="New item"
          value={ input }
          onChange={e => setInput(e.target.value)}
          id="new-todo-input"
          className={ taskInputStyles }
          name="text"
          autoComplete="off"
        />
      </form>
    </>
  )
}

const listItemStyles = "flex py-1 items-center has-checked:text-mist-500 has-checked:strike-low";
const checkboxStyles = `appearance-none shrink-0 mx-2
bg-red-400 size-5 border-2 border-mauve-700 rounded-sm
transition-all hover:scale-115 not-checked:hover:rotate-[-5deg] hover:drop-mid checked:bg-green-400 checked:border-emerald-800 checked:rotate-45`;

function TaskItem({ task, onChangeTask }: TaskItemProps): React.JSX.Element {
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const updatedTask: Task = { ...task, complete: e.target.checked };

    onChangeTask(updatedTask);
  }
  
  return (
    <>
      <li className={ listItemStyles }>
        <input type="checkbox" onChange={ handleChange } checked={ task.complete } className={ checkboxStyles } /> { task.body }
      </li>
    </>
  )
}

function TaskList({ tasks, onChangeTask }: TaskListProps): React.JSX.Element {
  return (
    <>
      <ul className="bg-indigo-200 drop-mid rounded-md border-2 border-indigo-300 px-1 py-2 min-h-64 space-y-1.5">
        {tasks.map((task: Task) => (
          <TaskItem key={ task.id } task={ task } onChangeTask={ onChangeTask } />
        ))}
      </ul>
    </>
  )
}

function handleSyncBtn(tasks: Task[], setTasks: React.Dispatch<React.SetStateAction<Task[]>>) {
  syncWithDrive = true;

  const jsonTasks = JSON.stringify(tasks);
  sync(jsonTasks, overwriteTasksState);

  function overwriteTasksState(jsonData: string) {
    setTasks(JSON.parse(jsonData));
  }
}

const titleStyles = "font-serif text-4xl text-purple-700 mb-4 mt-32";

export default function Todo(): React.JSX.Element {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    // Setup function
    if (syncWithDrive) {
      sync(JSON.stringify(tasks), (jsonData: string) => { setTasks(JSON.parse(jsonData)) } );
    }
    return () => {
      // Cleanup function
    };
  }, [tasks]);
  
  function handleChangeTask(updatedTask: Task) {
    setTasks(prev => prev.map((task) => {
      if (task.id !== updatedTask.id) {
        return task;
      }
      else {
        return updatedTask;
      }
    }))
  }

  function addTask(body: string) {
    if (body.trim().length === 0) return;
    
    const newTask: Task = { id: crypto.randomUUID(), complete: false, body: body }
    
    setTasks([...tasks, newTask])
  }
  
  return (
    <>
      <button type="submit" className="bg-stone-50 border-1 px-2.5 py-1.5 rounded-md text-gray-800" onClick={ () => handleSyncBtn(tasks, setTasks) }>Sync with Google Drive (unstable, experimental)</button>
      <h1 className={ titleStyles }>🎻 Todo</h1>
      <Header onAddTask={ addTask } />
      <TaskList tasks={ tasks } onChangeTask={ handleChangeTask } />
    </>
  )
}
