import { FormEvent, useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest, basicAuthorization } from "../api";
import { HistoryTable } from "../components/staff/HistoryTable";
import { OperatorPanel } from "../components/staff/OperatorPanel";
import { QueueStats } from "../components/staff/QueueStats";
import { QueueTable } from "../components/staff/QueueTable";
import { StaffLogin } from "../components/staff/StaffLogin";
import { TopBar } from "../components/TopBar";
import { useQueueEvents } from "../hooks/useQueueEvents";
import type { AuthUser, HistoryPage, QueueSummary, TokenResponse } from "../types";

function messageFrom(error: unknown) {
  return error instanceof ApiError ? error.message : "The request could not be completed.";
}

export function StaffPage() {
  const [authorization, setAuthorization] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [username, setUsername] = useState("staff1");
  const [password, setPassword] = useState("demo123");
  const [queues, setQueues] = useState<QueueSummary[]>([]);
  const [selectedQueueId, setSelectedQueueId] = useState<number | null>(null);
  const [history, setHistory] = useState<HistoryPage | null>(null);
  const [historyPage, setHistoryPage] = useState(0);
  const [view, setView] = useState<"operate" | "history">("operate");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { snapshot, connectionState } = useQueueEvents(user ? selectedQueueId : null);

  // The live snapshot already tells us which token (if any) this staff member is handling.
  const assignedToken = snapshot?.tokens.find(
    (token) => token.claimedBy === user?.displayName && (token.status === "CALLED" || token.status === "SERVING"),
  ) ?? null;

  const loadHistory = useCallback(async () => {
    if (!authorization || selectedQueueId === null) return;
    try {
      const data = await apiRequest<HistoryPage>(
        `/staff/queues/${selectedQueueId}/history?page=${historyPage}&size=10`,
        {},
        authorization,
      );
      setHistory(data);
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  }, [authorization, historyPage, selectedQueueId]);

  useEffect(() => {
    if (view === "history") void loadHistory();
  }, [loadHistory, view, snapshot?.generatedAt]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const auth = basicAuthorization(username, password);
    try {
      const [currentUser, availableQueues] = await Promise.all([
        apiRequest<AuthUser>("/auth/me", {}, auth),
        apiRequest<QueueSummary[]>("/queues"),
      ]);
      setAuthorization(auth);
      setUser(currentUser);
      setQueues(availableQueues);
      setSelectedQueueId(availableQueues[0]?.id ?? null);
      setPassword("");
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    setAuthorization(null);
    setUser(null);
    setHistory(null);
    setPassword("demo123");
  }

  async function perform(path: string) {
    if (!authorization) return;
    setBusy(true);
    setError(null);
    try {
      await apiRequest<TokenResponse>(`/staff${path}`, { method: "POST" }, authorization);
      if (view === "history") await loadHistory();
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <StaffLogin
        username={username}
        password={password}
        onUsernameChange={setUsername}
        onPasswordChange={setPassword}
        onSubmit={signIn}
        busy={busy}
        error={error}
      />
    );
  }

  const upNext = snapshot?.tokens.filter((token) => token.status === "WAITING").slice(0, 3) ?? [];
  const tabClass = (active: boolean) =>
    `h-9 rounded-lg px-4 text-sm font-semibold transition-colors ${active ? "bg-white text-ink shadow-[0_0_0_1px_#E2E4EF]" : "text-muted hover:text-ink"}`;

  return (
    <>
      <TopBar connectionState={connectionState} updatedAt={snapshot?.generatedAt}>
        <span className="text-right leading-tight">
          <span className="block font-bold">{user.displayName}</span>
          {user.counterLabel ? <span className="text-xs text-muted">{user.counterLabel}</span> : null}
        </span>
        <button type="button" onClick={signOut} className="button-secondary h-9 px-3.5">Sign out</button>
      </TopBar>

      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-5 py-8 lg:px-10 lg:py-9">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="font-display text-4xl font-bold leading-none tracking-[-0.035em] sm:text-[40px]">Service control room</h1>
            <p className="mt-2.5 text-[15px] text-muted">Call, serve and close tokens. Two counters can never claim the same customer.</p>
          </div>
          <div className="flex items-center gap-2.5">
            <label htmlFor="queue-select" className="text-[13px] font-semibold text-muted">Queue</label>
            <select id="queue-select" className="field w-auto min-w-56 font-semibold" value={selectedQueueId ?? ""} onChange={(event) => { setSelectedQueueId(Number(event.target.value)); setHistoryPage(0); }}>
              {queues.map((queue) => <option key={queue.id} value={queue.id}>{queue.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex w-fit gap-1 rounded-[10px] bg-line-soft p-1" role="tablist" aria-label="Staff console views">
          <button type="button" role="tab" aria-selected={view === "operate"} onClick={() => setView("operate")} className={tabClass(view === "operate")}>Operate</button>
          <button type="button" role="tab" aria-selected={view === "history"} onClick={() => setView("history")} className={tabClass(view === "history")}>History</button>
        </div>

        {error ? <p className="rounded-xl border border-[#F8C9C9] bg-[#FDE7E7] px-4 py-3 text-sm font-medium text-[#A32020]" role="alert">{error}</p> : null}

        {view === "operate" ? (
          <>
            <div className="grid items-stretch gap-4 lg:grid-cols-[1.5fr_1fr]">
              <OperatorPanel
                assignedToken={assignedToken}
                counterLabel={user.counterLabel}
                upNext={upNext}
                waitingCount={snapshot?.waitingCount ?? 0}
                queueId={selectedQueueId}
                busy={busy}
                onAction={(path) => void perform(path)}
              />
              <QueueStats snapshot={snapshot} />
            </div>
            <QueueTable snapshot={snapshot} />
          </>
        ) : (
          <HistoryTable
            history={history}
            onPrevious={() => setHistoryPage((page) => Math.max(0, page - 1))}
            onNext={() => setHistoryPage((page) => page + 1)}
          />
        )}
      </div>
    </>
  );
}
