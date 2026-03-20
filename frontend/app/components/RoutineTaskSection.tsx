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
import { LocationItem, RoutineTaskItem } from "../types";

type RoutineTaskSectionProps = {
  routineTasks: RoutineTaskItem[];
  locations: LocationItem[];

  editingRoutineId: string | null;
  routineTitle: string;
  routineDuration: number;
  routineEnergy: number;
  routinePriority: number;
  routineLocation: string;
  routineFrequency: string;
  routineWeekday: number;
  routineIsActive: boolean;

  setRoutineTitle: (value: string) => void;
  setRoutineDuration: (value: number) => void;
  setRoutineEnergy: (value: number) => void;
  setRoutinePriority: (value: number) => void;
  setRoutineLocation: (value: string) => void;
  setRoutineFrequency: (value: string) => void;
  setRoutineWeekday: (value: number) => void;
  setRoutineIsActive: (value: boolean) => void;

  onSubmit: (e: React.FormEvent) => void;
  onCancelEdit: () => void;
  onEdit: (task: RoutineTaskItem) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (task: RoutineTaskItem) => void;
};

const weekdayLabels = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function RoutineTaskSection({
  routineTasks,
  locations,
  editingRoutineId,
  routineTitle,
  routineDuration,
  routineEnergy,
  routinePriority,
  routineLocation,
  routineFrequency,
  routineWeekday,
  routineIsActive,
  setRoutineTitle,
  setRoutineDuration,
  setRoutineEnergy,
  setRoutinePriority,
  setRoutineLocation,
  setRoutineFrequency,
  setRoutineWeekday,
  setRoutineIsActive,
  onSubmit,
  onCancelEdit,
  onEdit,
  onDelete,
  onToggleStatus,
}: RoutineTaskSectionProps) {
  const activeLocations = locations.filter((loc) => loc.is_active);

  return (
    <SectionCard title="Routine Tasks">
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
            value={routineTitle}
            onChange={(e) => setRoutineTitle(e.target.value)}
            placeholder="e.g. Review notes"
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
              value={routineDuration}
              onChange={(e) => setRoutineDuration(Number(e.target.value))}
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
              value={routineEnergy}
              onChange={(e) => setRoutineEnergy(Number(e.target.value))}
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
              value={routinePriority}
              onChange={(e) => setRoutinePriority(Number(e.target.value))}
              style={inputStyle}
              required
            />
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
          }}
        >
          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>Frequency</label>
            <select
              value={routineFrequency}
              onChange={(e) => setRoutineFrequency(e.target.value)}
              style={inputStyle}
            >
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
            </select>
          </div>

          {routineFrequency === "weekly" && (
            <div style={fieldGroupStyle}>
              <label style={fieldLabelStyle}>Weekday</label>
              <select
                value={routineWeekday}
                onChange={(e) => setRoutineWeekday(Number(e.target.value))}
                style={inputStyle}
              >
                {weekdayLabels.map((label, index) => (
                  <option key={label} value={index}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>Location</label>
            <select
              value={routineLocation}
              onChange={(e) => setRoutineLocation(e.target.value)}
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
            checked={routineIsActive}
            onChange={(e) => setRoutineIsActive(e.target.checked)}
          />
          Active
        </label>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="submit" style={primaryButtonStyle}>
            {editingRoutineId ? "Update Routine Task" : "Add Routine Task"}
          </button>

          {editingRoutineId && (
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

      <h3 style={{ marginTop: 0, marginBottom: "12px" }}>All Routine Tasks</h3>

      <div style={{ display: "grid", gap: "12px" }}>
        {routineTasks.length === 0 ? (
          <div style={cardStyle}>No routine tasks yet.</div>
        ) : (
          routineTasks.map((task) => (
            <div
              key={task.id}
              style={{
                ...cardStyle,
                display: "grid",
                gap: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "12px",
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
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 8px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: task.is_active ? "#dcfce7" : "#f3f4f6",
                        color: task.is_active ? "#166534" : "#374151",
                      }}
                    >
                      {task.is_active ? "active" : "paused"}
                    </span>

                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 8px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: "#eef2ff",
                        color: "#4338ca",
                      }}
                    >
                      {task.frequency}
                      {task.frequency === "weekly" &&
                      typeof task.weekday === "number"
                        ? ` · ${weekdayLabels[task.weekday]}`
                        : ""}
                    </span>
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
                    onClick={() => onToggleStatus(task)}
                    style={secondaryButtonStyle}
                  >
                    {task.is_active ? "Pause" : "Activate"}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(task.id)}
                    style={secondaryButtonStyle}
                  >
                    Delete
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
                <div>Energy: {task.energy_cost}</div>
                <div>Priority: {task.priority}</div>
                <div>Location: {task.location || "Auto / none"}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </SectionCard>
  );
}