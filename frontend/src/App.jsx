import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status})`);
  return payload;
}

function Icon({ name }) {
  const paths = {
    plus: <><path d="M12 5v14M5 12h14" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTasks(await request("/api/tasks"));
    } catch (err) {
      setError(err.message + ". Check that the Flask API is running and VITE_API_URL is correct.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const counts = useMemo(() => ({
    all: tasks.length,
    active: tasks.filter(task => !task.completed).length,
    completed: tasks.filter(task => task.completed).length
  }), [tasks]);

  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === "all" || (filter === "active" ? !task.completed : task.completed);
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || task.title.toLowerCase().includes(q) || task.description.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  }), [tasks, filter, search]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setEditingId(null);
  }

  function startEdit(task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitTask(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError("");
    try {
      if (editingId !== null) {
        const updated = await request(`/api/tasks/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify({ title: title.trim(), description: description.trim() })
        });
        setTasks(current => current.map(task => task.id === editingId ? updated : task));
      } else {
        const created = await request("/api/tasks", {
          method: "POST",
          body: JSON.stringify({ title: title.trim(), description: description.trim() })
        });
        setTasks(current => [created, ...current]);
      }
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    setError("");
    try {
      const updated = await request(`/api/tasks/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({ completed: !task.completed })
      });
      setTasks(current => current.map(item => item.id === task.id ? updated : item));
    } catch (err) { setError(err.message); }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setError("");
    try {
      await request(`/api/tasks/${task.id}`, { method: "DELETE" });
      setTasks(current => current.filter(item => item.id !== task.id));
      if (editingId === task.id) resetForm();
    } catch (err) { setError(err.message); }
  }

  const progress = counts.all ? Math.round((counts.completed / counts.all) * 100) : 0;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Icon name="check" /></div><span>taskflow</span></div>
        <div className="side-label">WORKSPACE</div>
        <button className="side-link active"><span className="side-icon">▦</span> My tasks <span className="side-count">{counts.all}</span></button>
        <div className="sidebar-bottom">
          <div className="profile-avatar">S</div>
          <div><strong>My workspace</strong><small>Personal board</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>My tasks</strong></div>
          <button className="icon-button" onClick={loadTasks} title="Refresh tasks" aria-label="Refresh tasks"><Icon name="refresh" /></button>
        </header>

        <section className="page-heading">
          <div>
            <div className="eyebrow"><Icon name="calendar" /> YOUR WORKSPACE</div>
            <h1>My tasks</h1>
            <p>Keep your day clear and your priorities in focus.</p>
          </div>
          <div className="completion-card">
            <div className="completion-top"><span>Overall progress</span><strong>{progress}%</strong></div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
            <small>{counts.completed} of {counts.all} tasks completed</small>
          </div>
        </section>

        {error && <div className="error-banner"><span>{error}</span><button onClick={() => setError("")}>×</button></div>}

        <section className="task-form-card">
          <div className="form-heading">
            <div className="form-icon"><Icon name={editingId !== null ? "edit" : "plus"} /></div>
            <div><h2>{editingId !== null ? "Edit task" : "Add a task"}</h2><p>{editingId !== null ? "Update the details below." : "What needs to get done?"}</p></div>
          </div>
          <form onSubmit={submitTask}>
            <label htmlFor="task-title">Task name</label>
            <input id="task-title" value={title} onChange={e => setTitle(e.target.value)} maxLength={120} placeholder="e.g. Prepare project proposal" required />
            <label htmlFor="task-description">Description <span className="optional">OPTIONAL</span></label>
            <textarea id="task-description" value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Add a few details..." />
            <div className="form-actions">
              {editingId !== null && <button type="button" className="button-quiet" onClick={resetForm}>Cancel</button>}
              <button className="primary-button" type="submit" disabled={saving || !title.trim()}><Icon name={editingId !== null ? "check" : "plus"} /> {saving ? "Saving..." : editingId !== null ? "Save changes" : "Add task"}</button>
            </div>
          </form>
        </section>

        <section className="tasks-section">
          <div className="tasks-heading"><div><h2>Task list</h2><p>Manage everything on your plate.</p></div><div className="task-total">{counts.all} total</div></div>
          <div className="toolbar">
            <div className="filter-tabs">
              {["all", "active", "completed"].map(key => <button key={key} className={filter === key ? "filter-tab selected" : "filter-tab"} onClick={() => setFilter(key)}>{key === "all" ? "All" : key === "active" ? "To do" : "Completed"} <span>{counts[key]}</span></button>)}
            </div>
            <div className="search-box"><Icon name="search" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." aria-label="Search tasks" /></div>
          </div>

          {loading ? <div className="state-card"><div className="spinner" />Loading your tasks...</div> :
            visibleTasks.length === 0 ? <div className="state-card empty-state"><div className="empty-mark"><Icon name="check" /></div><h3>{search ? "No matching tasks" : filter === "completed" ? "Nothing completed yet" : filter === "active" ? "You're all caught up" : "Your task list is clear"}</h3><p>{search ? "Try a different search term." : "Add a task above and it will show up here."}</p></div> :
            <div className="task-list">{visibleTasks.map(task => (
              <article className={task.completed ? "task-row is-complete" : "task-row"} key={task.id}>
                <button className={task.completed ? "task-check checked" : "task-check"} onClick={() => toggleTask(task)} aria-label={task.completed ? "Mark as to do" : "Mark as completed"}>{task.completed && <Icon name="check" />}</button>
                <div className="task-copy"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}</div>
                <span className={task.completed ? "status-pill done" : "status-pill pending"}>{task.completed ? "Completed" : "To do"}</span>
                <div className="row-actions"><button onClick={() => startEdit(task)} title="Edit task" aria-label="Edit task"><Icon name="edit" /></button><button onClick={() => deleteTask(task)} title="Delete task" aria-label="Delete task"><Icon name="trash" /></button></div>
              </article>
            ))}</div>
          }
        </section>
        <footer>TaskFlow <span>•</span> Connected to your Flask REST API</footer>
      </main>
    </div>
  );
}
