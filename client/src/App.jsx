import { useState, useEffect } from 'react'

const API_URL = 'http://localhost:3001/api'

export default function App() {
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState({ title: '', description: '' })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    fetchTasks()
  }, [])

  async function fetchTasks() {
    const res = await fetch(`${API_URL}/tasks`)
    const data = await res.json()
    setTasks(data)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return

    if (editingId) {
      await fetch(`${API_URL}/tasks/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      setEditingId(null)
    } else {
      await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
    }
    setForm({ title: '', description: '' })
    fetchTasks()
  }

  async function handleDelete(id) {
    await fetch(`${API_URL}/tasks/${id}`, { method: 'DELETE' })
    fetchTasks()
  }

  async function handleStatusChange(id, status) {
    await fetch(`${API_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
    fetchTasks()
  }

  function startEdit(task) {
    setEditingId(task.id)
    setForm({ title: task.title, description: task.description || '' })
  }

  const columns = [
    { id: 'todo', title: 'To Do' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'done', title: 'Done' }
  ]

  return (
    <div className="container">
      <h1>Task Manager</h1>
      
      <form className="task-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Task title"
          value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          placeholder="Description (optional)"
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
        />
        <button type="submit">{editingId ? 'Update Task' : 'Add Task'}</button>
        {editingId && (
          <button type="button" onClick={() => { setEditingId(null); setForm({ title: '', description: '' }) }}>
            Cancel
          </button>
        )}
      </form>

      <div className="columns">
        {columns.map(col => (
          <div key={col.id} className={`column ${col.id}`}>
            <h2>{col.title}</h2>
            {tasks.filter(t => t.status === col.id).map(task => (
              <div key={task.id} className={`task-card ${task.status}`}>
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
                <select
                  value={task.status}
                  onChange={e => handleStatusChange(task.id, e.target.value)}
                >
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <div className="task-actions">
                  <button className="edit" onClick={() => startEdit(task)}>Edit</button>
                  <button className="delete" onClick={() => handleDelete(task.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
