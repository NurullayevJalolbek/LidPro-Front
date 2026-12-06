import Echo from "laravel-echo";
import Pusher from "pusher-js";

const key = process.env.NEXT_PUBLIC_REVERB_APP_KEY;
const host = process.env.NEXT_PUBLIC_REVERB_HOST;
const port = process.env.NEXT_PUBLIC_REVERB_PORT;

export const hasReverb = Boolean(key && host);

export function monitorReverb(onSample: (latency: number | null) => void) {
  if (!key || !host) return;

  const useTls = process.env.NEXT_PUBLIC_REVERB_SCHEME !== "http" || location.protocol === "https:";
  const client = new Pusher(key, {
    cluster: "mt1",
    wsHost: host,
    wsPort: Number(port) || 80,
    wssPort: Number(port) || 443,
    forceTLS: useTls,
    enabledTransports: ["ws"],
    enableStats: false,
    unavailableTimeout: 2_500,
  });
  const echo = new Echo({ broadcaster: "reverb", client, key, withoutInterceptors: true });
  const connection = client.connection;
  let started: number | undefined;
  let deadline: number | undefined;

  function clearPing() {
    started = undefined;
    window.clearTimeout(deadline);
  }

  function ping() {
    if (!navigator.onLine || document.hidden || started !== undefined || echo.connectionStatus() !== "connected") return;
    started = performance.now();
    if (!connection.send_event("pusher:ping", {})) {
      clearPing();
      onSample(null);
      return;
    }
    deadline = window.setTimeout(() => {
      clearPing();
      onSample(null);
      client.disconnect();
      if (navigator.onLine) client.connect();
    }, 2_500);
  }

  function onMessage(message: { event: string }) {
    if (message.event === "pusher:pong" && started !== undefined) {
      const latency = Math.max(1, Math.round(performance.now() - started));
      clearPing();
      if (!document.hidden) onSample(latency);
    }
  }

  function onState({ previous, current }: { previous: string; current: string }) {
    if (current === "connected") ping();
    else if (previous === "connected" || current === "unavailable" || current === "disconnected" || current === "failed") {
      clearPing();
      onSample(null);
    }
  }

  function onOffline() {
    clearPing();
    echo.disconnect();
  }

  function onOnline() {
    client.connect();
    ping();
  }

  connection.bind("state_change", onState);
  connection.bind("message", onMessage);
  window.addEventListener("online", onOnline);
  window.addEventListener("offline", onOffline);
  document.addEventListener("visibilitychange", ping);
  const interval = window.setInterval(ping, 5_000);
  if (navigator.onLine) ping();
  else onOffline();

  return () => {
    clearPing();
    window.clearInterval(interval);
    connection.unbind("state_change", onState);
    connection.unbind("message", onMessage);
    window.removeEventListener("online", onOnline);
    window.removeEventListener("offline", onOffline);
    document.removeEventListener("visibilitychange", ping);
    echo.disconnect();
  };
}
