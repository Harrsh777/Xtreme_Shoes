"use client";

import { useState, useEffect, useCallback } from "react";
import { Users, Phone, Mail, Download, RefreshCw, Search, MessageSquare } from "lucide-react";

interface VisitorLead {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  source: string;
  created_at: string;
}

export default function AdminVisitorsPage() {
  const [visitors, setVisitors] = useState<VisitorLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchVisitors = useCallback(async () => {
    try {
      const res = await fetch("/api/visitors");
      const data = await res.json();
      if (data.visitors) {
        setVisitors(data.visitors);
      }
    } catch (err) {
      console.error("Failed to load visitors:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/visitors")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted) {
          if (data.visitors) setVisitors(data.visitors);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load visitors:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleManualRefresh = () => {
    setLoading(true);
    fetchVisitors();
  };

  const filteredVisitors = visitors.filter((v) => {
    const q = searchTerm.toLowerCase();
    return (
      (v.full_name && v.full_name.toLowerCase().includes(q)) ||
      (v.email && v.email.toLowerCase().includes(q)) ||
      (v.phone && v.phone.includes(q))
    );
  });

  const exportCSV = () => {
    if (visitors.length === 0) return;
    const headers = ["ID", "Name", "Email", "Phone", "Source", "Date Captured"];
    const rows = visitors.map((v) => [
      v.id,
      `"${v.full_name || "N/A"}"`,
      `"${v.email || "N/A"}"`,
      `"${v.phone || "N/A"}"`,
      `"${v.source}"`,
      `"${new Date(v.created_at).toLocaleString()}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `xtreme_shoes_visitors_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalPhoneLeads = visitors.filter((v) => v.phone).length;
  const totalEmailLeads = visitors.filter((v) => v.email).length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">
            Storefront Visitors & Leads
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Shoppers captured through the 10-second welcome modal on the landing page.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleManualRefresh}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold flex items-center gap-2 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={exportCSV}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold flex items-center gap-2 shadow-sm transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export to CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
              Total Visitors Captured
            </span>
            <div className="text-3xl font-black text-white mt-1">{visitors.length}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
              WhatsApp / Phone Leads
            </span>
            <div className="text-3xl font-black text-emerald-400 mt-1">{totalPhoneLeads}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Phone className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
              Email VIP Subscribers
            </span>
            <div className="text-3xl font-black text-rose-400 mt-1">{totalEmailLeads}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search & Visitors Table */}
      <div className="rounded-2xl bg-neutral-950 border border-neutral-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-neutral-800 bg-neutral-950/50 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email, or mobile..."
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <span className="text-xs text-neutral-500">
            Showing {filteredVisitors.length} of {visitors.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-neutral-800">
            <thead className="bg-neutral-900/60 text-neutral-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-6">Visitor Name</th>
                <th className="py-3.5 px-6">Email Address</th>
                <th className="py-3.5 px-6">Mobile Number</th>
                <th className="py-3.5 px-6">Date Captured</th>
                <th className="py-3.5 px-6">Source</th>
                <th className="py-3.5 px-6 text-right">Direct Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-neutral-300">
              {filteredVisitors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-neutral-500">
                    No visitor records found.
                  </td>
                </tr>
              ) : (
                filteredVisitors.map((v) => (
                  <tr key={v.id} className="hover:bg-neutral-900/40 transition">
                    <td className="py-4 px-6 font-semibold text-white">
                      {v.full_name || <span className="text-neutral-500 italic">Guest Visitor</span>}
                    </td>
                    <td className="py-4 px-6">
                      {v.email ? (
                        <a
                          href={`mailto:${v.email}`}
                          className="text-neutral-300 hover:text-amber-400 flex items-center gap-1.5 transition"
                        >
                          <Mail className="w-3.5 h-3.5 text-neutral-500" />
                          <span>{v.email}</span>
                        </a>
                      ) : (
                        <span className="text-neutral-600">—</span>
                      )}
                    </td>
                    <td className="py-4 px-6 font-mono text-neutral-300">
                      {v.phone ? (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{v.phone}</span>
                        </div>
                      ) : (
                        <span className="text-neutral-600">—</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-neutral-400">
                      {new Date(v.created_at).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-800 text-neutral-300">
                        {v.source}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {v.phone && (
                        <a
                          href={`https://wa.me/${v.phone.replace(/[^0-9]/g, "")}?text=Hi%20there,%20welcome%20to%20Xtreme%20Shoes!%20Here%20is%20your%2010%25%20code:%20XTREME10`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-[11px] font-bold transition"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
