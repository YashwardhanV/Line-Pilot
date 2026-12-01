import { FormEvent, useEffect, useState } from "react";
import { ApiError, apiRequest } from "../api";
import { QueueBoard } from "../components/QueueBoard";
import { TicketCard } from "../components/TicketCard";
import { TopBar } from "../components/TopBar";
import { useQueueEvents } from "../hooks/useQueueEvents";
import { requestTurnAlertPermission, useTurnAlert } from "../hooks/useTurnAlert";
import { isActive, withLivePosition } from "../queuePosition";
import type { QueueSummary, TokenResponse } from "../types";

const TRACKING_KEY = "linepilot:token-public-id:v1";

function messageFrom(error: unknown) {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}

export function CustomerPage() {
  const [queues, setQueues] = useState<QueueSummary[]>([]);
  const [selectedQueueId, setSelectedQueueId] = useState<number | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [token, setToken] = useState<TokenResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { snapshot, connectionState } = useQueueEvents(selectedQueueId);
  // While the token is active, its position comes straight from the live board.
  const live = token && isActive(token.status) && snapshot?.queueId === token.queueId
    ? withLivePosition(token, snapshot)
    : null;
  const shownToken = live ?? token;
  // Only when an active token drops off the board do we ask the server what happened to it.
  const leftBoard = Boolean(token && isActive(token.status) && snapshot?.queueId === token.queueId && !live);
  // One active token per browser. Otherwise the first token is forgotten here but still sits in
  // the line, and staff end up calling someone who is not coming.
  const hasActiveToken = Boolean(shownToken && isActive(shownToken.status));
  useTurnAlert(shownToken);
  const trackedPublicId = token?.publicId;
  const snapshotGeneratedAt = snapshot?.generatedAt;

  useEffect(() => {
    apiRequest<QueueSummary[]>("/queues")
      .then((data) => {
        setQueues(data);
        setSelectedQueueId((current) => current ?? data[0]?.id ?? null);
      })
      .catch((requestError: unknown) => setError(messageFrom(requestError)));

    const publicId = localStorage.getItem(TRACKING_KEY);
    if (publicId) {
      apiRequest<TokenResponse>(`/tokens/${publicId}`)
        .then((storedToken) => {
          setToken(storedToken);
          setSelectedQueueId(storedToken.queueId);
        })
        .catch(() => localStorage.removeItem(TRACKING_KEY));
    }
  }, []);

  useEffect(() => {
    if (!leftBoard || !trackedPublicId) return;
    apiRequest<TokenResponse>(`/tokens/${trackedPublicId}`)
      .then(setToken)
      .catch(() => undefined);
  }, [leftBoard, trackedPublicId, snapshotGeneratedAt]);

  async function joinQueue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedQueueId === null || hasActiveToken) return;
    requestTurnAlertPermission();
    setSubmitting(true);
    setError(null);
    try {
      const joined = await apiRequest<TokenResponse>(`/queues/${selectedQueueId}/tokens`, {
        method: "POST",
        body: JSON.stringify({ customerName, customerPhone: customerPhone.trim() || null }),
      });
      setToken(joined);
      setCustomerName("");
      setCustomerPhone("");
      localStorage.setItem(TRACKING_KEY, joined.publicId);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  async function cancelToken() {
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      const cancelled = await apiRequest<TokenResponse>(`/tokens/${token.publicId}/cancel`, { method: "POST" });
      setToken(cancelled);
      localStorage.removeItem(TRACKING_KEY);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  async function rejoin() {
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      const fresh = await apiRequest<TokenResponse>(`/tokens/${token.publicId}/rejoin`, { method: "POST" });
      setToken(fresh);
      localStorage.setItem(TRACKING_KEY, fresh.publicId);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <TopBar connectionState={connectionState} updatedAt={snapshot?.generatedAt}>
        <span className="text-muted">No account needed</span>
      </TopBar>

      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-5 py-8 lg:px-10 lg:py-9">
        <div>
          <h1 className="font-display text-4xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-5xl">
            Your turn, <span className="text-violet">without the wait.</span>
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted">
            Choose a service, get a numbered token, and carry on with your day. This page keeps your place live and tells you when it is your turn.
          </p>
        </div>

        <div className="grid items-stretch gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="panel p-5 sm:p-6" aria-labelledby="join-heading">
            <h2 id="join-heading" className="font-display text-xl font-bold tracking-[-0.02em]">Choose a service</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {queues.map((queue) => (
                <button
                  key={queue.id}
                  type="button"
                  onClick={() => setSelectedQueueId(queue.id)}
                  className={`rounded-xl border p-4 text-left transition-colors ${selectedQueueId === queue.id ? "border-violet bg-[#F5F4FF] shadow-[0_0_0_1px_#5B4FE8]" : "border-line bg-white hover:border-[#C9C5FA]"}`}
                  aria-pressed={selectedQueueId === queue.id}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-display font-bold">{queue.name}</span>
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${queue.open ? "bg-[#14A06B]" : "bg-[#9CA1B5]"}`} aria-hidden="true" />
                    <span className="sr-only">{queue.open ? "Open" : "Closed"}</span>
                  </span>
                  <span className="mt-1 block text-[13px] text-muted">{queue.location}</span>
                  <span className="mt-3 block text-[13px] font-semibold tabular-nums">
                    {queue.waitingCount} waiting · ~{queue.estimatedWaitMinutes} min
                  </span>
                </button>
              ))}
            </div>

            <form onSubmit={joinQueue} className="mt-5 border-t border-line pt-5">
              {hasActiveToken && shownToken ? (
                <p className="mb-4 rounded-xl border border-[#F5DEA0] bg-[#FEF3D7] px-4 py-3 text-sm font-medium text-[#7A4A00]">
                  You already have token {shownToken.displayNumber} in {shownToken.queueName}. Leave that queue first to take a new token.
                </p>
              ) : null}
              <label htmlFor="customer-name" className="text-[13px] font-semibold">Your name</label>
              <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="customer-name"
                  className="field flex-1"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  maxLength={100}
                  placeholder="e.g. Asha"
                  autoComplete="name"
                  disabled={hasActiveToken}
                  required
                />
                <button type="submit" className="button-primary" disabled={submitting || hasActiveToken || selectedQueueId === null}>
                  {submitting ? "Joining…" : "Get my token"}
                </button>
              </div>
              <label htmlFor="customer-phone" className="mt-4 block text-[13px] font-semibold">
                Phone for a "your turn" message <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="customer-phone"
                className="field mt-1.5"
                type="tel"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                placeholder="+919876543210"
                autoComplete="tel"
                disabled={hasActiveToken}
              />
              <p className="mt-2 text-xs leading-relaxed text-muted">We text you when you are called, so you can put your phone away. The number is deleted at the end of the day.</p>
              {error ? <p className="mt-3 text-sm font-medium text-[#A32020]" role="alert">{error}</p> : null}
            </form>
          </section>

          {shownToken ? <TicketCard token={shownToken} onCancel={cancelToken} onRejoin={() => void rejoin()} cancelling={submitting} /> : (
            <section className="flex flex-col justify-center rounded-[18px] border border-dashed border-[#CDD0E0] p-7" aria-labelledby="token-placeholder-heading">
              <h2 id="token-placeholder-heading" className="font-display text-xl font-bold tracking-[-0.02em]">Your token appears here</h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">Join a queue to see your number, how many people are ahead of you, and a live wait estimate.</p>
            </section>
          )}
        </div>

        <QueueBoard snapshot={snapshot} />
      </div>
    </>
  );
}
