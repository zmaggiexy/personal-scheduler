"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import FixedEventSection from "../components/FixedEventSection";
import { FixedEventItem } from "../types";

export default function FixedEventsPage() {
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const [fixedEvents, setFixedEvents] = useState<FixedEventItem[]>([]);
  const [eventTitle, setEventTitle] = useState("");
  const [eventType, setEventType] = useState("class");
  const [eventStart, setEventStart] = useState("2026-03-15T14:00");
  const [eventEnd, setEventEnd] = useState("2026-03-15T15:00");
  const [eventLocation, setEventLocation] = useState("");
  const [editingFixedEventId, setEditingFixedEventId] = useState<string | null>(null);

  async function loadData() {
    try {
      const res = await fetch("http://127.0.0.1:8000/fixed-events");
      if (!res.ok) {
        throw new Error(`loadData failed: fixedEvents=${res.status}`);
      }

      const data = await res.json();
      setFixedEvents(data);
    } catch (error) {
      console.error("loadData failed:", error);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!editId || fixedEvents.length === 0) return;
    const event = fixedEvents.find((e) => e.id === editId);
    if (event) {
      handleEditFixedEvent(event);
    }
  }, [editId, fixedEvents]);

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch("http://127.0.0.1:8000/fixed-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    resetFixedEventForm();
    await loadData();
  }

  async function handleDeleteFixedEvent(eventId: string) {
    await fetch(`http://127.0.0.1:8000/fixed-events/${eventId}`, {
      method: "DELETE",
    });

    await loadData();
  }

  function resetFixedEventForm() {
    setEditingFixedEventId(null);
    setEventTitle("");
    setEventType("class");
    setEventStart("2026-03-15T14:00");
    setEventEnd("2026-03-15T15:00");
    setEventLocation("");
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
    <FixedEventSection
      fixedEvents={fixedEvents}
      editingFixedEventId={editingFixedEventId}
      eventTitle={eventTitle}
      eventType={eventType}
      eventStart={eventStart}
      eventEnd={eventEnd}
      eventLocation={eventLocation}
      setEventTitle={setEventTitle}
      setEventType={setEventType}
      setEventStart={setEventStart}
      setEventEnd={setEventEnd}
      setEventLocation={setEventLocation}
      onSubmit={handleFixedEventSubmit}
      onCancelEdit={resetFixedEventForm}
      onEdit={handleEditFixedEvent}
      onDelete={handleDeleteFixedEvent}
    />
  );
}