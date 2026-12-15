"use client";

import { useId, useState } from "react";
import { RequiredMark } from "@/components/ui/required-mark";
import { MapPin } from "lucide-react";
import type { Coordinates, Failure } from "../types";
import { fieldMessage, value } from "./form-controls";
import { YandexMapPreview } from "./yandex-map-preview";

function coordinate(raw: string): number | null {
  const normalized = raw.trim().replace(",", ".");
  return normalized === "" ? null : Number(normalized);
}

export function readCoordinates(form: FormData): Coordinates {
  return {
    latitude: coordinate(value(form, "latitude")),
    longitude: coordinate(value(form, "longitude")),
  };
}

export function CoordinateFields({ initial, failure }: { initial?: Coordinates; failure: Failure | null }) {
  const id = useId();
  const [latitudeInput, setLatitude] = useState(String(initial?.latitude ?? ""));
  const [longitudeInput, setLongitude] = useState(String(initial?.longitude ?? ""));
  const latitude = coordinate(latitudeInput);
  const longitude = coordinate(longitudeInput);
  const valid = latitude !== null && longitude !== null && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  const fields = [
    { key: "latitude", label: "Kenglik (Latitude)", input: latitudeInput, required: Boolean(longitudeInput.trim()), set: setLatitude, placeholder: "41.311081" },
    { key: "longitude", label: "Uzunlik (Longitude)", input: longitudeInput, required: Boolean(latitudeInput.trim()), set: setLongitude, placeholder: "69.240562" },
  ];

  return (
    <div className="grid gap-3">
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        {fields.map(({ key, label, input, required, set, placeholder }) => {
          const error = fieldMessage(failure, key);
          return (
            <label key={key} className="crm-filter-field">
              <span>{label}{required && <RequiredMark />}</span>
              <input type="text" inputMode="decimal" name={key} value={input} placeholder={placeholder} required={required}
                className="crm-input rounded-xl tabular-nums" aria-invalid={Boolean(error)}
                aria-describedby={error ? id + "-" + key : id + "-hint"} onChange={(event) => set(event.target.value)} />
              {error && <span id={id + "-" + key} className="crm-error-text text-xs">{error}</span>}
            </label>
          );
        })}
      </div>
      <div className="overflow-hidden rounded-xl border border-[var(--crm-border)]">
        {valid && <YandexMapPreview latitude={latitude} longitude={longitude} />}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
          <p id={id + "-hint"} className="crm-muted inline-flex items-center gap-2">
            <MapPin size={16} aria-hidden="true" />
            {valid ? latitude + ", " + longitude : "Xaritada ko‘rish uchun ikkala koordinatani kiriting."}
          </p>
        </div>
      </div>
    </div>
  );
}
