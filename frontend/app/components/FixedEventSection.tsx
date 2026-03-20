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
import { FixedEventItem } from "../types";

type FixedEventSectionProps = {
  fixedEvents: FixedEventItem[];

  editingFixedEventId: string | null;
  eventTitle: string;
  eventType: string;
  eventStart: string;
  eventEnd: string;
  eventLocation: string;

  setEventTitle: (value: string) => void;
  setEventType: (value: string) => void;
  setEventStart: (value: string) => void;
  setEventEnd: (value: string) => void;
  setEventLocation: (value: string) => void;

  onSubmit: (e: React.FormEvent) => void;
  onCancelEdit: () => void;
  onEdit: (event: FixedEventItem) => void;
  onDelete: (id: string) => void;
};

export default function FixedEventSection({
  fixedEvents,
  editingFixedEventId,
  eventTitle,
  eventType,
  eventStart,
  eventEnd,
  eventLocation,
  setEventTitle,
  setEventType,
  setEventStart,
  setEventEnd,
  setEventLocation,
  onSubmit,
  onCancelEdit,
  onEdit,
  onDelete,
}: FixedEventSectionProps) {
  return (
    <SectionCard title="Fixed Events">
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
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder="e.g. COMP lecture"
            style={inputStyle}
            required
          />
        </div>

        <div style={fieldGroupStyle}>
          <label style={fieldLabelStyle}>Type</label>
          <input
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            placeholder="e.g. class / meeting / commute"
            style={inputStyle}
            required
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
            <label style={fieldLabelStyle}>Start time</label>
            <input
              type="datetime-local"
              value={eventStart}
              onChange={(e) => setEventStart(e.target.value)}
              style={inputStyle}
              required
            />
          </div>

          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>End time</label>
            <input
              type="datetime-local"
              value={eventEnd}
              onChange={(e) => setEventEnd(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
        </div>

        <div style={fieldGroupStyle}>
          <label style={fieldLabelStyle}>Location</label>
          <input
            value={eventLocation}
            onChange={(e) => setEventLocation(e.target.value)}
            placeholder="e.g. Main Building / Zoom"
            style={inputStyle}
          />
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="submit" style={primaryButtonStyle}>
            {editingFixedEventId ? "Update Fixed Event" : "Add Fixed Event"}
          </button>

          {editingFixedEventId && (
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

      <h3 style={{ marginTop: 0, marginBottom: "12px" }}>All Fixed Events</h3>

      <div style={{ display: "grid", gap: "12px" }}>
        {fixedEvents.length === 0 ? (
          <div style={cardStyle}>No fixed events yet.</div>
        ) : (
          fixedEvents.map((event) => (
            <div
              key={event.id}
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
                    {event.title}
                  </div>

                  <div
                    style={{
                      display: "inline-block",
                      padding: "4px 8px",
                      borderRadius: "999px",
                      fontSize: "12px",
                      fontWeight: 600,
                      background: "#e0f2fe",
                      color: "#075985",
                    }}
                  >
                    {event.type}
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
                    onClick={() => onEdit(event)}
                    style={secondaryButtonStyle}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(event.id)}
                    style={secondaryButtonStyle}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "8px 12px",
                  fontSize: "14px",
                  color: "#4b5563",
                }}
              >
                <div>Start: {event.start_time}</div>
                <div>End: {event.end_time}</div>
                <div>Location: {event.location || "—"}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </SectionCard>
  );
}