import React from "react";
import SectionCard from "./SectionCard";
import {
  cardStyle,
  primaryButtonStyle,
  secondaryButtonStyle,
} from "../styles";
import { TimelineItem, UnscheduledTask } from "../types";

type TimelineSectionProps = {
  selectedDate: string;
  loading: boolean;
  timeline: TimelineItem[];
  unscheduledTasks: UnscheduledTask[];
  onRecompute: () => void;
  formatTime: (dt: string) => string;
  onEditTask: (taskId: string) => void;
  onCompleteTask: (taskId: string) => void;
  onEditFixedEvent: (eventId: string) => void;
};

function getDateStatusBadgeStyle(
  status?: "overdue" | "due_today" | "upcoming"
): React.CSSProperties | undefined {
  if (status === "overdue") {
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

  if (status === "due_today") {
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

  if (status === "upcoming") {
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

function getBlockTypeBadgeStyle(type: "task" | "fixed"): React.CSSProperties {
  if (type === "fixed") {
    return {
      display: "inline-block",
      padding: "4px 8px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      background: "#e0f2fe",
      color: "#075985",
    };
  }

  return {
    display: "inline-block",
    padding: "4px 8px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 600,
    background: "#ecfccb",
    color: "#3f6212",
  };
}

export default function TimelineSection({
  selectedDate,
  loading,
  timeline,
  unscheduledTasks,
  onRecompute,
  formatTime,
  onEditTask,
  onCompleteTask,
  onEditFixedEvent,
}: TimelineSectionProps) {
  const now = new Date();
  const isToday = selectedDate === new Date().toISOString().slice(0, 10);

  const visibleTimeline = timeline.filter((block) => {
    if (!isToday) return true;
    if (block.type !== "fixed") return true;
    return new Date(block.end_time) > now;
  });

  return (
    <SectionCard
      title={`Timeline · ${selectedDate}`}
      rightSlot={
        <button
          type="button"
          onClick={onRecompute}
          disabled={loading}
          style={{
            ...primaryButtonStyle,
            opacity: loading ? 0.6 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Recomputing..." : "Recompute Schedule"}
        </button>
      }
    >
      <div style={{ display: "grid", gap: "12px" }}>
        {visibleTimeline.length === 0 ? (
          <div style={cardStyle}>No timeline blocks for this date.</div>
        ) : (
          visibleTimeline.map((block) => (
            <div
              key={`${block.type}-${block.id}-${block.start_time}`}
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
                    {block.title}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    <span style={getBlockTypeBadgeStyle(block.type)}>
                      {block.type === "fixed" ? "fixed event" : "task"}
                    </span>

                    {block.date_status && (
                      <span style={getDateStatusBadgeStyle(block.date_status)}>
                        {block.date_status === "due_today"
                          ? "due today"
                          : block.date_status}
                      </span>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    fontSize: "14px",
                    color: "#374151",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatTime(block.start_time)} - {formatTime(block.end_time)}
                </div>
              </div>

              {block.type === "task" && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => block.task_id && onEditTask(block.task_id)}
                    style={secondaryButtonStyle}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => block.task_id && onCompleteTask(block.task_id)}
                    style={primaryButtonStyle}
                  >
                    Complete
                  </button>
                </div>
              )}

              {block.type === "fixed" && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => onEditFixedEvent(block.id)}
                    style={secondaryButtonStyle}
                  >
                    Edit Fixed Event
                  </button>
                </div>
              )}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "8px 12px",
                  fontSize: "14px",
                  color: "#4b5563",
                }}
              >
                {block.location && <div>Fixed location: {block.location}</div>}

                {block.assigned_location && (
                  <div>
                    Assigned location: {block.assigned_location}
                    {block.assigned_zone ? ` · ${block.assigned_zone}` : ""}
                  </div>
                )}

                {block.location_source && (
                  <div>Location source: {block.location_source}</div>
                )}

                {typeof block.energy_cost === "number" && (
                  <div>Energy: {block.energy_cost}</div>
                )}

                {typeof block.score === "number" && (
                  <div>Score: {block.score.toFixed(2)}</div>
                )}

                {block.target_zone && (
                  <div>Target zone: {block.target_zone}</div>
                )}

                {block.score_breakdown && (
                  <div>
                    Breakdown:
                    {` imp=${block.score_breakdown.importance}`}
                    {` urg=${block.score_breakdown.urgency}`}
                    {` pri=${block.score_breakdown.priority}`}
                    {` fit=${block.score_breakdown.fits_slot}`}
                    {` loc=${block.score_breakdown.location_match}`}
                    {` total=${block.score_breakdown.total}`}
                  </div>
                )}

              </div>
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: "24px" }}>
        <h3 style={{ marginTop: 0, marginBottom: "12px" }}>Unscheduled Tasks</h3>

        <div style={{ display: "grid", gap: "12px" }}>
          {unscheduledTasks.length === 0 ? (
            <div style={cardStyle}>
              All schedulable tasks were placed into the timeline.
            </div>
          ) : (
            unscheduledTasks.map((task) => (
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

                    {task.date_status && (
                      <span style={getDateStatusBadgeStyle(task.date_status)}>
                        {task.date_status === "due_today"
                          ? "due today"
                          : task.date_status}
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      fontSize: "14px",
                      color: "#374151",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    Priority {task.priority}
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
                  <div>
                    Remaining:{" "}
                    {task.remaining_duration_min ?? task.estimated_duration_min} min
                  </div>
                  <div>Estimated: {task.estimated_duration_min} min</div>
                  <div>Deadline: {task.deadline}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </SectionCard>
  );
}