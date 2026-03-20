"use client";

import { useEffect, useState } from "react";

import RoutineTaskSection from "../components/RoutineTaskSection";
import { RoutineTaskItem, LocationItem } from "../types";

export default function RoutinesPage() {
  const [routineTasks, setRoutineTasks] = useState<RoutineTaskItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);

  const [routineTitle, setRoutineTitle] = useState("");
  const [routineDuration, setRoutineDuration] = useState(30);
  const [routineEnergy, setRoutineEnergy] = useState(2);
  const [routinePriority, setRoutinePriority] = useState(3);
  const [routineLocation, setRoutineLocation] = useState("");
  const [routineFrequency, setRoutineFrequency] = useState("daily");
  const [routineWeekday, setRoutineWeekday] = useState(0);
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [routineIsActive, setRoutineIsActive] = useState(true);

  async function loadData() {
    try {
      const [routineTasksRes, locationsRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/routine-tasks"),
        fetch("http://127.0.0.1:8000/locations"),
      ]);

      if (!routineTasksRes.ok || !locationsRes.ok) {
        throw new Error(
          `loadData failed: routineTasks=${routineTasksRes.status}, locations=${locationsRes.status}`
        );
      }

      const routineTasksData = await routineTasksRes.json();
      const locationsData = await locationsRes.json();

      setRoutineTasks(routineTasksData);
      setLocations(locationsData);
    } catch (error) {
      console.error("loadData failed:", error);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmitRoutineTask() {
    const payload = {
      title: routineTitle,
      estimated_duration_min: routineDuration,
      energy_cost: routineEnergy,
      priority: routinePriority,
      splittable: false,
      min_block_min: 30,
      importance: 3,
      urgency: 3,
      difficulty: 3,
      location: routineLocation || null,
      frequency: routineFrequency,
      weekday: routineFrequency === "weekly" ? routineWeekday : null,
      is_active: routineIsActive,
    };

    const isEditing = editingRoutineId !== null;
    const url = isEditing
      ? `http://127.0.0.1:8000/routine-tasks/${editingRoutineId}`
      : "http://127.0.0.1:8000/routine-tasks";

    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(
          isEditing ? "Failed to update routine task" : "Failed to add routine task"
        );
      }

      resetRoutineForm();
      await loadData();
    } catch (error) {
      console.error(error);
      alert(isEditing ? "Failed to update routine task" : "Failed to add routine task");
    }
  }

  async function handleDeleteRoutineTask(routineId: string) {
    try {
      const res = await fetch(`http://127.0.0.1:8000/routine-tasks/${routineId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete routine task");
      }

      await loadData();
    } catch (error) {
      console.error(error);
      alert("Failed to delete routine task");
    }
  }

  async function handleToggleRoutineTask(task: RoutineTaskItem) {
    try {
      const res = await fetch(`http://127.0.0.1:8000/routine-tasks/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: task.title,
          estimated_duration_min: task.estimated_duration_min,
          energy_cost: task.energy_cost,
          priority: task.priority,
          splittable: task.splittable,
          min_block_min: task.min_block_min,
          importance: task.importance,
          urgency: task.urgency,
          difficulty: task.difficulty,
          location: task.location ?? null,
          frequency: task.frequency,
          weekday: task.weekday,
          is_active: !task.is_active,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to update routine task");
      }

      await loadData();
    } catch (error) {
      console.error(error);
      alert("Failed to update routine task");
    }
  }

  function resetRoutineForm() {
    setEditingRoutineId(null);
    setRoutineTitle("");
    setRoutineDuration(30);
    setRoutineEnergy(2);
    setRoutinePriority(3);
    setRoutineLocation("");
    setRoutineFrequency("daily");
    setRoutineWeekday(0);
    setRoutineIsActive(true);
  }

  function startEditRoutineTask(task: RoutineTaskItem) {
    setEditingRoutineId(task.id);
    setRoutineTitle(task.title);
    setRoutineDuration(task.estimated_duration_min);
    setRoutineEnergy(task.energy_cost);
    setRoutinePriority(task.priority);
    setRoutineLocation(task.location ?? "");
    setRoutineFrequency(task.frequency);
    setRoutineWeekday(task.weekday ?? 0);
    setRoutineIsActive(task.is_active);
  }

  return (
    <RoutineTaskSection
      routineTasks={routineTasks}
      locations={locations}
      editingRoutineId={editingRoutineId}
      routineTitle={routineTitle}
      routineDuration={routineDuration}
      routineEnergy={routineEnergy}
      routinePriority={routinePriority}
      routineLocation={routineLocation}
      routineFrequency={routineFrequency}
      routineWeekday={routineWeekday}
      routineIsActive={routineIsActive}
      setRoutineTitle={setRoutineTitle}
      setRoutineDuration={setRoutineDuration}
      setRoutineEnergy={setRoutineEnergy}
      setRoutinePriority={setRoutinePriority}
      setRoutineLocation={setRoutineLocation}
      setRoutineFrequency={setRoutineFrequency}
      setRoutineWeekday={setRoutineWeekday}
      setRoutineIsActive={setRoutineIsActive}
      onSubmit={handleSubmitRoutineTask}
      onCancelEdit={resetRoutineForm}
      onEdit={startEditRoutineTask}
      onDelete={handleDeleteRoutineTask}
      onToggleStatus={handleToggleRoutineTask}
    />
  );
}