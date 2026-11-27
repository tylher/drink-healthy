"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatNaira } from "@/lib/events/money";

/* The business's list of event requests. Protected by middleware.js (a login prompt).
   Tabs group requests by what needs doing next. */

const GROUPS = [
  { id: "todo", label: "Needs a quote", statuses: ["requested", "changes_requested", "declined", "expired"] },
  { id: "waiting", label: "Waiting for customer", statuses: ["quoted", "accepted"] },
  { id: "booked", label: "Booked", statuses: ["deposit_paid", "paid_in_full"] },
  { id: "done", label: "Delivered", statuses: ["delivered"] },
  { id: "closed", label: "Cancelled", statuses: ["cancelled"] },
  { id: "all", label: "All", statuses: null },
];

const dateShort = (d) => new Date(`${d}T00:00:00`).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

export default function AdminEvents() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [group, setGroup] = useState("todo");
  const [q, setQ] = useState("");

  const load = async () => {
    try {
      const res = await fetch("/api/admin/events", { cache: "no-store" });
      if (!res.ok) throw new Error("Could not load requests.");
      setRows((await res.json()).requests);
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    load();
    const id = setInterval(() => !document.hidden && load(), 30000);
    return () => clearInterval(id);
  }, []);

  const counts = useMemo(
    () => Object.fromEntries(GROUPS.map((g) => [g.id, (rows || []).filter((r) => !g.statuses || g.statuses.includes(r.status)).length])),
    [rows]
  );
  const shown = useMemo(() => {
    const g = GROUPS.find((x) => x.id === group);
    const needle = q.trim().toLowerCase();
    return (rows || [])
      .filter((r) => !g.statuses || g.statuses.includes(r.status))
      .filter((r) => !needle || [r.ref, r.name, r.phone, r.occasion, r.venueArea].join(" ").toLowerCase().includes(needle));
  }, [rows, group, q]);

  return (
    <div className="wrap pb-24 pt-28">
      <h1 className="font-display text-h1">Event requests</h1>
      <p className="mt-2 text-body-lg text-ink-soft">Requests from the events page, and where each one stands.</p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGroup(g.id)}
            aria-pressed={group === g.id}
            className={`min-h-11 rounded-full border-2 px-4 text-small font-semibold ${group === g.id ? "border-beet-600 bg-beet-600 text-white" : "border-ink/20"}`}
          >
            {g.label} <span className="price ml-1 opacity-80">{counts[g.id]}</span>
          </button>
        ))}
        <input type="search" aria-label="Search requests" placeholder="Search name, phone or reference" className="field ml-auto w-full sm:w-72" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {error && <p role="alert" className="mt-6 font-semibold text-danger">{error}</p>}
      {!rows && !error && <p className="mt-10 text-ink-soft">Loading…</p>}
      {rows && shown.length === 0 && <p className="mt-10 text-body-lg text-ink-soft">Nothing here.</p>}

      <ul className="mt-6 space-y-3">
        {shown.map((r) => (
          <li key={r.ref}>
            <Link href={`/admin/events/${r.ref}`} className="grid items-center gap-3 rounded-panel bg-white p-5 transition-shadow hover:shadow-soft sm:grid-cols-[1.4fr_1fr_1fr_auto]">
              <span>
                <span className="block font-semibold">{r.name}</span>
                <span className="block text-small text-ink-soft">{r.phone} · {r.ref}</span>
              </span>
              <span>
                <span className="block">{r.occasion}</span>
                <span className="block text-small text-ink-soft">{dateShort(r.date)} · {r.guests} guests · {r.venueArea}</span>
              </span>
              <span className="price">
                {r.totalKobo != null ? formatNaira(r.totalKobo) : <span className="text-ink-soft">No quote yet</span>}
                {r.totalKobo != null && <span className="block text-small text-ink-soft">Paid {formatNaira(r.paidKobo)}</span>}
              </span>
              <span className="w-fit rounded-full bg-rind px-3 py-1 text-small font-semibold">{r.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}