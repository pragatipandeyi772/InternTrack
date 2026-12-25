import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const STATUSES = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
const emptyForm = {
  company: "", role: "", location: "", status: "Applied",
  appliedDate: new Date().toISOString().slice(0, 10), jobUrl: "", notes: ""
};

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function StatusPill({ status }) {
  return <span className={`status status-${status.toLowerCase()}`}>{status}</span>;
}

function ApplicationForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || emptyForm);
  const [error, setError] = useState("");
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.company.trim() || !form.role.trim() || !form.appliedDate) {
      setError("Company, role and application date are required.");
      return;
    }
    try {
      await onSave({ ...form, company: form.company.trim(), role: form.role.trim() });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="application-form" onSubmit={submit}>
      <div className="form-grid">
        <label>Company name *<input name="company" value={form.company} onChange={change} maxLength="100" required placeholder="e.g. Frigga Cloud" /></label>
        <label>Role *<input name="role" value={form.role} onChange={change} maxLength="100" required placeholder="e.g. Software Developer Intern" /></label>
        <label>Location<input name="location" value={form.location} onChange={change} maxLength="100" placeholder="e.g. Remote / Noida" /></label>
        <label>Status<select name="status" value={form.status} onChange={change}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>Application date *<input type="date" name="appliedDate" value={form.appliedDate?.slice(0, 10) || ""} onChange={change} required /></label>
        <label>Job link<input type="url" name="jobUrl" value={form.jobUrl} onChange={change} placeholder="https://..." /></label>
        <label className="full-width">Notes<textarea name="notes" value={form.notes} onChange={change} maxLength="2000" rows="3" placeholder="Add interview details, follow-up reminders, etc." /></label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button button-ghost" type="button" onClick={onCancel}>Cancel</button>
        <button className="button button-primary" disabled={saving} type="submit">{saving ? "Saving..." : "Save application"}</button>
      </div>
    </form>
  );
}

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: {} });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [listResult, statsResult] = await Promise.all([api.list(search, statusFilter), api.stats()]);
      setApplications(listResult.data);
      setStats(statsResult.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => { loadData(); }, [loadData]);

  async function saveApplication(data) {
    setSaving(true);
    try {
      if (editing) await api.update(editing._id, data);
      else await api.create(data);
      setShowForm(false);
      setEditing(null);
      setNotice(editing ? "Application updated successfully." : "Application added successfully.");
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function deleteApplication(application) {
    if (!window.confirm(`Delete the application at ${application.company}?`)) return;
    try {
      await api.remove(application._id);
      setNotice("Application deleted.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const cards = useMemo(() => [
    { label: "Total applications", value: stats.total, className: "card-blue" },
    { label: "Interviews", value: stats.byStatus?.Interview || 0, className: "card-violet" },
    { label: "Shortlisted", value: stats.byStatus?.Shortlisted || 0, className: "card-amber" },
    { label: "Selected", value: stats.byStatus?.Selected || 0, className: "card-green" }
  ], [stats]);

  function startEdit(application) {
    setEditing(application);
    setShowForm(true);
    setNotice("");
  }

  function startAdd() {
    setEditing(null);
    setShowForm(true);
    setNotice("");
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="InternTrack home"><span className="brand-mark">I</span><span>Intern<span className="brand-accent">Track</span></span></a>
        <span className="topbar-caption">YOUR CAREER, ORGANIZED</span>
      </header>

      <section className="welcome">
        <div>
          <p className="eyebrow">INTERNSHIP WORKSPACE</p>
          <h1>Keep your career moving.</h1>
          <p className="subheading">One simple place to manage every opportunity you apply for.</p>
        </div>
        <button className="button button-primary add-button" onClick={startAdd}>＋ Add application</button>
      </section>

      <section className="stats-grid" aria-label="Application summary">
        {cards.map((card) => <article className={`stat-card ${card.className}`} key={card.label}>
          <p>{card.label}</p><strong>{card.value}</strong>
        </article>)}
      </section>

      {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}
      {error && <div className="alert" role="alert">{error}<button onClick={() => setError("")} aria-label="Dismiss">×</button></div>}

      {showForm && <section className="panel form-panel">
        <div className="panel-heading"><div><p className="eyebrow">OPPORTUNITY DETAILS</p><h2>{editing ? "Edit application" : "Add an application"}</h2></div></div>
        <ApplicationForm key={editing?._id || "new"} initial={editing ? { ...editing, appliedDate: editing.appliedDate?.slice(0, 10) } : emptyForm}
          onSave={saveApplication} onCancel={() => { setShowForm(false); setEditing(null); }} saving={saving} />
      </section>}

      <section className="panel">
        <div className="list-heading">
          <div><p className="eyebrow">YOUR PIPELINE</p><h2>Applications <span className="count">{applications.length}</span></h2></div>
          <div className="filters">
            <input className="search-input" aria-label="Search applications" placeholder="Search company or role..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {loading ? <div className="empty-state">Loading your applications...</div> :
          applications.length === 0 ? <div className="empty-state"><div className="empty-icon">▤</div><h3>No applications found</h3><p>Add your first opportunity or adjust your search filters.</p><button className="button button-secondary" onClick={startAdd}>Add first application</button></div> :
          <div className="table-wrap"><table>
            <thead><tr><th>COMPANY & ROLE</th><th>APPLIED ON</th><th>STATUS</th><th>LOCATION</th><th>ACTIONS</th></tr></thead>
            <tbody>{applications.map((item) => <tr key={item._id}>
              <td><div className="company-cell"><span className="company-avatar">{item.company.charAt(0).toUpperCase()}</span><span><strong>{item.company}</strong><small>{item.role}</small>{item.jobUrl && <a className="job-link" href={item.jobUrl} target="_blank" rel="noreferrer">Job details ↗</a>}</span></div></td>
              <td>{formatDate(item.appliedDate)}</td><td><StatusPill status={item.status} /></td><td>{item.location || "—"}</td>
              <td><div className="row-actions"><button className="text-button" onClick={() => startEdit(item)}>Edit</button><button className="text-button danger-text" onClick={() => deleteApplication(item)}>Delete</button></div></td>
            </tr>)}</tbody>
          </table></div>
        }
      </section>
      <footer>InternTrack <span>•</span> Built to keep your next opportunity in view.</footer>
    </main>
  );
}
