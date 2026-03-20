// frontend/app/components/LocationSection.tsx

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
import { LocationItem } from "../types";

type LocationSectionProps = {
  locations: LocationItem[];

  editingLocationId: string | null;
  locationName: string;
  locationZone: string;
  locationType: "dorm" | "library" | "classroom" | "canteen" | "other";
  locationPreferenceScore: number;
  locationIsActive: boolean;

  setLocationName: (value: string) => void;
  setLocationZone: (value: string) => void;
  setLocationType: (
    value: "dorm" | "library" | "classroom" | "canteen" | "other"
  ) => void;
  setLocationPreferenceScore: (value: number) => void;
  setLocationIsActive: (value: boolean) => void;

  onSubmit: (e: React.FormEvent) => void;
  onCancelEdit: () => void;
  onEdit: (location: LocationItem) => void;
  onDelete: (id: string) => void;
};

export default function LocationSection({
  locations,
  editingLocationId,
  locationName,
  locationZone,
  locationType,
  locationPreferenceScore,
  locationIsActive,
  setLocationName,
  setLocationZone,
  setLocationType,
  setLocationPreferenceScore,
  setLocationIsActive,
  onSubmit,
  onCancelEdit,
  onEdit,
  onDelete,
}: LocationSectionProps) {
  return (
    <SectionCard title="Locations">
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
          <label style={fieldLabelStyle}>Name</label>
          <input
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="e.g. Chi Wah Learning Commons"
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
            <label style={fieldLabelStyle}>Zone</label>
            <input
              value={locationZone}
              onChange={(e) => setLocationZone(e.target.value)}
              placeholder="e.g. HKU / Main Campus / Dorm"
              style={inputStyle}
              required
            />
          </div>

          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>Type</label>
            <select
              value={locationType}
              onChange={(e) =>
                setLocationType(
                  e.target.value as
                    | "dorm"
                    | "library"
                    | "classroom"
                    | "canteen"
                    | "other"
                )
              }
              style={inputStyle}
            >
              <option value="dorm">dorm</option>
              <option value="library">library</option>
              <option value="classroom">classroom</option>
              <option value="canteen">canteen</option>
              <option value="other">other</option>
            </select>
          </div>

          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>Preference score</label>
            <input
              type="number"
              value={locationPreferenceScore}
              onChange={(e) => setLocationPreferenceScore(Number(e.target.value))}
              style={inputStyle}
            />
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
            checked={locationIsActive}
            onChange={(e) => setLocationIsActive(e.target.checked)}
          />
          Active
        </label>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="submit" style={primaryButtonStyle}>
            {editingLocationId ? "Update Location" : "Add Location"}
          </button>

          {editingLocationId && (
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

      <h3 style={{ marginTop: 0, marginBottom: "12px" }}>All Locations</h3>

      <div style={{ display: "grid", gap: "12px" }}>
        {locations.length === 0 ? (
          <div style={cardStyle}>No locations yet.</div>
        ) : (
          locations.map((location) => (
            <div
              key={location.id}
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
                    {location.name}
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
                        background: "#eef2ff",
                        color: "#4338ca",
                      }}
                    >
                      {location.type}
                    </span>

                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 8px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: location.is_active ? "#dcfce7" : "#f3f4f6",
                        color: location.is_active ? "#166534" : "#374151",
                      }}
                    >
                      {location.is_active ? "active" : "inactive"}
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
                    onClick={() => onEdit(location)}
                    style={secondaryButtonStyle}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(location.id)}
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
                <div>Zone: {location.zone}</div>
                <div>Preference score: {location.preference_score}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </SectionCard>
  );
}