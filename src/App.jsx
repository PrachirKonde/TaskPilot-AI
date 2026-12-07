
import { useEffect, useState } from "react";
import "./App.css";

const initialTasks = [
  { id: 101, title: "Complete project documentation", status: "Pending", priority: "High", due: "2026-12-04" },
  { id: 102, title: "Review website design", status: "Pending", priority: "Medium", due: "2026-12-06" },
  { id: 103, title: "Prepare hackathon presentation", status: "Completed", priority: "High", due: "2026-12-05" },
  { id: 104, title: "Test application workflows", status: "Pending", priority: "High", due: "2026-12-05" },
  { id: 105, title: "Update GitHub repository", status: "Completed", priority: "Low", due: "2026-12-07" },
];

const examples = [
  "Show all pending tasks",
  "Find overdue tasks",
  "Mark task 102 as completed",
  "Prepare a summary report",
  "Create task: Test mobile application",
];

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function detectIntent(command) {
  const text = command.trim();
  const lower = text.toLowerCase();

  const steps = {
    create: [
      "Identify task creation intent",
      "Validate user write permission",
      "Validate task details",
      "Create and save the task",
      "Verify the created task",
      "Record action history",
    ],
    update: [
      "Identify task update intent",
      "Validate task ID",
      "Check user write permission",
      "Update task status",
      "Verify updated task",
      "Record action history",
    ],
  };

  // Update task
  const updateMatch = lower.match(
    /(?:task\s*#?\s*)(\d+)/
  );

  if (
    /\b(mark|complete|finish|update)\b/.test(lower) &&
    updateMatch
  ) {
    return {
      type: "update",
      taskId: Number(updateMatch[1]),
      description: `Mark task ${updateMatch[1]} as completed`,
      steps: steps.update,
    };
  }

  // Create task
  if (
    /\b(create|add|new)\b/.test(lower) &&
    (/\btask\b/.test(lower) || /\b(create|add)\b/.test(lower))
  ) {
    let title = text
      .replace(/^(please\s+)?(create|add|new)\s+(a\s+)?(new\s+)?task\s*/i, "")
      .replace(/^(called|named|titled)\s+/i, "")
     .replace(/^[-:]\s*/, "")
      .trim();

    if (!title || /^(task|new task)$/i.test(title)) {
      return {
        type: "unknown",
        description: "Please provide a title for the new task.",
        suggestions: [
          "Create task: Prepare project report",
          "Add task: Test the application",
        ],
        steps: ["Identify creation intent", "Ask for a task title", "Validate and create the task"],
      };
    }

    return {
      type: "create",
      title: title.charAt(0).toUpperCase() + title.slice(1),
      description: `Create task: ${title}`,
      steps: steps.create,
    };
  }

  // Reports
  if (/\b(summary|report|overview|statistics|stats)\b/.test(lower)) {
    return {
      type: "report",
      description: "Generate task summary report",
      steps: [
        "Identify reporting intent",
        "Retrieve task records",
        "Calculate task statistics",
        "Generate report",
        "Record action history",
      ],
    };
  }

  // Overdue tasks
  if (/\boverdue\b/.test(lower)) {
    return {
      type: "filter",
      filter: "Overdue",
      description: "Find all overdue tasks",
      steps: [
        "Identify overdue search intent",
        "Validate read permission",
        "Compare task due dates",
        "Display overdue tasks",
      ],
    };
  }

  // Completed tasks
  if (/\b(completed|finished|done)\b/.test(lower)) {
    return {
      type: "filter",
      filter: "Completed",
      description: "Find all completed tasks",
      steps: [
        "Identify completed task search",
        "Retrieve task records",
        "Filter completed tasks",
        "Display results",
      ],
    };
  }

  // Pending tasks
  if (/\bpending\b/.test(lower)) {
    return {
      type: "filter",
      filter: "Pending",
      description: "Find all pending tasks",
      steps: [
        "Identify pending task search",
        "Retrieve task records",
        "Filter pending tasks",
        "Display results",
      ],
    };
  }

  // All tasks
  if (/\b(all tasks|show tasks|list tasks|find tasks|display tasks)\b/.test(lower)) {
    return {
      type: "filter",
      filter: "All",
      description: "Display all tasks",
      steps: [
        "Identify task search intent",
        "Retrieve all task records",
        "Display task list",
      ],
    };
  }

  return {
    type: "unknown",
    description: "Sorry, I couldn't understand that command.",
    suggestions: examples,
    steps: [
      "Analyze user instruction",
      "Check supported operations",
      "Suggest available commands",
      "Request a clearer instruction",
    ],
  };
}

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem("taskpilot_tasks");
      return saved ? JSON.parse(saved) : initialTasks;
    } catch {
      return initialTasks;
    }
  });

  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("taskpilot_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [command, setCommand] = useState("");
  const [plan, setPlan] = useState(null);
  const [results, setResults] = useState(null);
  const [role, setRole] = useState("Admin");
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("Overview");

  const today = getToday();

  useEffect(() => {
    localStorage.setItem("taskpilot_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("taskpilot_history", JSON.stringify(history));
  }, [history]);

  const pending = tasks.filter(t => t.status === "Pending").length;
  const completed = tasks.filter(t => t.status === "Completed").length;
  const overdue = tasks.filter(
    t => t.status !== "Completed" && t.due < today
  ).length;

  const completionRate = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  function addHistory(action, status) {
    setHistory(prev => [
      {
        id: Date.now() + Math.random(),
        action,
        status,
        time: new Date().toLocaleString(),
        role,
      },
      ...prev,
    ]);
  }

  function submitCommand(value = command) {
    if (!value.trim()) {
      setMessage("Please enter a command first.");
      return;
    }

    setCommand(value);
    setPlan(detectIntent(value));
    setResults(null);
    setMessage("");
    setActiveTab("Overview");
  }

  function executeWorkflow() {
    if (!plan) return;

    if (plan.type === "unknown") {
      setMessage("Please select one of the suggested commands or enter a clearer instruction.");
      addHistory(plan.description, "Needs clarification");
      return;
    }

    // Permission validation for every write operation
    const writeOperations = ["create", "update"];

    if (writeOperations.includes(plan.type) && role !== "Admin") {
      setMessage("Permission denied: Viewer role cannot create or update tasks. Switch to Admin to perform this action.");
      setResults(null);
      addHistory(plan.description, "Denied");
      return;
    }

    if (plan.type === "filter") {
      let filtered = tasks;

      if (plan.filter === "Overdue") {
        filtered = tasks.filter(
          t => t.status !== "Completed" && t.due < today
        );
      } else if (plan.filter !== "All") {
        filtered = tasks.filter(t => t.status === plan.filter);
      }

      setResults({ type: "tasks", data: filtered });
      setMessage(`${filtered.length} matching task(s) found.`);
      addHistory(plan.description, "Success");
      return;
    }

    if (plan.type === "update") {
      const found = tasks.find(t => t.id === plan.taskId);

      if (!found) {
        setMessage(`Task ${plan.taskId} does not exist. Please check the task ID.`);
        addHistory(plan.description, "Failed");
        return;
      }

      if (found.status === "Completed") {
        setMessage(`Task ${plan.taskId} is already completed.`);
        addHistory(plan.description, "Already completed");
        return;
      }

      const updated = tasks.map(t =>
        t.id === plan.taskId
          ? { ...t, status: "Completed" }
          : t
      );

      setTasks(updated);
      setResults({
        type: "success",
        text: `Task "${found.title}" successfully marked as completed.`,
      });
      setMessage("Task updated and verified successfully.");
      addHistory(plan.description, "Success");
      return;
    }

    if (plan.type === "create") {
      const newTask = {
        id: Math.max(100, ...tasks.map(t => t.id)) + 1,
        title: plan.title,
        status: "Pending",
        priority: "Medium",
        due: today,
      };

      setTasks(prev => [...prev, newTask]);
      setResults({
        type: "success",
        text: `New task "${newTask.title}" created successfully. ID: ${newTask.id}`,
      });
      setMessage("New task created and saved successfully.");
      addHistory(plan.description, "Success");
      return;
    }

    if (plan.type === "report") {
      setResults({
        type: "report",
        data: {
          total: tasks.length,
          pending,
          completed,
          overdue,
        },
      });

      setMessage("Task summary report generated successfully.");
      addHistory(plan.description, "Success");
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <b>TaskPilot</b>
            <small>INTELLIGENT WORKSPACE</small>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>

        {["Overview", "My Tasks", "Workflows", "Activity History"].map(item => (
          <button
            key={item}
            className={`nav-item ${activeTab === item ? "active" : ""}`}
            onClick={() => setActiveTab(item)}
          >
            <span>
              {({
                Overview: "◫",
                "My Tasks": "☷",
                Workflows: "⌘",
                "Activity History": "◷",
              })[item]}
            </span>
            {item}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="online-dot"></div>
          <div>
            <b>System operational</b>
            <small>All services running</small>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <b>{activeTab}</b>
          </div>

          <div className="top-actions">
            <span className="status-pill">● System online</span>

            <select
              value={role}
              onChange={e => {
                setRole(e.target.value);
                setMessage("");
                setResults(null);
              }}
              aria-label="User role"
            >
              <option value="Admin">Admin</option>
              <option value="Viewer">Viewer</option>
            </select>

            <div className="avatar">{role === "Admin" ? "A" : "V"}</div>
          </div>
        </header>

        <div className="content">
          <section className="welcome">
            <div>
              <span className="eyebrow">YOUR INTELLIGENT WORKSPACE</span>
              <h1>Good day, {role} <span>✦</span></h1>
              <p>Turn your intentions into actions. Let TaskPilot handle the workflow.</p>
            </div>
            <div className="date-card">✧ &nbsp; {todayLabel}</div>
          </section>

          <section className="stats-grid">
            {[
              ["Total tasks", tasks.length, "All workspace tasks", "▤"],
              ["Pending", pending, "Awaiting completion", "◷"],
              ["Completed", completed, "Successfully finished", "✓"],
              ["Overdue", overdue, "Need your attention", "⚑"],
            ].map(([label, number, description, icon]) => (
              <div className="stat-card" key={label}>
                <div className="stat-top">
                  <span>{label}</span>
                  <span className="stat-icon">{icon}</span>
                </div>
                <h2>{number}</h2>
                <small>{description}</small>
              </div>
            ))}
          </section>

          {activeTab === "Overview" && (
            <>
              <section className="panel progress-panel">
                <div className="panel-heading">
                  <h2>Workspace progress</h2>
                  <b>{completionRate}% completed</b>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
                <p>{completed} of {tasks.length} tasks completed</p>
              </section>

              <section className="command-card">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">✦ AI COMMAND CENTER</span>
                    <h2>What would you like to accomplish?</h2>
                  </div>
                  <span className="beta-tag">SMART EXECUTION</span>
                </div>

                <div className="command-input">
                  <span>✧</span>
                  <input
                    value={command}
                    onChange={e => setCommand(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && submitCommand()}
                    placeholder="e.g. Show all pending tasks..."
                  />
                  <button onClick={() => submitCommand()}>
                    Generate workflow ↗
                  </button>
                </div>

                <div className="examples">
                  <span>TRY:</span>
                  {examples.map(example => (
                    <button key={example} onClick={() => submitCommand(example)}>
                      {example}
                    </button>
                  ))}
                </div>
              </section>

              {plan && (
                <section className="workflow-card">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">WORKFLOW BUILDER</span>
                      <h2>Execution plan</h2>
                    </div>
                    <span className="beta-tag">
                      INTENT: {plan.type.toUpperCase()}
                    </span>
                  </div>

                  <p className="plan-description">{plan.description}</p>

                  <div className="workflow-steps">
                    {plan.steps.map((step, i) => (
                      <div className="workflow-step" key={i}>
                        <span className="step-number">{i + 1}</span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>

                  {plan.suggestions && (
                    <div className="suggestion-box">
                      <b>Try one of these commands:</b>
                      {plan.suggestions.map(item => (
                        <button key={item} onClick={() => submitCommand(item)}>
                          {item} ↗
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    className="execute-btn"
                    onClick={executeWorkflow}
                  >
                    ▶ &nbsp; Execute workflow
                  </button>

                  {message && <div className="message">{message}</div>}

                  {results && (
                    <div className="result-box">
                      <b>Execution result</b>

                      {results.type === "tasks" && (
                        results.data.length ? (
                          results.data.map(t => (
                            <div className="result-task" key={t.id}>
                              #{t.id} — {t.title}
                              <span>{t.status}</span>
                            </div>
                          ))
                        ) : (
                          <p>No matching tasks found.</p>
                        )
                      )}

                      {results.type === "success" && (
                        <p>✓ {results.text}</p>
                      )}

                      {results.type === "report" && (
                        <div className="report-grid">
                          {Object.entries(results.data).map(([key, value]) => (
                            <div key={key}>
                              <b>{value}</b>
                              <small>{key}</small>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              )}

              <section className="bottom-grid">
                <div className="panel">
                  <div className="panel-heading">
                    <h2>Recent tasks</h2>
                    <button onClick={() => setActiveTab("My Tasks")}>
                      View all →
                    </button>
                  </div>

                  {tasks.slice(0, 4).map(task => (
                    <div className="task-row" key={task.id}>
                      <div className={`task-check ${task.status === "Completed" ? "checked" : ""}`}>
                        {task.status === "Completed" ? "✓" : ""}
                      </div>
                      <div className="task-info">
                        <b>{task.title}</b>
                        <small>#{task.id} · Due {task.due} · {task.priority}</small>
                      </div>
                      <span className={`task-status ${task.status.toLowerCase()}`}>
                        {task.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="panel">
                  <div className="panel-heading">
                    <h2>Activity history</h2>
                    <button onClick={() => setActiveTab("Activity History")}>
                      View all →
                    </button>
                  </div>

                  {history.length === 0 ? (
                    <div className="empty-state">
                      ◷<p>Your executed actions will appear here.</p>
                    </div>
                  ) : (
                    history.slice(0, 4).map(item => (
                      <div className="history-row" key={item.id}>
                        <span className="history-icon">↗</span>
                        <div>
                          <b>{item.action}</b>
                          <small>{item.time}</small>
                        </div>
                        <span className={item.status === "Success" ? "success-text" : "error-text"}>
                          {item.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </>
          )}

          {activeTab === "My Tasks" && (
            <section className="panel full-panel">
              <h2>All tasks ({tasks.length})</h2>
              {tasks.map(t => (
                <div className="task-row" key={t.id}>
                  <div className={`task-check ${t.status === "Completed" ? "checked" : ""}`}>
                    {t.status === "Completed" ? "✓" : ""}
                  </div>
                  <div className="task-info">
                    <b>{t.title}</b>
                    <small>#{t.id} · Due {t.due} · {t.priority} priority</small>
                  </div>
                  <span className={`task-status ${t.status.toLowerCase()}`}>
                    {t.status}
                  </span>
                </div>
              ))}
            </section>
          )}

          {activeTab === "Workflows" && (
            <section className="panel full-panel">
              <h2>Workflow center</h2>
              <p>Generate a workflow from the AI Command Center on the Overview page.</p>
              {plan ? (
                <>
                  <h3>{plan.description}</h3>
                  {plan.steps.map((s, i) => (
                    <div className="workflow-step" key={i}>
                      <span className="step-number">{i + 1}</span>
                      {s}
                    </div>
                  ))}
                </>
              ) : (
                <p>No workflow generated yet.</p>
              )}
            </section>
          )}

          {activeTab === "Activity History" && (
            <section className="panel full-panel">
              <h2>Audit trail</h2>
              <p>Recorded application actions and execution outcomes.</p>

              {history.length ? (
                history.map(item => (
                  <div className="history-row" key={item.id}>
                    <span className="history-icon">↗</span>
                    <div>
                      <b>{item.action}</b>
                      <small>{item.time} · {item.role}</small>
                    </div>
                    <span className={item.status === "Success" ? "success-text" : "error-text"}>
                      {item.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  No actions recorded yet. Try a command.
                </div>
              )}
            </section>
          )}

          <footer>
            TaskPilot AI © 2026 · Intent-Based Web Navigation · Built for SpectoV Hackathon
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
