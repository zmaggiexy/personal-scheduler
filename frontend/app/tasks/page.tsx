"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import TaskSection from "../components/TaskSection";
import { TaskItem, LocationItem } from "../types";
import { cardStyle, inputStyle } from "../styles";

export default function TasksPage() {
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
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
  const [taskLocation, setTaskLocation] = useState("");
  const [status, setStatus] = useState("unscheduled");
  const [remainingDuration, setRemainingDuration] = useState(0);
  const [completedDuration, setCompletedDuration] = useState(0);
  const [lastProgressDate, setLastProgressDate] = useState<string | null>(null);
  const [progressInputs, setProgressInputs] = useState<Record<string, number>>({});
  const [taskFilter, setTaskFilter] = useState<"active" | "all" | "completed">("active");
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );

  async function loadData() {
    setLoading(true);
    try {
      const [tasksRes, locationsRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/tasks"),
        fetch("http://127.0.0.1:8000/locations"),
      ]);

      if (!tasksRes.ok || !locationsRes.ok) {
        throw new Error(
          `loadData failed: tasks=${tasksRes.status}, locations=${locationsRes.status}`
        );
      }

      const tasksData = await tasksRes.json();
      const locationsData = await locationsRes.json();

      setTasks(tasksData);
      setLocations(locationsData);
    } catch (error) {
      console.error("loadData failed:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!editId || tasks.length === 0) return;
    const task = tasks.find((t) => t.id === editId);
    if (task) {
      handleEditTask(task);
    }
  }, [editId, tasks]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const nextCompleted = editingTaskId ? completedDuration : 0;
    const nextRemaining = editingTaskId
      ? Math.max(0, duration - nextCompleted)
      : duration;

    const nextStatus =
      nextRemaining === 0
        ? "completed"
        : nextCompleted > 0
        ? "in_progress"
        : "unscheduled";

    const payload = {
      title,
      estimated_duration_min: duration,
      remaining_duration_min: nextRemaining,
      completed_duration_min: nextCompleted,
      last_progress_date: editingTaskId ? lastProgressDate : null,
      energy_cost: energy,
      deadline,
      priority,
      splittable,
      min_block_min: 30,
      importance,
      urgency,
      difficulty,
      location: taskLocation || null,
      status: nextStatus,
    };

    if (editingTaskId) {
      await fetch(`http://127.0.0.1:8000/tasks/${editingTaskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch("http://127.0.0.1:8000/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    resetTaskForm();
    await loadData();
  }

  async function handleDeleteTask(taskId: string) {
    await fetch(`http://127.0.0.1:8000/tasks/${taskId}`, {
      method: "DELETE",
    });

    await loadData();
  }

  async function toggleTaskStatus(task: TaskItem) {
    const nextStatus = task.status === "completed" ? "unscheduled" : "completed";

    const payload = {
      title: task.title,
      estimated_duration_min: task.estimated_duration_min,
      remaining_duration_min:
        nextStatus === "completed"
          ? 0
          : task.remaining_duration_min ?? task.estimated_duration_min,
      completed_duration_min:
        nextStatus === "completed"
          ? task.estimated_duration_min
          : task.completed_duration_min ?? 0,
      last_progress_date: task.last_progress_date ?? null,
      energy_cost: task.energy_cost,
      deadline: task.deadline,
      priority: task.priority,
      splittable: task.splittable ?? false,
      min_block_min: task.min_block_min ?? 30,
      importance: task.importance ?? 3,
      urgency: task.urgency ?? 3,
      difficulty: task.difficulty ?? 3,
      location: task.location ?? null,
      status: nextStatus,
    };

    try {
      const res = await fetch(`http://127.0.0.1:8000/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();

      if (!res.ok) {
        throw new Error(`Failed to update task: ${res.status} ${text}`);
      }

      await loadData();
    } catch (error) {
      console.error("toggleTaskStatus failed:", error);
    }
  }

  async function handleLogProgress(task: TaskItem) {
    const completedMinutes = progressInputs[task.id] ?? 0;
    if (completedMinutes <= 0) return;

    await fetch(`http://127.0.0.1:8000/tasks/${task.id}/progress`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        completed_minutes: completedMinutes,
        progress_date: selectedDate,
      }),
    });

    setProgressInputs((prev) => ({
      ...prev,
      [task.id]: 0,
    }));

    await loadData();
  }

  function resetTaskForm() {
    setTitle("");
    setDuration(60);
    setEnergy(3);
    setDeadline("2026-03-15T21:00");
    setPriority(3);
    setSplittable(false);
    setImportance(3);
    setUrgency(3);
    setDifficulty(3);
    setTaskLocation("");
    setEditingTaskId(null);
    setStatus("unscheduled");
    setRemainingDuration(0);
    setCompletedDuration(0);
    setLastProgressDate(null);
  }

  function handleEditTask(task: TaskItem) {
    setEditingTaskId(task.id);
    setTitle(task.title);
    setDuration(task.estimated_duration_min);
    setRemainingDuration(task.remaining_duration_min ?? task.estimated_duration_min);
    setCompletedDuration(task.completed_duration_min ?? 0);
    setLastProgressDate(task.last_progress_date ?? null);
    setEnergy(task.energy_cost);
    setDeadline(task.deadline.slice(0, 16));
    setPriority(task.priority);
    setSplittable(!!task.splittable);
    setImportance(task.importance ?? 3);
    setUrgency(task.urgency ?? 3);
    setDifficulty(task.difficulty ?? 3);
    setTaskLocation(task.location ?? "");
    setStatus(task.status);
  }

  return (
    <div>
      <div style={{ ...cardStyle, marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
          <label style={{ fontSize: "14px", fontWeight: 600, color: "#374151" }}>
            Progress Date:
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={inputStyle}
          />
          {loading && (
            <span style={{ fontSize: "14px", color: "#6b7280" }}>Loading...</span>
          )}
        </div>
      </div>

      <TaskSection
        tasks={tasks}
        locations={locations}
        taskFilter={taskFilter}
        setTaskFilter={setTaskFilter}
        editingTaskId={editingTaskId}
        title={title}
        duration={duration}
        energy={energy}
        deadline={deadline}
        priority={priority}
        splittable={splittable}
        importance={importance}
        urgency={urgency}
        difficulty={difficulty}
        taskLocation={taskLocation}
        setTitle={setTitle}
        setDuration={setDuration}
        setEnergy={setEnergy}
        setDeadline={setDeadline}
        setPriority={setPriority}
        setSplittable={setSplittable}
        setImportance={setImportance}
        setUrgency={setUrgency}
        setDifficulty={setDifficulty}
        setTaskLocation={setTaskLocation}
        progressInputs={progressInputs}
        setProgressInputs={setProgressInputs}
        onSubmit={handleSubmit}
        onCancelEdit={resetTaskForm}
        onEdit={handleEditTask}
        onDelete={handleDeleteTask}
        onToggleStatus={toggleTaskStatus}
        onLogProgress={handleLogProgress}
      />
    </div>
  );
}