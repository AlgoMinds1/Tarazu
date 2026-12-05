"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, CloudRain } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { EVENTS, EventItem, WEATHER_14D } from "@/mock/mandis";

export default function WeatherFestivalsPage() {
  const [selectedEvent, setSelectedEvent] = useState<EventItem>(EVENTS[0]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/farmer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Bhav Check
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold">Weather & Festivals</h1>
        <p className="text-xs text-[var(--muted)]">
          Event-study history for Maharashtra festivals & policies + Open-Meteo 14-day mandi weather outlook.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Calendar / Events list 7 columns */}
        <Card className="lg:col-span-7 space-y-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-[var(--amber)]" />
            <h2 className="font-display text-base font-semibold">Festival & Policy Calendar</h2>
          </div>
          <div className="space-y-2.5">
            {EVENTS.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelectedEvent(ev)}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                  selectedEvent.id === ev.id
                    ? "border-[var(--amber)] bg-[color-mix(in_srgb,var(--amber)_10%,var(--bg))]"
                    : "border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{ev.title}</span>
                  <Badge tone={ev.category === "Policy" ? "coral" : "amber"}>{ev.category}</Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">{ev.date}</p>
              </button>
            ))}
          </div>
        </Card>

        {/* Selected-event study 5 columns */}
        <Card className="lg:col-span-5 space-y-4 h-fit">
          <Badge tone="amber">Event Study (No ML)</Badge>
          <h2 className="font-display text-xl font-bold">{selectedEvent.title}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <span className="text-xs text-[var(--muted)]">Avg Price Effect</span>
              <p
                className={`mt-1 font-mono-num text-xl font-bold ${
                  selectedEvent.historicalPriceEffectPct >= 0
                    ? "text-[var(--lime)]"
                    : "text-[var(--coral)]"
                }`}
              >
                {selectedEvent.historicalPriceEffectPct > 0 ? "+" : ""}
                {selectedEvent.historicalPriceEffectPct}%
              </p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <span className="text-xs text-[var(--muted)]">Sample Size</span>
              <p className="mt-1 font-mono-num text-xl font-bold">
                {selectedEvent.sampleSizeYears} yrs
              </p>
            </div>
          </div>
          <p className="text-sm text-[var(--muted)]">{selectedEvent.note}</p>
        </Card>
      </div>

      {/* Weather strip */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CloudRain className="h-4 w-4 text-[var(--teal)]" />
            <h2 className="font-display text-base font-semibold">Open-Meteo Mandi Outlook</h2>
          </div>
          <span className="text-xs text-[var(--muted)]">Weather data by Open-Meteo.com</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {WEATHER_14D.map((w) => (
            <div
              key={w.day}
              className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 text-center text-xs"
            >
              <p className="font-semibold text-[var(--text)]">{w.day}</p>
              <p className="mt-1 font-mono-num text-sm font-bold text-[var(--teal)]">
                {w.tempMax}°/{w.tempMin}°
              </p>
              <p className="mt-1 text-[11px] text-[var(--muted)]">{w.rainMm} mm</p>
              <p className="text-[11px] text-[var(--muted)]">{w.condition}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
