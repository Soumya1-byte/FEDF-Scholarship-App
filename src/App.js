// src/App.js
import React, { useState, useEffect } from "react";
import "./App.css";

const SAMPLE = [
  {
    id: 1,
    title: "Undergraduate Merit Scholarship",
    description: "A scholarship for high-performing undergraduate students.",
    deadline: "2025-12-15",
    financialAidAmount: 2000,
  },
  {
    id: 2,
    title: "Graduate Research Fellowship",
    description:
      "Financial aid available for graduate students undertaking research projects.",
    deadline: "2026-01-10",
    financialAidAmount: 5000,
  },
];

function useLocalState(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  return [state, setState];
}

function App() {
  // persist scholarships & applications
  const [scholarships, setScholarships] = useLocalState(
    "scholarships",
    SAMPLE
  );
  const [applications, setApplications] = useLocalState("applications", []);
  const [role, setRole] = useLocalState("role", "student");
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");

  // filtered list for student search
  const filtered = scholarships.filter((s) =>
    s.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  const addScholarship = (sch) => {
    setScholarships([...scholarships, sch]);
  };

  const updateScholarship = (updated) => {
    setScholarships(
      scholarships.map((s) => (s.id === updated.id ? updated : s))
    );
    if (selected && selected.id === updated.id) setSelected(updated);
  };

  const deleteScholarship = (id) => {
    if (!window.confirm("Delete this scholarship?")) return;
    setScholarships(scholarships.filter((s) => s.id !== id));
    // remove scholarship references in applications
    setApplications(applications.map(app => app.scholarshipId === id ? {...app, scholarshipRemoved: true} : app));
    if (selected && selected.id === id) setSelected(null);
  };

  const applyToScholarship = (scholarship, applicant) => {
    const newApp = {
      id: Date.now(),
      scholarshipId: scholarship.id,
      scholarshipTitle: scholarship.title,
      name: applicant.name,
      email: applicant.email,
      date: new Date().toISOString(),
      status: "Submitted",
    };
    setApplications([newApp, ...applications]);
    alert("Application submitted!");
  };

  const updateApplicationStatus = (appId, status) => {
    setApplications(
      applications.map((app) => (app.id === appId ? { ...app, status } : app))
    );
  };

  return (
    <div className="app-container">
      <header className="topbar">
        <h1>Student Scholarships & Financial Aid</h1>

        <div className="role-control">
          <label>
            Role:
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setSelected(null);
              }}
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </div>
      </header>

      <main className="main-grid">
        <section className="left-col">
          {role === "student" && (
            <>
              <div className="search-row">
                <input
                  placeholder="Search scholarships..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button onClick={() => setQuery("")}>Clear</button>
              </div>

              <h2>Available Scholarships</h2>
              <ul className="list">
                {filtered.length === 0 && <li>No scholarships found.</li>}
                {filtered.map((sch) => (
                  <li
                    key={sch.id}
                    className="scholarship-item"
                    onClick={() => setSelected(sch)}
                  >
                    <div className="sch-title">{sch.title}</div>
                    <div className="sch-meta">
                      Deadline: {sch.deadline} • Award: ${sch.financialAidAmount}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {role === "admin" && (
            <>
              <AdminAddForm onAdd={addScholarship} />
              <h2>All Scholarships (Admin)</h2>
              <ul className="list">
                {scholarships.map((sch) => (
                  <li key={sch.id} className="scholarship-admin">
                    <div>
                      <strong>{sch.title}</strong>
                      <div className="sch-meta">
                        {sch.deadline} • ${sch.financialAidAmount}
                      </div>
                    </div>
                    <div className="admin-actions">
                      <button onClick={() => setSelected(sch)}>Edit</button>
                      <button onClick={() => deleteScholarship(sch.id)}>
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
                {scholarships.length === 0 && <li>No scholarships yet.</li>}
              </ul>
            </>
          )}
        </section>

        <section className="right-col">
          {!selected && role === "student" && (
            <div>
              <h2>Your Applications</h2>
              <ApplicationsList
                applications={applications}
                scholarships={scholarships}
              />
            </div>
          )}

          {!selected && role === "admin" && (
            <div>
              <h2>All Applications (Admin)</h2>
              <AdminApplications
                applications={applications}
                onUpdateStatus={updateApplicationStatus}
              />
            </div>
          )}

          {selected && (
            <ScholarshipDetail
              scholarship={selected}
              onBack={() => setSelected(null)}
              onApply={applyToScholarship}
              role={role}
              onUpdate={updateScholarship}
            />
          )}
        </section>
      </main>

      <footer className="footer">
        Built for: <strong>FEDF-PS31</strong> — Scholarship management demo
      </footer>
    </div>
  );
}

/* ---------- Admin Add Form ---------- */
function AdminAddForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const submit = () => {
    if (!title || !deadline || !amount) {
      alert("Please fill Title, Deadline and Amount");
      return;
    }
    const newSch = {
      id: Date.now(),
      title,
      description: description || "No description provided.",
      deadline,
      financialAidAmount: Number(amount),
    };
    onAdd(newSch);
    setTitle("");
    setDeadline("");
    setAmount("");
    setDescription("");
  };

  return (
    <div className="admin-add">
      <h2>Add Scholarship</h2>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
      />
      <input
        type="date"
        value={deadline}
        onChange={(e) => setDeadline(e.target.value)}
      />
      <input
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Amount (e.g. 2000)"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
      />
      <button onClick={submit}>Add Scholarship</button>
    </div>
  );
}

/* ---------- Scholarship Detail & Apply ---------- */
function ScholarshipDetail({ scholarship, onBack, onApply, role, onUpdate }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [editing, setEditing] = useState(false);
  const [editValues, setEditValues] = useState({ ...scholarship });

  useEffect(() => {
    setEditValues({ ...scholarship });
    setEditing(false);
    setName("");
    setEmail("");
  }, [scholarship]);

  const submitApplication = () => {
    if (!name || !email) {
      alert("Please fill name and email");
      return;
    }
    onApply(scholarship, { name, email });
    setName("");
    setEmail("");
  };

  const saveEdit = () => {
    if (!editValues.title || !editValues.deadline || !editValues.financialAidAmount) {
      alert("Title, deadline and amount required");
      return;
    }
    const updated = {
      ...editValues,
      financialAidAmount: Number(editValues.financialAidAmount),
    };
    onUpdate(updated);
    setEditing(false);
    alert("Scholarship updated");
  };

  return (
    <div className="detail-card">
      <button className="back-btn" onClick={onBack}>
        ← Back
      </button>

      {!editing && (
        <>
          <h2>{scholarship.title}</h2>
          <p className="muted">{scholarship.description}</p>
          <p>
            <strong>Deadline:</strong> {scholarship.deadline}
          </p>
          <p>
            <strong>Award:</strong> ${scholarship.financialAidAmount}
          </p>

          {role === "student" && (
            <>
              <h3>Apply for this Scholarship</h3>
              <input
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button onClick={submitApplication}>Submit Application</button>
            </>
          )}

          {role === "admin" && (
            <div className="admin-edit-row">
              <button onClick={() => setEditing(true)}>Edit Scholarship</button>
            </div>
          )}
        </>
      )}

      {editing && (
        <div className="edit-form">
          <h3>Edit Scholarship</h3>
          <input
            value={editValues.title}
            onChange={(e) =>
              setEditValues((p) => ({ ...p, title: e.target.value }))
            }
            placeholder="Title"
          />
          <input
            type="date"
            value={editValues.deadline}
            onChange={(e) =>
              setEditValues((p) => ({ ...p, deadline: e.target.value }))
            }
          />
          <input
            value={editValues.financialAidAmount}
            onChange={(e) =>
              setEditValues((p) => ({ ...p, financialAidAmount: e.target.value }))
            }
            placeholder="Amount"
          />
          <textarea
            value={editValues.description}
            onChange={(e) =>
              setEditValues((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="Description"
          />
          <div className="edit-actions">
            <button onClick={saveEdit}>Save</button>
            <button onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Applications list (student) ---------- */
function ApplicationsList({ applications, scholarships }) {
  if (!applications || applications.length === 0) {
    return <p>No applications submitted yet.</p>;
  }
  return (
    <ul className="applications">
      {applications.map((app) => {
        const sch = scholarships.find((s) => s.id === app.scholarshipId);
        return (
          <li key={app.id} className="application-item">
            <div>
              <strong>{app.name}</strong> — applied for{" "}
              <strong>{app.scholarshipTitle || sch?.title || "Deleted"}</strong>
              <div className="muted">
                on {new Date(app.date).toLocaleDateString()} • Status:{" "}
                <strong>{app.status}</strong>
              </div>
              {app.scholarshipRemoved && (
                <div className="note">Note: Scholarship was removed by admin</div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Admin view for applications ---------- */
function AdminApplications({ applications, onUpdateStatus }) {
  if (!applications || applications.length === 0) {
    return <p>No applications yet.</p>;
  }
  return (
    <div className="admin-apps">
      {applications.map((app) => (
        <div key={app.id} className="admin-app-row">
          <div>
            <strong>{app.name}</strong> • {app.scholarshipTitle}
            <div className="muted">
              {new Date(app.date).toLocaleString()}
            </div>
          </div>
          <div className="status-controls">
            <select
              value={app.status}
              onChange={(e) => onUpdateStatus(app.id, e.target.value)}
            >
              <option>Submitted</option>
              <option>Under Review</option>
              <option>Approved</option>
              <option>Rejected</option>
            </select>
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
