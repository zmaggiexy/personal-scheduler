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

  const [eventTitle, setEventTitle] = useState("");
  const [eventType, setEventType] = useState("class");
  const [eventStart, setEventStart] = useState("2026-03-15T14:00");
  const [eventEnd, setEventEnd] = useState("2026-03-15T15:00");
  const [eventLocation, setEventLocation] = useState("");
  const [editingFixedEventId, setEditingFixedEventId] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);

    const [scheduleRes, tasksRes, fixedEventsRes] = await Promise.all([
      fetch("http://127.0.0.1:8000/schedule"),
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
  }, []);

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
    setEditingTaskId(null);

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
      </div>

      <section style={sectionStyle}>
        <h2>{editingTaskId ? "Edit Task" : "Add Task"}</h2>

        <form
          onSubmit={handleSubmit}
          style={{ display: "grid", gap: "12px", marginTop: "16px" }}
        >
          <input
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={inputStyle}
          />

          <input
            type="number"
            placeholder="Duration"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            required
            style={inputStyle}
          />

          <input
            type="number"
            min={1}
            max={5}
            placeholder="Energy"
            value={energy}
            onChange={(e) => setEnergy(Number(e.target.value))}
            required
            style={inputStyle}
          />

          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            required
            style={inputStyle}
          />

          <input
            type="number"
            min={1}
            max={5}
            placeholder="Priority"
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value))}
            required
            style={inputStyle}
          />

          <label>
            <input
              type="checkbox"
              checked={splittable}
              onChange={(e) => setSplittable(e.target.checked)}
            />{" "}
            Splittable
          </label>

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
              }}
              style={secondaryButtonStyle}
            >
              Cancel Edit
            </button>
          )}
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
        <h2>Timeline</h2>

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
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>Unscheduled Tasks</h2>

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