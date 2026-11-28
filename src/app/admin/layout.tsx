import Link from "next/link";
import { Users, LayoutDashboard, Package, ShoppingBag, Settings, ArrowLeft } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-neutral-950 border-r border-neutral-800 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand */}
          <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-black font-black flex items-center justify-center text-base">
                X
              </div>
              <div>
                <span className="text-base font-black tracking-tight text-white uppercase block leading-none">
                  XTREME<span className="text-amber-500">ADMIN</span>
                </span>
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest">
                  Store Operations
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 text-sm font-semibold">
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-900 transition"
            >
              <LayoutDashboard className="w-4 h-4 text-neutral-400" />
              <span>Overview</span>
            </Link>

            <Link
              href="/admin/visitors"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold transition"
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                <span>Visitors (Leads)</span>
              </div>
              <span className="text-[10px] bg-amber-400 text-black px-1.5 py-0.5 rounded-full font-black">
                LIVE
              </span>
            </Link>

            <Link
              href="#"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-900 transition"
            >
              <Package className="w-4 h-4 text-neutral-400" />
              <span>Products & Stock</span>
            </Link>

            <Link
              href="#"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-900 transition"
            >
              <ShoppingBag className="w-4 h-4 text-neutral-400" />
              <span>Orders</span>
            </Link>

            <Link
              href="#"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-900 transition"
            >
              <Settings className="w-4 h-4 text-neutral-400" />
              <span>Store Settings</span>
            </Link>
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-neutral-800 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs text-neutral-400 hover:text-white p-2 rounded-xl hover:bg-neutral-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Live Storefront</span>
          </Link>
          <div className="text-[11px] text-neutral-600 px-2">
            Logged in as Store Owner
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 px-8 flex items-center justify-between">
          <h1 className="text-sm font-bold text-neutral-300 uppercase tracking-wider">
            Xtreme Shoes Control Center
          </h1>
          <div className="flex items-center gap-3 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-neutral-400">Visitor Tracking Active</span>
          </div>
        </header>

        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
