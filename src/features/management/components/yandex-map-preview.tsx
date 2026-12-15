"use client";

import { useEffect, useState } from "react";

export function YandexMapPreview({ latitude, longitude }: { latitude: number; longitude: number }) {
  const point = longitude.toFixed(6) + "," + latitude.toFixed(6);
  const [displayedPoint, setDisplayedPoint] = useState(point);

  useEffect(() => {
    const timer = window.setTimeout(() => setDisplayedPoint(point), 400);
    return () => window.clearTimeout(timer);
  }, [point]);

  const params = new URLSearchParams({
    ll: displayedPoint, pt: displayedPoint + ",pm2rdm", z: "16", l: "map", lang: "en_US",
  });

  return (
    <iframe title="Yandex Maps lokatsiyasi" src={"https://yandex.ru/map-widget/v1/?" + params}
      className="block h-64 w-full border-0 sm:h-80" referrerPolicy="origin"
      sandbox="allow-scripts allow-same-origin" />
  );
}
