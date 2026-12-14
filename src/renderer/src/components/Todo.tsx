import { ChangeEvent, useState } from "react";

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

function Header( { onAddTask }: HeaderProps ): React.JSX.Element {
  const addTaskStyles = "text-sm border-3 rounded-md px-2 py-0.5 bg-green-300 transition-all hover:bg-green-400 hover:scale-105";
  const taskInputStyles = "border-3 rounded-md px-2 py-0.5 field-sizing-content min-w-2xs max-w-full";

  const [input, setInput] = useState('');
  
  return (
    <>
      <form className="flex flex-nowrap gap-2 mbe-2" onSubmit={ (e) => {
          e.preventDefault();
          onAddTask(input);
          setInput('');
        }}>
        <button type="submit" className={ addTaskStyles }>
          Add
        </button>
        <input
          type="text"
          placeholder="Add item"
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

function TaskItem({ task, onChangeTask }: TaskItemProps): React.JSX.Element {
  const listItemStyles = "bg-blue-200 flex items-center has-checked:text-mist-500 has-checked:strike-low";
  const checkboxStyles = `appearance-none bg-red-400 mx-1.5 size-4 border-2 rounded-sm
    transition-all hover:scale-115 checked:bg-green-400 checked:border-green-800 checked:rotate-45`;

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const updatedTask: Task = { ...task, complete: e.target.checked };

    onChangeTask(updatedTask);
  }
  
  return (
    <>
      <li className={ listItemStyles }>
        <input type="checkbox" onChange={ (e) => onChange(e) } checked={ task.complete } className={ checkboxStyles } /> { task.body }
      </li>
    </>
  )
}

function TaskList({ tasks, onChangeTask }: TaskListProps): React.JSX.Element {
  return (
    <>
      {tasks.map((task: Task) => (
        <TaskItem key={ task.id } task={ task } onChangeTask={ onChangeTask } />
      ))}
    </>
  )
}

const testTask: Task = { id: "1", complete: false, body: "Test task" };
const testTasks: Task[] = [testTask, { id: "2", complete: true, body: "Complete test task" }];

export default function Todo(): React.JSX.Element {
  const titleStyles = "text-xl text-purple-700 mbe-1";
  const [tasks, setTasks] = useState<Task[]>(testTasks);

  function handleChangeTask(updatedTask: Task) {
    setTasks(tasks.map((task) => {
      if (task.id !== updatedTask.id) {
        return task;
      }
      else {
        return { ...updatedTask };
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
      <h1 className={ titleStyles }>Todo</h1>
      <Header onAddTask={ addTask } />
      <ul>
        <TaskList tasks={ tasks } onChangeTask={ handleChangeTask } />
      </ul>
    </>
  )
}
