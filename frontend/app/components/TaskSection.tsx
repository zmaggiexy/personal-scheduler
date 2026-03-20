import React from "react";
import SectionCard from "./SectionCard";
import {
  cardStyle,
  inputStyle,
  primaryButtonStyle,
  secondaryButtonStyle,
  fieldGroupStyle,
  fieldLabelStyle,
} from "../styles";
import { LocationItem, TaskItem } from "../types";

type TaskSectionProps = {
  tasks: TaskItem[];
  locations: LocationItem[];

  taskFilter: "active" | "all" | "completed";
  setTaskFilter: (value: "active" | "all" | "completed") => void;

  editingTaskId: string | null;

  title: string;
  duration: number;
  energy: number;
  deadline: string;
  priority: number;
  splittable: boolean;
  importance: number;
  urgency: number;
  difficulty: number;
  taskLocation: string;

  setTitle: (value: string) => void;
  setDuration: (value: number) => void;
  setEnergy: (value: number) => void;
  setDeadline: (value: string) => void;
  setPriority: (value: number) => void;
  setSplittable: (value: boolean) => void;
  setImportance: (value: number) => void;
  setUrgency: (value: number) => void;
  setDifficulty: (value: number) => void;
  setTaskLocation: (value: string) => void;

  progressInputs: Record<string, number>;
  setProgressInputs: React.Dispatch<React.SetStateAction<Record<string, number>>>;

  onSubmit: (e: React.FormEvent) => void;
  onCancelEdit: () => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (taskId: string) => void;
  onToggleStatus: (task: TaskItem) => void;
  onLogProgress: (task: TaskItem) => void;
};

function getDateStatusLabel(task: TaskItem) {
  const deadlineDate = task.deadline?.slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);

  if (!deadlineDate) return null;
  if (deadlineDate < today) return "overdue";
  if (deadlineDate === today) return "due today";
  return "upcoming";
}

function getStatusBadgeStyle(status: string): React.CSSProperties {
  if (status === "completed") {
    return {
      display: "inline-block",
      padding: "4px 8px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      background: "#dcfce7",
      color: "#166534",
    };
  }

  if (status === "in_progress") {
    return {
      display: "inline-block",
      padding: "4px 8px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      background: "#dbeafe",
      color: "#1d4ed8",
    };
  }

  return {
    display: "inline-block",
    padding: "4px 8px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 600,
    background: "#f3f4f6",
    color: "#374151",
  };
}

function getDateBadgeStyle(label: string | null): React.CSSProperties | undefined {
  if (label === "overdue") {
    return {
      display: "inline-block",
      padding: "4px 8px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      background: "#fee2e2",
      color: "#b91c1c",
    };
  }

  if (label === "due today") {
    return {
      display: "inline-block",
      padding: "4px 8px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      background: "#fef3c7",
      color: "#92400e",
    };
  }

  if (label === "upcoming") {
    return {
      display: "inline-block",
      padding: "4px 8px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      background: "#eef2ff",
      color: "#4338ca",
    };
  }

  return undefined;
}

export default function TaskSection({
  tasks,
  locations,

  taskFilter,
  setTaskFilter,

  editingTaskId,

  title,
  duration,
  energy,
  deadline,
  priority,
  splittable,
  importance,
  urgency,
  difficulty,
  taskLocation,

  setTitle,
  setDuration,
  setEnergy,
  setDeadline,
  setPriority,
  setSplittable,
  setImportance,
  setUrgency,
  setDifficulty,
  setTaskLocation,

  progressInputs,
  setProgressInputs,

  onSubmit,
  onCancelEdit,
  onEdit,
  onDelete,
  onToggleStatus,
  onLogProgress,
}: TaskSectionProps) {
  const filteredTasks =
    taskFilter === "all"
      ? tasks
      : taskFilter === "completed"
      ? tasks.filter((task) => task.status === "completed")
      : tasks.filter((task) => task.status !== "completed");

  const activeLocations = locations.filter((loc) => loc.is_active);

  return (
    <SectionCard title="Tasks">
      <form
        onSubmit={onSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          marginBottom: "28px",
        }}
      >
        <div style={fieldGroupStyle}>
          <label style={fieldLabelStyle}>Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. COMP review"
            style={inputStyle}
            required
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
            <label style={fieldLabelStyle}>Estimated duration (min)</label>
            <input
              type="number"
              min={1}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              style={inputStyle}
              required
            />
          </div>

          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>Energy cost</label>
            <input
              type="number"
              min={1}
              max={5}
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
              style={inputStyle}
              required
            />
          </div>

          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>Priority</label>
            <input
              type="number"
              min={1}
              max={5}
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              style={inputStyle}
              required
            />
          </div>
        </div>

        <div style={fieldGroupStyle}>
          <label style={fieldLabelStyle}>Deadline</label>
          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            style={inputStyle}
            required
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
            <label style={fieldLabelStyle}>Importance</label>
            <input
              type="number"
              min={1}
              max={5}
              value={importance}
              onChange={(e) => setImportance(Number(e.target.value))}
              style={inputStyle}
            />
          </div>

          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>Urgency</label>
            <input
              type="number"
              min={1}
              max={5}
              value={urgency}
              onChange={(e) => setUrgency(Number(e.target.value))}
              style={inputStyle}
            />
          </div>

          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>Difficulty</label>
            <input
              type="number"
              min={1}
              max={5}
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={fieldGroupStyle}>
          <label style={fieldLabelStyle}>Location</label>
          <select
            value={taskLocation}
            onChange={(e) => setTaskLocation(e.target.value)}
            style={inputStyle}
          >
            <option value="">Auto assign / no fixed location</option>
            {activeLocations.map((location) => (
              <option key={location.id} value={location.name}>
                {location.name} ({location.zone})
              </option>
            ))}
          </select>
        </div>

        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "14px",
            color: "#374151",
          }}
        >
          <input
            type="checkbox"
            checked={splittable}
            onChange={(e) => setSplittable(e.target.checked)}
          />
          Splittable
        </label>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="submit" style={primaryButtonStyle}>
            {editingTaskId ? "Update Task" : "Add Task"}
          </button>

          {editingTaskId && (
            <button
              type="button"
              onClick={onCancelEdit}
              style={secondaryButtonStyle}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "14px",
          flexWrap: "wrap",
        }}
      >
        <h3 style={{ margin: 0 }}>All Tasks</h3>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setTaskFilter("active")}
            style={{
              ...(taskFilter === "active" ? primaryButtonStyle : secondaryButtonStyle),
              padding: "8px 12px",
            }}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => setTaskFilter("all")}
            style={{
              ...(taskFilter === "all" ? primaryButtonStyle : secondaryButtonStyle),
              padding: "8px 12px",
            }}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setTaskFilter("completed")}
            style={{
              ...(taskFilter === "completed" ? primaryButtonStyle : secondaryButtonStyle),
              padding: "8px 12px",
            }}
          >
            Completed
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gap: "12px" }}>
        {filteredTasks.length === 0 ? (
          <div style={cardStyle}>No tasks in this filter.</div>
        ) : (
          filteredTasks.map((task) => {
            const remaining =
              task.remaining_duration_min ?? task.estimated_duration_min;
            const completed = task.completed_duration_min ?? 0;
            const dateLabel = getDateStatusLabel(task);

            return (
              <div
                key={task.id}
                style={{
                  ...cardStyle,
                  display: "grid",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: "16px",
                        marginBottom: "6px",
                        wordBreak: "break-word",
                      }}
                    >
                      {task.title}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        flexWrap: "wrap",
                        alignItems: "center",
                      }}
                    >
                      <span style={getStatusBadgeStyle(task.status)}>
                        {task.status}
                      </span>

                      {dateLabel && (
                        <span style={getDateBadgeStyle(dateLabel)}>{dateLabel}</span>
                      )}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      flexWrap: "wrap",
                      justifyContent: "flex-end",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      style={secondaryButtonStyle}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(task.id)}
                      style={secondaryButtonStyle}
                    >
                      Delete
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleStatus(task)}
                      style={primaryButtonStyle}
                    >
                      {task.status === "completed" ? "Mark Active" : "Complete"}
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: "8px 12px",
                    fontSize: "14px",
                    color: "#4b5563",
                  }}
                >
                  <div>Estimated: {task.estimated_duration_min} min</div>
                  <div>Remaining: {remaining} min</div>
                  <div>Completed: {completed} min</div>
                  <div>Energy: {task.energy_cost}</div>
                  <div>Priority: {task.priority}</div>
                  <div>Importance: {task.importance ?? 3}</div>
                  <div>Urgency: {task.urgency ?? 3}</div>
                  <div>Difficulty: {task.difficulty ?? 3}</div>
                  <div>Splittable: {task.splittable ? "Yes" : "No"}</div>
                  <div>Min block: {task.min_block_min ?? 30} min</div>
                  <div>Deadline: {task.deadline}</div>
                  <div>Location: {task.location || "Auto / none"}</div>
                </div>

                {task.status !== "completed" && (
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <input
                      type="number"
                      min={0}
                      value={progressInputs[task.id] ?? 0}
                      onChange={(e) =>
                        setProgressInputs((prev) => ({
                          ...prev,
                          [task.id]: Number(e.target.value),
                        }))
                      }
                      placeholder="Minutes done"
                      style={{
                        ...inputStyle,
                        width: "160px",
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => onLogProgress(task)}
                      style={secondaryButtonStyle}
                    >
                      Mark Progress
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </SectionCard>
  );
}