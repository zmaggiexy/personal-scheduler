"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TimelineSection from "../components/TimelineSection";
import { ScheduleResponse, TaskItem, FixedEventItem } from "../types";
import { cardStyle, inputStyle } from "../styles";

export default function DashboardPage() {
  const router = useRouter();

  const [schedule, setSchedule] = useState<ScheduleResponse | null>(null);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [fixedEvents, setFixedEvents] = useState<FixedEventItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );

  async function loadData() {
    setLoading(true);
    try {
      const [scheduleRes, tasksRes, fixedEventsRes] = await Promise.all([
        fetch(`http://127.0.0.1:8000/schedule?mode=score&date=${encodeURIComponent(selectedDate)}`),
        fetch("http://127.0.0.1:8000/tasks"),
        fetch("http://127.0.0.1:8000/fixed-events"),
      ]);

      if (!scheduleRes.ok || !tasksRes.ok || !fixedEventsRes.ok) {
        throw new Error("Failed to load dashboard data");
      }

      const scheduleData = await scheduleRes.json();
      const tasksData = await tasksRes.json();
      const fixedEventsData = await fixedEventsRes.json();

      setSchedule(scheduleData);
      setTasks(tasksData);
      setFixedEvents(fixedEventsData);
    } catch (error) {
      console.error("loadData failed:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  async function handleRecomputeSchedule() {
    setLoading(true);
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/schedule?mode=score&date=${encodeURIComponent(selectedDate)}&start_from_now=true&buffer_min=10`
      );
      const data = await res.json();
      setSchedule(data);
    } finally {
      setLoading(false);
    }
  }

  function formatTime(dt: string) {
    const date = new Date(dt);
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }

  function handleEditTaskFromTimeline(taskId: string) {
    router.push(`/tasks?edit=${taskId}`);
  }

  async function handleCompleteTaskFromTimeline(taskId: string) {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    await toggleTaskStatus(task);

    const today = new Date().toISOString().slice(0, 10);
    const shouldRescheduleFromNow = selectedDate === today;

    if (shouldRescheduleFromNow) {
      await handleRecomputeSchedule();
    } 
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

    const res = await fetch(`http://127.0.0.1:8000/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Failed to update task: ${res.status} ${text}`);
    }
  }



  function handleEditFixedEventFromTimeline(eventId: string) {
    router.push(`/fixed-events?edit=${eventId}`);
  }

  return (
    <div>
      <div style={{ ...cardStyle, marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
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

      <TimelineSection
        selectedDate={selectedDate}
        loading={loading}
        timeline={schedule?.timeline ?? []}
        unscheduledTasks={schedule?.unscheduled_tasks ?? []}
        onRecompute={handleRecomputeSchedule}
        formatTime={formatTime}
        onEditTask={handleEditTaskFromTimeline}
        onCompleteTask={handleCompleteTaskFromTimeline}
        onEditFixedEvent={handleEditFixedEventFromTimeline}
      />
    </div>
  );
}