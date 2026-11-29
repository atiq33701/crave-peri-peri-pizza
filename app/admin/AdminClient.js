"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, BellOff, Eye, EyeOff, Loader2, Printer } from "lucide-react";
import Receipt from "@/components/Receipt";
import { formatPence } from "@/lib/menuData";
import { optionSummary } from "@/components/CartProvider";

const STATUS_LABELS = {
  received: "New",
  preparing: "Preparing",
  ready: "Ready",
  "out-for-delivery": "Out for delivery",
  completed: "Completed",
  cancelled: "Cancelled",
};

function nextSteps(order) {
  const after = order.fulfilment === "delivery" ? "out-for-delivery" : "ready";
  return {
    received: [["preparing", "Start preparing"]],
    preparing: [[after, order.fulfilment === "delivery" ? "Out for delivery" : "Ready to collect"]],
    ready: [["completed", "Mark collected"]],
    "out-for-delivery": [["completed", "Mark delivered"]],
  }[order.status] || [];
}

export default function AdminClient() {
  const [phase, setPhase] = useState("checking"); // checking | login | orders
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState("orders"); // orders | customers
  const [filter, setFilter] = useState("open"); // open | new | preparing | out | notpaid | finished | all
  const [sound, setSound] = useState(false);
  const [autoPrint, setAutoPrint] = useState(false);
  const [fresh, setFresh] = useState(new Set());
  const [printing, setPrinting] = useState(null);
  const [signingIn, setSigningIn] = useState(false);
const [showPassword, setShowPassword] = useState(false);
  const knownIds = useRef(null);
  const audioRef = useRef(null);
  const soundRef = useRef(false);
  const autoPrintRef = useRef(false);
  soundRef.current = sound;
  autoPrintRef.current = autoPrint;

  const beep = useCallback(() => {
    const ctx = audioRef.current;
    if (!ctx) return;
    [0, 0.25, 0.5].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.2;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.15);
    });
  }, []);

  const printOrder = useCallback((order) => {
    setPrinting(order);
    setTimeout(() => window.print(), 150);
  }, []);

 const load = useCallback(async () => {
  try {
    const response = await fetch("/api/admin/orders", { cache: "no-store" });
    if (response.status === 401) {
      setPhase("login");
      return false;                       // <- added
    }
    const data = await response.json();
    const list = data.orders || [];
      if (knownIds.current) {
        const added = list.filter((o) => !knownIds.current.has(o.id));
        if (added.length) {
          setFresh((current) => new Set([...current, ...added.map((o) => o.id)]));
          if (soundRef.current) beep();
          if (autoPrintRef.current) printOrder(added[added.length - 1]);
        }
      }
      knownIds.current = new Set(list.map((o) => o.id));
      setOrders(list);
    setPhase("orders");
    return true;                          // <- added
  } catch {
    return false;                         // <- added
  }
}, [beep, printOrder]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (phase !== "orders") return undefined;
    const timer = setInterval(load, 8000);
    return () => clearInterval(timer);
  }, [phase, load]);

async function login(event) {
  event.preventDefault();
  if (signingIn) return;
  setLoginError("");
  setSigningIn(true);
  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setLoginError(data.error || "Could not sign in.");
      return;
    }
    knownIds.current = null;
    // Keep the dots in the box until the orders screen has loaded
    if (await load()) setPassword("");
  } catch {
    setLoginError("Could not connect. Please try again.");
  } finally {
    setSigningIn(false);
  }
}

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setPhase("login");
    knownIds.current = null;
  }

  async function setStatus(order, status) {
    setFresh((current) => {
      const next = new Set(current);
      next.delete(order.id);
      return next;
    });
    const response = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (response.ok) load();
  }

  function toggleSound() {
    if (!sound && !audioRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioRef.current = new Ctx();
    }
    setSound((s) => !s);
    if (!sound) setTimeout(beep, 50);
  }

  if (phase === "checking") return <p className="px-4 py-16 text-center text-neutral-500">Loading...</p>;

  if (phase === "login") {
  return (
    <form onSubmit={login} className="mx-auto my-16 max-w-sm rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-extrabold">Shop orders</h1>
      <p className="mt-1 text-sm text-neutral-600">Sign in to see and print customer orders.</p>

      <label htmlFor="admin-password" className="mt-5 block text-sm font-semibold">Password</label>
      <div className="relative mt-1">
        <input
          id="admin-password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={signingIn}
          autoComplete="current-password"
          className="w-full rounded-md border border-neutral-300 py-3 pl-3 pr-12 text-base disabled:bg-neutral-100 disabled:text-neutral-500"
        />
        <button
          type="button"
          onClick={() => setShowPassword((s) => !s)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-neutral-500 hover:text-neutral-900"
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      {loginError && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">{loginError}</p>}

      {signingIn && (
        <p role="status" className="mt-3 flex items-center gap-2 text-sm font-semibold text-neutral-600">
          <Loader2 size={16} className="animate-spin" /> Loading, please wait...
        </p>
      )}

      <button
        type="submit"
        disabled={signingIn}
        className="mt-5 w-full rounded-md bg-brand px-6 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {signingIn ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
  const active = orders.filter((o) => o.status !== "completed" && o.status !== "cancelled");
  const visible = orders.filter((o) => {
    if (filter === "open") return o.status !== "completed" && o.status !== "cancelled";
    if (filter === "new") return o.status === "received";
    if (filter === "preparing") return o.status === "preparing";
    if (filter === "out") return o.status === "out-for-delivery" || o.status === "ready";
    if (filter === "notpaid") return o.payment.method === "cash" && o.status !== "completed" && o.status !== "cancelled";
    if (filter === "finished") return o.status === "completed" || o.status === "cancelled";
    return true;
  });

  return (
    <>
      <style>{`@media print { body * { visibility: hidden; } #print-area, #print-area * { visibility: visible; } #print-area { position: absolute; left: 0; top: 0; } }`}</style>

      <div className="mx-auto max-w-4xl px-4 py-8 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold">Shop orders <span className="text-base font-semibold text-neutral-500">({active.length} open)</span></h1>
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <button type="button" onClick={toggleSound} className={`flex items-center gap-2 rounded-full px-4 py-2 ${sound ? "bg-green-600 text-white" : "bg-neutral-200"}`}>
              {sound ? <Bell size={16} /> : <BellOff size={16} />} Sound {sound ? "on" : "off"}
            </button>
            <label className="flex items-center gap-2 rounded-full bg-neutral-200 px-4 py-2">
              <input type="checkbox" checked={autoPrint} onChange={(e) => setAutoPrint(e.target.checked)} /> Auto print
            </label>
            <button type="button" onClick={logout} className="rounded-full px-3 py-2 underline">Sign out</button>
          </div>
        </div>
        <p className="mt-1 text-xs text-neutral-500">Keep this page open. New orders appear by themselves every few seconds.</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {[["orders", "Orders"], ["customers", "Customers"]].map(([value, label]) => (
            <button key={value} type="button" onClick={() => setTab(value)} className={`rounded-full px-5 py-2 text-sm font-bold ${tab === value ? "bg-black text-white" : "bg-neutral-200"}`}>{label}</button>
          ))}
        </div>

        {tab === "orders" && (
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
            {[["open", "Open"], ["new", "New"], ["preparing", "Preparing"], ["out", "On the way"], ["notpaid", "Not paid"], ["finished", "Finished"], ["all", "All"]].map(([value, label]) => (
              <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-full px-3 py-1.5 ${filter === value ? "bg-brand text-white" : "bg-neutral-100"}`}>{label}</button>
            ))}
          </div>
        )}

        {tab === "customers" && <CustomersPanel />}

        {tab === "orders" && visible.length === 0 && <p className="mt-10 text-center text-neutral-500">No orders here.</p>}

        {tab === "orders" && (
        <ul className="mt-6 space-y-4">
          {visible.map((order) => (
            <li key={order.id} className={`rounded-2xl bg-white p-5 shadow-sm ${fresh.has(order.id) ? "ring-4 ring-yellow-400" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-extrabold">{order.number}</span>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${order.fulfilment === "delivery" ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800"}`}>{order.fulfilment === "delivery" ? "DELIVERY" : "COLLECTION"}</span>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${order.payment.method === "card" ? "bg-green-600 text-white" : "bg-red-600 text-white"}`}>{order.payment.method === "card" ? `PAID · CARD${order.payment.status === "demo-paid" ? " (TEST)" : ""}` : "NOT PAID · CASH"}</span>
                  <span className="rounded-full bg-neutral-100 px-3 py-0.5 text-xs font-bold">{STATUS_LABELS[order.status]}</span>
                </div>
                <span className="text-sm text-neutral-500">{new Date(order.createdAt).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "short", timeStyle: "short" })}</span>
              </div>

              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <ul className="space-y-1 text-sm">
                  {order.lines.map((line, i) => (
                    <li key={i}>
                      <span className="font-bold">{line.qty} x {line.name}</span>
                      {optionSummary(line.options).map((t) => <span key={t} className="block pl-3 text-xs text-neutral-500">{t}</span>)}
                    </li>
                  ))}
                </ul>
                <div className="text-sm">
                  <p className="font-bold">{order.customer.name}</p>
                  <p><a href={`tel:${order.customer.phone}`} className="underline">{order.customer.phone}</a></p>
                  {order.fulfilment === "delivery" && <p>{order.customer.address}, {order.customer.town} {order.customer.postcode}</p>}
                  {order.customer.notes && <p className="mt-1 rounded bg-yellow-50 p-2 text-xs font-semibold">Note: {order.customer.notes}</p>}
                  <p className="mt-2 text-lg font-extrabold">{formatPence(order.totalPence)}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {nextSteps(order).map(([status, label]) => (
                  <button key={status} type="button" onClick={() => setStatus(order, status)} className="rounded-md bg-brand px-4 py-2 text-sm font-bold text-white hover:opacity-90">{label}</button>
                ))}
                <button type="button" onClick={() => printOrder(order)} className="flex items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-bold text-white"><Printer size={15} /> Print receipt</button>
                {order.status !== "completed" && order.status !== "cancelled" && (
                  <button type="button" onClick={() => window.confirm(`Cancel order ${order.number}?`) && setStatus(order, "cancelled")} className="rounded-md px-4 py-2 text-sm font-semibold text-red-600 hover:underline">Cancel order</button>
                )}
              </div>
            </li>
          ))}
        </ul>
        )}
      </div>

      <div id="print-area" className="hidden print:block">{printing && <Receipt order={printing} />}</div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Customers tab: the shop's customer database. Everyone who orders is saved
// automatically; the shop can also import its old customer list (CSV file with
// columns: name, phone, address, town, postcode, email) and export the list.
// The offer box prepares a WhatsApp message per customer. Sending one message
// to everybody at once needs a WhatsApp Business / SMS service - see README.
// ---------------------------------------------------------------------------

function parseCsv(text) {
  const lines = String(text || "").split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  const split = (line) => {
    const cells = [];
    let current = "";
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"') {
          if (line[i + 1] === '"') { current += '"'; i++; } else quoted = false;
        } else current += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { cells.push(current.trim()); current = ""; }
      else current += ch;
    }
    cells.push(current.trim());
    return cells;
  };
  const header = split(lines[0]).map((h) => h.toLowerCase());
  const hasHeader = header.some((h) => ["name", "phone", "mobile", "number"].includes(h));
  const idx = (names, fallback) => {
    const found = header.findIndex((h) => names.includes(h));
    return hasHeader && found >= 0 ? found : fallback;
  };
  const iName = idx(["name", "customer", "full name"], 0);
  const iPhone = idx(["phone", "mobile", "number", "telephone"], 1);
  const iAddress = idx(["address"], 2);
  const iTown = idx(["town", "city"], 3);
  const iPostcode = idx(["postcode", "post code", "zip"], 4);
  const iEmail = idx(["email"], 5);
  return (hasHeader ? lines.slice(1) : lines).map((line) => {
    const cells = split(line);
    return {
      name: cells[iName] || "",
      phone: cells[iPhone] || "",
      address: cells[iAddress] || "",
      town: cells[iTown] || "",
      postcode: cells[iPostcode] || "",
      email: cells[iEmail] || "",
    };
  }).filter((r) => r.phone);
}

function CustomersPanel() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [offer, setOffer] = useState("Hi! This week at Crave Pizza & Grill: get 20% OFF on orders over £15. Order here: https://craveperiperipizza.co.uk");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/customers", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        setCustomers(data.customers || []);
      }
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  async function onImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const rows = parseCsv(await file.text());
      if (!rows.length) { setMessage("No customers found in that file. The file needs a phone number column."); return; }
      const response = await fetch("/api/admin/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setMessage(data.error || "Import failed."); return; }
      setMessage(`Imported ${data.imported} customers.`);
      load();
    } catch {
      setMessage("Import failed. Please check the file and try again.");
    } finally {
      setBusy(false);
    }
  }

  function exportCsv() {
    const header = "name,phone,address,town,postcode,email,orders,total spent";
    const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = customers.map((c) => [c.name, c.phone, c.address, c.town, c.postcode, c.email, c.ordersCount, (c.totalSpentPence / 100).toFixed(2)].map(escape).join(","));
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "crave-customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const shown = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (c.name || "").toLowerCase().includes(q) || (c.phone || "").includes(q) || (c.postcode || "").toLowerCase().includes(q);
  });

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone or postcode" className="min-w-56 flex-1 rounded-md border border-neutral-300 px-3 py-2.5 text-sm" />
        <button type="button" onClick={exportCsv} className="rounded-md bg-black px-4 py-2.5 text-sm font-bold text-white">Export CSV</button>
        <label className={`rounded-md bg-neutral-200 px-4 py-2.5 text-sm font-bold ${busy ? "opacity-50" : "cursor-pointer"}`}>
          Import CSV
          <input type="file" accept=".csv,text/csv" className="hidden" onChange={onImportFile} disabled={busy} />
        </label>
      </div>
      {message && <p className="mt-2 text-sm font-semibold text-green-700">{message}</p>}
      <p className="mt-2 text-xs text-neutral-500">
        {customers.length} customers saved. Everyone who places an order is added automatically. Import your old customer list with a CSV file (columns: name, phone, address, town, postcode, email).
      </p>

      <label className="mt-4 block text-sm font-semibold">
        Offer message (used by the WhatsApp buttons)
        <textarea value={offer} onChange={(e) => setOffer(e.target.value)} rows={2} className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm font-normal" />
      </label>
      <p className="mt-1 text-xs text-neutral-500">Tap a customer&apos;s WhatsApp button to send them the offer. Sending to everyone at once automatically needs a WhatsApp Business or SMS service connected - ask your developer.</p>

      <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-xs uppercase tracking-wide text-neutral-500">
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Spent</th>
              <th className="px-4 py-3">Last order</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => {
              const digits = String(c.phone || "").replace(/\D/g, "").replace(/^0/, "44");
              return (
                <tr key={c.phone} className="border-b border-neutral-100">
                  <td className="px-4 py-3 font-semibold">{c.name || "-"} {c.source === "import" && <span className="ml-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold">IMPORTED</span>}</td>
                  <td className="px-4 py-3"><a className="underline" href={`tel:${c.phone}`}>{c.phone}</a></td>
                  <td className="px-4 py-3 text-neutral-600">{[c.address, c.town, c.postcode].filter(Boolean).join(", ") || "-"}</td>
                  <td className="px-4 py-3">{c.ordersCount}</td>
                  <td className="px-4 py-3">{formatPence(c.totalSpentPence)}</td>
                  <td className="px-4 py-3 text-neutral-600">{c.lastOrderAt ? new Date(c.lastOrderAt).toLocaleDateString("en-GB", { timeZone: "Europe/London" }) : "-"}</td>
                  <td className="px-4 py-3">
                    {digits.length >= 11 && (
                      <a href={`https://wa.me/${digits}?text=${encodeURIComponent(offer)}`} target="_blank" rel="noreferrer" className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-bold text-white">WhatsApp</a>
                    )}
                  </td>
                </tr>
              );
            })}
            {shown.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-neutral-500">No customers yet. They appear here after their first order, or import your list above.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
