"use client";

import { useEffect, useState } from "react";

type TimelineItem = {
  id: string;
  type: "task" | "fixed";
  title: string;
  start_time: string;
  end_time: string;
  location?: string;
  energy_cost?: number;
  score?: number;
  score_breakdown?: {
    importance?: number;
    urgency?: number;
    difficulty?: number;
    priority?: number;
    due_soon?: number;
    overdue_bonus?: number;
    fits_slot?: number;
    size_penalty?: number;
    split_bonus?: number;
    total?: number;
  };
  date_status?: "overdue" | "due_today" | "upcoming";
};

type TaskItem = {
  id: string;
  title: string;
  estimated_duration_min: number;
  energy_cost: number;
  deadline: string;
  priority: number;
  status: string;
  splittable?: boolean;
  min_block_min?: number;
  importance?: number;
  urgency?: number;
  difficulty?: number;
};

type FixedEventItem = {
  id: string;
  title: string;
  type: string;
  start_time: string;
  end_time: string;
  location: string;
};

type UnscheduledTask = {
  id: string;
  title: string;
  estimated_duration_min: number;
  remaining_duration_min?: number;
  priority: number;
  deadline: string;
  date_status?: "overdue" | "due_today" | "upcoming";
};

type ScheduleResponse = {
  timeline: TimelineItem[];
  unscheduled_tasks: UnscheduledTask[];
};

function formatTime(dt: string) {
  const date = new Date(dt);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "#f6f7fb",
  padding: "32px 20px",
  fontFamily: "Arial, sans-serif",
};

const containerStyle: React.CSSProperties = {
  maxWidth: "960px",
  margin: "0 auto",
};

const sectionStyle: React.CSSProperties = {
  marginBottom: "24px",
  padding: "20px",
  border: "1px solid #e5e7eb",
  borderRadius: "16px",
  background: "#ffffff",
  boxShadow: "0 6px 18px rgba(0, 0, 0, 0.04)",
};

const cardStyle: React.CSSProperties = {
  border: "1px solid #e5e7eb",
  borderRadius: "14px",
  padding: "16px",
  background: "#ffffff",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.03)",
};

const taskCardStyle: React.CSSProperties = {
  ...cardStyle,
  background: "#fcfcfd",
};

const fixedCardStyle: React.CSSProperties = {
  ...cardStyle,
  background: "#f5f7ff",
};

const timelineTaskCardStyle: React.CSSProperties = {
  ...cardStyle,
  background: "#f3fff6",
  border: "1px solid #cfe9d6",
};

const timelineFixedCardStyle: React.CSSProperties = {
  ...cardStyle,
  background: "#f3f6ff",
  border: "1px solid #d6def7",
};

const unscheduledCardStyle: React.CSSProperties = {
  ...cardStyle,
  background: "#fff7f7",
  border: "1px solid #f2caca",
};

const primaryButtonStyle: React.CSSProperties = {
  padding: "10px 14px",
  border: "none",
  borderRadius: "10px",
  background: "#2563eb",
  color: "white",
  fontWeight: 600,
  cursor: "pointer",
};

const secondaryButtonStyle: React.CSSProperties = {
  padding: "10px 14px",
  border: "1px solid #cbd5e1",
  borderRadius: "10px",
  background: "#f8fafc",
  color: "#111827",
  fontWeight: 600,
  cursor: "pointer",
};

const dangerButtonStyle: React.CSSProperties = {
  padding: "10px 14px",
  border: "1px solid #efb3b3",
  borderRadius: "10px",
  background: "#fff1f1",
  color: "#991b1b",
  fontWeight: 600,
  cursor: "pointer",
};

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #d1d5db",
  borderRadius: "10px",
  background: "#fff",
};

const fieldGroupStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
};

const fieldLabelStyle: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  color: "#6b7280",
};

export default function Home() {
  const [schedule, setSchedule] = useState<ScheduleResponse | null>(null);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [fixedEvents, setFixedEvents] = useState<FixedEventItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(60);
  const [energy, setEnergy] = useState(3);
  const [deadline, setDeadline] = useState("2026-03-15T21:00");
  const [priority, setPriority] = useState(3);
  const [splittable, setSplittable] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [importance, setImportance] = useState(3);
  const [urgency, setUrgency] = useState(3);
  const [difficulty, setDifficulty] = useState(3);
  const [status, setStatus] = useState("unscheduled");

  const [eventTitle, setEventTitle] = useState("");
  const [eventType, setEventType] = useState("class");
  const [eventStart, setEventStart] = useState("2026-03-15T14:00");
  const [eventEnd, setEventEnd] = useState("2026-03-15T15:00");
  const [eventLocation, setEventLocation] = useState("");
  const [editingFixedEventId, setEditingFixedEventId] = useState<string | null>(null);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const [selectedDate, setSelectedDate] = useState(todayStr);

  async function loadData() {
    setLoading(true);

    const [scheduleRes, tasksRes, fixedEventsRes] = await Promise.all([
      fetch(`http://127.0.0.1:8000/schedule?mode=score&date=${selectedDate}`),
      fetch("http://127.0.0.1:8000/tasks"),
      fetch("http://127.0.0.1:8000/fixed-events"),
    ]);
    const scheduleData = await scheduleRes.json();
    const tasksData = await tasksRes.json();
    const fixedEventsData = await fixedEventsRes.json();

    setSchedule(scheduleData);
    setTasks(tasksData);
    setFixedEvents(fixedEventsData);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const payload = {
      title,
      estimated_duration_min: duration,
      energy_cost: energy,
      deadline,
      priority,
      splittable,
      min_block_min: 30,
      importance,
      urgency,
      difficulty,
      status,
    };

    if (editingTaskId) {
      await fetch(`http://127.0.0.1:8000/tasks/${editingTaskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch("http://127.0.0.1:8000/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    }

    setTitle("");
    setDuration(60);
    setEnergy(3);
    setDeadline("2026-03-15T21:00");
    setPriority(3);
    setSplittable(false);
    setImportance(3);
    setUrgency(3);
    setDifficulty(3);
    setEditingTaskId(null);
    setStatus("unscheduled");

    await loadData();
  }

  async function handleFixedEventSubmit(e: React.FormEvent) {
    e.preventDefault();

    const payload = {
      title: eventTitle,
      type: eventType,
      start_time: eventStart,
      end_time: eventEnd,
      location: eventLocation,
    };

    if (editingFixedEventId) {
      await fetch(`http://127.0.0.1:8000/fixed-events/${editingFixedEventId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch("http://127.0.0.1:8000/fixed-events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    }

    setEventTitle("");
    setEventType("class");
    setEventStart("2026-03-15T14:00");
    setEventEnd("2026-03-15T15:00");
    setEventLocation("");
    setEditingFixedEventId(null);

    await loadData();
  }

  async function handleDeleteTask(taskId: string) {
    await fetch(`http://127.0.0.1:8000/tasks/${taskId}`, {
      method: "DELETE",
    });

    await loadData();
  }

  async function toggleTaskStatus(task: TaskItem) {
    console.log("toggleTaskStatus task =", task);

    const nextStatus = task.status === "completed" ? "unscheduled" : "completed";

    const payload = {
      title: task.title,
      estimated_duration_min: task.estimated_duration_min,
      energy_cost: task.energy_cost,
      deadline: task.deadline,
      priority: task.priority,
      splittable: task.splittable ?? false,
      min_block_min: task.min_block_min ?? 30,
      importance: task.importance ?? 3,
      urgency: task.urgency ?? 3,
      difficulty: task.difficulty ?? 3,
      status: nextStatus,
    };

    try {
      const res = await fetch(`http://127.0.0.1:8000/tasks/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      console.log("toggleTaskStatus response status =", res.status);
      console.log("toggleTaskStatus response body =", text);

      if (!res.ok) {
        throw new Error(`Failed to update task: ${res.status} ${text}`);
      }

      await loadData();
    } catch (error) {
      console.error("toggleTaskStatus failed:", error);
    }
  }

  async function handleDeleteFixedEvent(eventId: string) {
    await fetch(`http://127.0.0.1:8000/fixed-events/${eventId}`, {
      method: "DELETE",
    });

    await loadData();
  }

  function handleEditTask(task: TaskItem) {
    setEditingTaskId(task.id);
    setTitle(task.title);
    setDuration(task.estimated_duration_min);
    setEnergy(task.energy_cost);
    setDeadline(task.deadline.slice(0, 16));
    setPriority(task.priority);
    setSplittable(!!task.splittable);
    setImportance(task.importance ?? 3);
    setUrgency(task.urgency ?? 3);
    setDifficulty(task.difficulty ?? 3);
    setStatus(task.status);
  }

  function handleEditFixedEvent(event: FixedEventItem) {
    setEditingFixedEventId(event.id);
    setEventTitle(event.title);
    setEventType(event.type);
    setEventStart(event.start_time.slice(0, 16));
    setEventEnd(event.end_time.slice(0, 16));
    setEventLocation(event.location);
  }

  return (
    <main style={pageStyle}>
      <div style={containerStyle}>
      <div style={{ marginBottom: "28px" }}>
        <h1
          style={{
            margin: 0,
            fontSize: "32px",
            fontWeight: 700,
            color: "#111827",
          }}
        >
          Personal Scheduler
        </h1>
        <p style={{ marginTop: "8px", color: "#6b7280", fontSize: "15px" }}>
          Manage tasks, fixed events, and your generated timeline in one place.
        </p>
        <div style={{ marginTop: "16px", display: "flex", gap: "12px", alignItems: "center" }}>
          <label style={{ fontSize: "14px", fontWeight: 600, color: "#374151" }}>
            Schedule Date:
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      <section style={sectionStyle}>
        <h2>{editingTaskId ? "Edit Task" : "Add Task"}</h2>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "grid",
            gap: "16px",
            marginTop: "16px",
          }}
        >
          <div style={fieldGroupStyle}>
            <div style={fieldLabelStyle}>Task Title</div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "12px",
            }}
          >
            <div style={fieldGroupStyle}>
              <div style={fieldLabelStyle}>Duration (minutes)</div>
              <input
                type="number"
                min={1}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                required
                style={inputStyle}
              />
            </div>

            <div style={fieldGroupStyle}>
              <div style={fieldLabelStyle}>Energy Cost (1-5)</div>
              <input
                type="number"
                min={1}
                max={5}
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div style={fieldGroupStyle}>
            <div style={fieldLabelStyle}>Deadline</div>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "12px",
            }}
          >
            <div style={fieldGroupStyle}>
              <div style={fieldLabelStyle}>Priority (1-5)</div>
              <input
                type="number"
                min={1}
                max={5}
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
                required
                style={inputStyle}
              />
            </div>

            <div style={fieldGroupStyle}>
              <div style={fieldLabelStyle}>Importance (1-5)</div>
              <input
                type="number"
                min={1}
                max={5}
                value={importance}
                onChange={(e) => setImportance(Number(e.target.value))}
                required
                style={inputStyle}
              />
            </div>

            <div style={fieldGroupStyle}>
              <div style={fieldLabelStyle}>Urgency (1-5)</div>
              <input
                type="number"
                min={1}
                max={5}
                value={urgency}
                onChange={(e) => setUrgency(Number(e.target.value))}
                required
                style={inputStyle}
              />
            </div>

            <div style={fieldGroupStyle}>
              <div style={fieldLabelStyle}>Difficulty (1-5)</div>
              <input
                type="number"
                min={1}
                max={5}
                value={difficulty}
                onChange={(e) => setDifficulty(Number(e.target.value))}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 12px",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              background: "#fafafa",
            }}
          >
            <input
              id="splittable"
              type="checkbox"
              checked={splittable}
              onChange={(e) => setSplittable(e.target.checked)}
            />
            <label htmlFor="splittable" style={{ fontSize: "14px", color: "#374151" }}>
              Splittable task
            </label>
          </div>

          {editingTaskId && (
            <div style={fieldGroupStyle}>
              <div style={fieldLabelStyle}>Task Status</div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                style={inputStyle}
              >
                <option value="unscheduled">unscheduled</option>
                <option value="completed">completed</option>
              </select>
            </div>
          )}

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button type="submit" style={primaryButtonStyle}>
              {editingTaskId ? "Update Task" : "Add Task"}
            </button>

            {editingTaskId && (
              <button
                type="button"
                onClick={() => {
                  setEditingTaskId(null);
                  setTitle("");
                  setDuration(60);
                  setEnergy(3);
                  setDeadline("2026-03-15T21:00");
                  setPriority(3);
                  setSplittable(false);
                  setImportance(3);
                  setUrgency(3);
                  setDifficulty(3);
                  setStatus("unscheduled");
                }}
                style={secondaryButtonStyle}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section style={sectionStyle}>
        <h2>{editingFixedEventId ? "Edit Fixed Event" : "Add Fixed Event"}</h2>

        <form
          onSubmit={handleFixedEventSubmit}
          style={{ display: "grid", gap: "12px", marginTop: "16px" }}
        >
          <input
            placeholder="Event title"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            required
            style={inputStyle}
          />

          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            style={inputStyle}
          >
            <option value="class">class</option>
            <option value="event">event</option>
            <option value="appointment">appointment</option>
            <option value="other">other</option>
          </select>

          <input
            type="datetime-local"
            value={eventStart}
            onChange={(e) => setEventStart(e.target.value)}
            required
            style={inputStyle}
          />

          <input
            type="datetime-local"
            value={eventEnd}
            onChange={(e) => setEventEnd(e.target.value)}
            required
            style={inputStyle}
          />

          <input
            placeholder="Location"
            value={eventLocation}
            onChange={(e) => setEventLocation(e.target.value)}
            required
            style={inputStyle}
          />

          <button type="submit" style={primaryButtonStyle}>
            {editingFixedEventId ? "Update Fixed Event" : "Add Fixed Event"}
          </button>

          {editingFixedEventId && (
            <button
              type="button"
              onClick={() => {
                setEditingFixedEventId(null);
                setEventTitle("");
                setEventType("class");
                setEventStart("2026-03-15T14:00");
                setEventEnd("2026-03-15T15:00");
                setEventLocation("");
                setStatus("unscheduled");
              }}
              style={secondaryButtonStyle}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </section>

      <section style={{ marginBottom: "32px" }}>
        <h2>All Tasks</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
            {tasks.map((task) => (
              <div
                key={task.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "16px",
                  background: "#fafafa",
                }}
              >
                <div style={{ fontSize: "18px", fontWeight: 600 }}>{task.title}</div>

                <div style={{ marginTop: "8px", fontSize: "14px" }}>
                  Duration: {task.estimated_duration_min} min
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Energy: {task.energy_cost}
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Priority: {task.priority}
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Importance: {task.importance ?? 3}
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Urgency: {task.urgency ?? 3}
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Difficulty: {task.difficulty ?? 3}
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Deadline: {task.deadline}
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Status: {task.status}
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Splittable: {task.splittable ? "Yes" : "No"}
                </div>

                <button
                  onClick={() => handleEditTask(task)}
                  style={{ ...secondaryButtonStyle, marginTop: "12px", marginRight: "8px" }}
                >
                  Edit Task
                </button>

                <button
                  onClick={() => toggleTaskStatus(task)}
                  style={{
                    ...secondaryButtonStyle, marginTop: "12px", marginRight: "8px" }}
                >
                  {task.status === "completed" ? "Mark Uncompleted" : "Mark Completed"}
                </button>

                <button
                  onClick={() => handleDeleteTask(task.id)}
                  style={{ ...dangerButtonStyle, marginTop: "12px" }}
                >
                  Delete Task
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginBottom: "32px" }}>
        <h2>All Fixed Events</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
            {fixedEvents.map((event) => (
              <div
                key={event.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "16px",
                  background: "#f5f7ff",
                }}
              >
                <div style={{ fontSize: "18px", fontWeight: 600 }}>{event.title}</div>

                <div style={{ marginTop: "8px", fontSize: "14px" }}>
                  Type: {event.type}
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Time: {formatTime(event.start_time)} - {formatTime(event.end_time)}
                </div>

                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Location: {event.location}
                </div>

                <button
                  onClick={() => handleEditFixedEvent(event)}
                  style={{ ...secondaryButtonStyle, marginTop: "12px", marginRight: "8px" }}
                >
                  Edit Fixed Event
                </button>

                <button
                  onClick={() => handleDeleteFixedEvent(event.id)}
                  style={{ ...dangerButtonStyle, marginTop: "12px" }}
                >
                  Delete Fixed Event
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginBottom: "32px" }}>
        <h2>Timeline ({selectedDate})</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
            {schedule?.timeline.map((item) => (
              <div
                key={item.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "16px",
                  background: item.type === "fixed" ? "#f5f7ff" : "#f8fff5",
                }}
              >
                <div style={{ fontSize: "14px", color: "#666", marginBottom: "8px" }}>
                  {formatTime(item.start_time)} - {formatTime(item.end_time)}
                </div>

                <div style={{ fontSize: "18px", fontWeight: 600 }}>{item.title}</div>

                <div style={{ marginTop: "8px", fontSize: "14px" }}>
                  Type: {item.type}
                  {item.date_status && (
                    <div style={{ marginTop: "4px", fontSize: "14px" }}>
                      Date Status: {item.date_status}
                    </div>
                  )}
                </div>

                {item.location && (
                  <div style={{ marginTop: "4px", fontSize: "14px" }}>
                    Location: {item.location}
                  </div>
                )}

                {item.energy_cost !== undefined && (
                  <div style={{ marginTop: "4px", fontSize: "14px" }}>
                    Energy: {item.energy_cost}
                  </div>
                )}

                {item.score !== undefined && (
                  <div style={{ marginTop: "4px", fontSize: "14px" }}>
                    Score: {item.score}
                    {item.score_breakdown?.overdue_bonus !== undefined && (
                      <div style={{ marginTop: "4px", fontSize: "14px", color: "#4b5563" }}>
                        Overdue Bonus: {item.score_breakdown?.overdue_bonus}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>Unscheduled Tasks ({selectedDate})</h2>

        {loading ? (
          <p>Loading...</p>
        ) : schedule?.unscheduled_tasks.length === 0 ? (
          <p style={{ marginTop: "16px" }}>All tasks are scheduled.</p>
        ) : (
          <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
            {schedule?.unscheduled_tasks.map((task) => (
              <div
                key={task.id}
                style={{
                  border: "1px solid #f0bcbc",
                  borderRadius: "8px",
                  padding: "16px",
                  background: "#fff7f7",
                }}
              >
                <div style={{ fontWeight: 600 }}>{task.title}</div>
                <div style={{ marginTop: "8px", fontSize: "14px" }}>
                  Priority: {task.priority}
                </div>
                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Deadline: {task.deadline}
                </div>
                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Date Status: {task.date_status ?? "upcoming"}
                </div>
                <div style={{ marginTop: "4px", fontSize: "14px" }}>
                  Remaining Minutes:{" "}
                  {task.remaining_duration_min ?? task.estimated_duration_min}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  </main>
  );
}