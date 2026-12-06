export function monitorApi(onSample: (latency: number | null) => void) {
  let request: AbortController | undefined;
  let timer: number | undefined;

  async function probe() {
    window.clearTimeout(timer);
    if (!navigator.onLine || document.hidden || request) return;

    const controller = new AbortController();
    request = controller;
    const start = performance.now();
    let latency: number | null = null;
    try {
      const response = await fetch("/api/connection", {
        cache: "no-store",
        credentials: "omit",
        signal: AbortSignal.any([AbortSignal.timeout(4_000), controller.signal]),
      });
      if (response.status === 204) latency = Math.max(1, Math.round(performance.now() - start));
    } catch {
      // Timeouts and network failures both mean the CRM probe failed.
    }
    if (controller.signal.aborted) return;
    request = undefined;
    onSample(latency);
    timer = window.setTimeout(probe, latency === null ? 3_000 : 15_000);
  }

  function stopRequest() {
    window.clearTimeout(timer);
    request?.abort();
    request = undefined;
  }

  function onVisibility() {
    if (document.hidden) stopRequest();
    else void probe();
  }

  window.addEventListener("offline", stopRequest);
  window.addEventListener("online", probe);
  document.addEventListener("visibilitychange", onVisibility);
  void probe();

  return () => {
    window.removeEventListener("offline", stopRequest);
    window.removeEventListener("online", probe);
    document.removeEventListener("visibilitychange", onVisibility);
    stopRequest();
  };
}
