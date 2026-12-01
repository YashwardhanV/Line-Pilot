import { useEffect, useState } from "react";
import { apiRequest, eventUrl } from "../api";
import type { QueueSnapshot } from "../types";

/** True while the tab is in the foreground. */
function usePageVisible() {
  const [visible, setVisible] = useState(() => document.visibilityState !== "hidden");

  useEffect(() => {
    const update = () => setVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return visible;
}

export function useQueueEvents(queueId: number | null) {
  const [snapshot, setSnapshot] = useState<QueueSnapshot | null>(null);
  const [connectionState, setConnectionState] = useState<"idle" | "live" | "reconnecting">("idle");
  const visible = usePageVisible();

  useEffect(() => {
    if (queueId === null) {
      setSnapshot(null);
      setConnectionState("idle");
      return;
    }
    // A hidden tab keeps no stream open, so an idle viewer doesn't hold a server
    // connection. Coming back reloads the snapshot and reconnects.
    if (!visible) {
      setConnectionState("idle");
      return;
    }

    let active = true;
    apiRequest<QueueSnapshot>(`/queues/${queueId}`)
      .then((data) => {
        if (active) setSnapshot(data);
      })
      .catch(() => {
        if (active) setConnectionState("reconnecting");
      });

    const source = new EventSource(eventUrl(queueId));
    const handleUpdate = (event: MessageEvent<string>) => {
      if (!active) return;
      setSnapshot(JSON.parse(event.data) as QueueSnapshot);
      setConnectionState("live");
    };
    source.addEventListener("queue.updated", handleUpdate as EventListener);
    source.onopen = () => setConnectionState("live");
    source.onerror = () => setConnectionState("reconnecting");

    return () => {
      active = false;
      source.removeEventListener("queue.updated", handleUpdate as EventListener);
      source.close();
    };
  }, [queueId, visible]);

  return { snapshot, connectionState };
}
