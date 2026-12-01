import type { FormEvent } from "react";

interface StaffLoginProps {
  username: string;
  password: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  busy: boolean;
  error: string | null;
}

export function StaffLogin({ username, password, onUsernameChange, onPasswordChange, onSubmit, busy, error }: StaffLoginProps) {
  return (
    <div className="mx-auto grid max-w-[1160px] items-stretch gap-4 px-5 py-9 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-14">
      <section className="flex flex-col justify-between gap-10 rounded-[18px] bg-night p-7 text-white sm:p-10">
        <div>
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl">One clear action at a time.</h1>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-night-muted">
            Call the next customer, move their token through its lifecycle, and every connected board updates live.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 p-4 text-[13px] text-night-muted">
          <p className="font-bold text-white">Demo accounts</p>
          <p className="mt-1.5"><code className="text-aqua">staff1</code> or <code className="text-aqua">staff2</code> · password <code className="text-aqua">demo123</code></p>
        </div>
      </section>

      <form onSubmit={onSubmit} className="panel flex flex-col justify-center p-7 sm:p-10">
        <h2 className="font-display text-[28px] font-bold tracking-[-0.03em]">Staff sign-in</h2>
        <p className="mt-1.5 text-sm text-muted">Opens the console for your counter.</p>
        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="staff-username" className="text-[13px] font-semibold">Username</label>
            <input id="staff-username" className="field mt-1.5" value={username} onChange={(event) => onUsernameChange(event.target.value)} autoComplete="username" required />
          </div>
          <div>
            <label htmlFor="staff-password" className="text-[13px] font-semibold">Password</label>
            <input id="staff-password" className="field mt-1.5" type="password" value={password} onChange={(event) => onPasswordChange(event.target.value)} autoComplete="current-password" required />
          </div>
        </div>
        {error ? <p className="mt-4 text-sm font-medium text-[#A32020]" role="alert">{error}</p> : null}
        <button type="submit" className="button-primary mt-6 w-full" disabled={busy}>{busy ? "Signing in…" : "Open console"}</button>
      </form>
    </div>
  );
}
