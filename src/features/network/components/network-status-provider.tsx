"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { monitorApi } from "../api/probe";
import { hasReverb, monitorReverb } from "../api/reverb";

type Status = "checking" | "online" | "slow" | "offline" | "restored";
type NetworkStatus = {
  status: Status;
  browserOffline: boolean;
};
type NetworkInformation = EventTarget & { downlink?: number };

const initial: NetworkStatus = { status: "checking", browserOffline: false };
const slowLatencyMs = 600;
const slowDownlinkMbps = 0.5;
const recoveryNoticeMs = 3_500;

const NetworkContext = createContext<NetworkStatus>(initial);

export function useNetworkStatus() {
  return useContext(NetworkContext);
}

export function NetworkStatusProvider({ children }: { children: ReactNode }) {
  const [network, setNetwork] = useState(initial);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    let apiLatency: number | null | undefined;
    let socketLatency: number | null | undefined;
    let previous: Exclude<Status, "restored"> = "checking";
    let restoredUntil = 0;
    let restoreTimer: number | undefined;

    function publish() {
      const browserOffline = !navigator.onLine;
      const offline = browserOffline || apiLatency === null || (hasReverb && socketLatency === null);
      const latency = (hasReverb ? socketLatency : apiLatency) ?? null;
      const downlink = typeof connection?.downlink === "number" && connection.downlink > 0 ? connection.downlink : null;
      const checking = apiLatency === undefined || (hasReverb && socketLatency === undefined);
      const slow = (latency !== null && latency > slowLatencyMs) || (downlink !== null && downlink < slowDownlinkMbps);
      const current = offline ? "offline" : checking ? "checking" : slow ? "slow" : "online";

      const connected = current === "online" || current === "slow";
      const recovered = connected && (previous === "offline" || (current === "online" && previous === "slow"));
      if (recovered) {
        restoredUntil = performance.now() + recoveryNoticeMs;
        window.clearTimeout(restoreTimer);
        restoreTimer = window.setTimeout(publish, recoveryNoticeMs);
      } else if (!connected) {
        restoredUntil = 0;
        window.clearTimeout(restoreTimer);
      }
      previous = current;
      const status = connected && performance.now() < restoredUntil ? "restored" : current;
      setNetwork((previous) => previous.status === status && previous.browserOffline === browserOffline
        ? previous : { status, browserOffline });
    }

    function onOffline() {
      apiLatency = null;
      socketLatency = null;
      publish();
    }

    window.addEventListener("online", publish);
    window.addEventListener("offline", onOffline);
    connection?.addEventListener("change", publish);
    publish();
    const stopApi = monitorApi((latency) => { apiLatency = latency; publish(); });
    const stopSocket = monitorReverb((latency) => { socketLatency = latency; publish(); });

    return () => {
      stopSocket?.();
      stopApi();
      window.clearTimeout(restoreTimer);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", publish);
      connection?.removeEventListener("change", publish);
    };
  }, []);

  return <NetworkContext.Provider value={network}>{children}</NetworkContext.Provider>;
}
