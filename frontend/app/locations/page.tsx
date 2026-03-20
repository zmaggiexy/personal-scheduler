"use client";

import { useEffect, useState } from "react";

import LocationSection from "../components/LocationSection";
import { LocationItem } from "../types";

export default function LocationsPage() {
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);

  const [locationName, setLocationName] = useState("");
  const [locationZone, setLocationZone] = useState("");
  const [locationType, setLocationType] = useState<
    "dorm" | "library" | "classroom" | "canteen" | "other"
  >("library");
  const [locationPreferenceScore, setLocationPreferenceScore] = useState(0);
  const [locationIsActive, setLocationIsActive] = useState(true);

  async function loadData() {
    try {
      const res = await fetch("http://127.0.0.1:8000/locations");
      if (!res.ok) {
        throw new Error(`loadData failed: locations=${res.status}`);
      }

      const data = await res.json();
      setLocations(data);
    } catch (error) {
      console.error("loadData failed:", error);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmitLocation(e: React.FormEvent) {
    e.preventDefault();

    const payload = {
      name: locationName,
      zone: locationZone,
      type: locationType,
      preference_score: locationPreferenceScore,
      is_active: locationIsActive,
    };

    const url = editingLocationId
      ? `http://127.0.0.1:8000/locations/${editingLocationId}`
      : "http://127.0.0.1:8000/locations";

    const method = editingLocationId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      alert("Failed to save location");
      return;
    }

    resetLocationForm();
    await loadData();
  }

  async function handleDeleteLocation(locationId: string) {
    const res = await fetch(`http://127.0.0.1:8000/locations/${locationId}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      alert("Failed to delete location");
      return;
    }

    if (editingLocationId === locationId) {
      resetLocationForm();
    }

    await loadData();
  }

  function resetLocationForm() {
    setEditingLocationId(null);
    setLocationName("");
    setLocationZone("");
    setLocationType("library");
    setLocationPreferenceScore(0);
    setLocationIsActive(true);
  }

  function startEditLocation(location: LocationItem) {
    setEditingLocationId(location.id);
    setLocationName(location.name);
    setLocationZone(location.zone);
    setLocationType(location.type);
    setLocationPreferenceScore(location.preference_score);
    setLocationIsActive(location.is_active);
  }

  return (
    <LocationSection
      locations={locations}
      editingLocationId={editingLocationId}
      locationName={locationName}
      locationZone={locationZone}
      locationType={locationType}
      locationPreferenceScore={locationPreferenceScore}
      locationIsActive={locationIsActive}
      setLocationName={setLocationName}
      setLocationZone={setLocationZone}
      setLocationType={setLocationType}
      setLocationPreferenceScore={setLocationPreferenceScore}
      setLocationIsActive={setLocationIsActive}
      onSubmit={handleSubmitLocation}
      onCancelEdit={resetLocationForm}
      onEdit={startEditLocation}
      onDelete={handleDeleteLocation}
    />
  );
}