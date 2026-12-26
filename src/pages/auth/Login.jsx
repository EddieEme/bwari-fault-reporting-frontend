import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { HardHat, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/Button";
import { ROLES } from "../../api/mockData";

const DEMO_ACCOUNTS = [
  { label: "School Administrator", email: "a.suleiman@bwarilea.edu.ng", note: "Headteacher, LEA Primary Kubwa" },
  { label: "Bwari LEA Works Officer", email: "m.danladi@bwarilea.gov.ng", note: "District triage & analytics" },
];

const ROLE_LANDING = {
  [ROLES.SCHOOL_ADMIN]: "/school/dashboard",
  [ROLES.LEA_OFFICER]: "/lea/dashboard",
  [ROLES.SYSTEM_ADMIN]: "/admin/schools",
};

export default function Login() {
  const { user, login, loading, error, sessionMessage } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (user && ROLE_LANDING[user.role]) {
    return <Navigate to={ROLE_LANDING[user.role]} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
      navigate(ROLE_LANDING[user.role]);
    } catch {
      // error surfaced via context
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword("demo1234");
  };

  return (
    <div className="flex min-h-screen">
      {/* Ledger panel */}
      <div className="ledger-lines relative hidden flex-1 flex-col justify-between bg-paper-dim px-14 py-12 lg:flex">
        <div className="flex items-center gap-2.5">
          <HardHat size={24} className="text-clay" strokeWidth={1.75} />
          <span className="font-display text-lg font-semibold text-ink">Bwari Area Council</span>
        </div>

        <div className="max-w-md">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">
            School Infrastructure &amp; Fault Reporting System
          </p>
          <h1 className="font-display text-[2.6rem] font-medium leading-[1.08] text-ink">
            A cracked wall doesn't wait for a letter to reach town.
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
            Headteachers across Kubwa, Ushafa, Kawu and every ward under Bwari
            LEA can log a defect the moment it happens — with a photo attached
            — and track it through to repair, without the trip to the
            secretariat.
          </p>
        </div>

        <p className="text-xs text-slate">
          Bwari LEA Secretariat &middot; Federal Capital Territory, Abuja
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <div className="mb-1 flex items-center gap-2">
              <HardHat size={20} className="text-clay" strokeWidth={1.75} />
              <span className="font-display text-base font-semibold">Bwari LEA</span>
            </div>
          </div>

          <h2 className="font-display text-2xl font-medium text-ink">Sign in</h2>
          <p className="mt-1.5 text-sm text-slate">
            Use your Bwari LEA credentials to continue.
          </p>

          {sessionMessage && (
            <p className="mt-4 rounded border border-amber-dark/30 bg-amber-bg px-3 py-2 text-sm text-ink">
              {sessionMessage}
            </p>
          )}

          <form onSubmit={submit} className="mt-7 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink-soft">Email address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@bwarilea.gov.ng"
                className="focus-ring rounded border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/30"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink-soft">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="focus-ring rounded border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/30"
              />
            </label>

            {error && (
              <p className="rounded bg-signal-bg px-3 py-2 text-sm text-signal-dark">{error}</p>
            )}

            <Button type="submit" disabled={loading} className="mt-1 w-full">
              {loading ? "Signing in…" : "Sign in"}
              {!loading && <ArrowRight size={16} />}
            </Button>
          </form>

          <div className="mt-8 border-t border-ink/10 pt-5">
            <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-slate">
              Demo accounts (prototype)
            </p>
            <div className="flex flex-col gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className="focus-ring rounded border border-ink/10 px-3 py-2 text-left text-xs hover:border-ink/30 hover:bg-ink/5"
                >
                  <span className="block font-medium text-ink">{acc.label}</span>
                  <span className="text-slate">{acc.note}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate">
              Any password of 4+ characters works in this prototype build.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
