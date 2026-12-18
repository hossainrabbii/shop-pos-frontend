"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderKanban,
  Globe2,
  HandCoins,
  KeyRound,
  LayoutDashboard,
  Printer,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Users,
} from "lucide-react";

const FEATURES = [
  {
    icon: LayoutDashboard,
    title: "Smart Dashboard",
    bn: "স্মার্ট ড্যাশবোর্ড",
    description:
      "Get an instant snapshot of daily sales, revenue, dues, and stock alerts for your active shop.",
    accent: "bg-indigo-50 text-indigo-600 ring-indigo-600/10",
  },
  {
    icon: FolderKanban,
    title: "Categories",
    bn: "ক্যাটাগরি ম্যানেজমেন্ট",
    description:
      "Organize electronics, groceries, clothing, hardware, or any product type cleanly by category.",
    accent: "bg-violet-50 text-violet-600 ring-violet-600/10",
  },
  {
    icon: Boxes,
    title: "Products & Stock",
    bn: "প্রোডাক্ট ও স্টক",
    description:
      "Track purchase prices, selling prices, SKU, warranty months, and real-time stock quantities.",
    accent: "bg-blue-50 text-blue-600 ring-blue-600/10",
  },
  {
    icon: ShoppingCart,
    title: "Fast Sales & Billing",
    bn: "দ্রুত সেল ও বিলিং",
    description:
      "Create invoices in seconds with profit-safe discount limits, customer info, and instant cart totals.",
    accent: "bg-emerald-50 text-emerald-600 ring-emerald-600/10",
  },
  {
    icon: BarChart3,
    title: "Sales Statistics",
    bn: "সেলস পরিসংখ্যান",
    description:
      "Analyze sales performance, top-moving items, gross profit, and payment breakdowns over time.",
    accent: "bg-amber-50 text-amber-600 ring-amber-600/10",
  },
  {
    icon: Users,
    title: "Shop Members & Roles",
    bn: "টিম ও রোল কন্ট্রোল",
    description:
      "Add staff, approve join requests, and control access with Owner, Admin, and Member permissions.",
    accent: "bg-rose-50 text-rose-600 ring-rose-600/10",
  },
];

const HIGHLIGHTS = [
  {
    icon: Globe2,
    title: "Bangla & English Ready",
    bn: "বাংলা ও ইংরেজি দুটোই",
    description:
      "Type product names, customer details, and shop info in Bangla or English—built for local businesses.",
  },
  {
    icon: Printer,
    title: "Print & Download Receipts",
    bn: "রসিদ প্রিন্ট ও ডাউনলোড",
    description:
      "Generate clean thermal receipts and downloadable PDF invoices branded with your shop details.",
  },
  {
    icon: HandCoins,
    title: "Easy Due Collection",
    bn: "বাকি টাকা আদায় (Due)",
    description:
      "Track partial payments, commitment dates, and full payment history with one-click due collection.",
  },
  {
    icon: Store,
    title: "Any Product, Any Business",
    bn: "যেকোনো পণ্যের জন্য",
    description:
      "From CCTV & electronics to fashion, pharmacy, or grocery—flexible enough for every storefront.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
              <Store className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-slate-900">
                HisabBox
              </span>
              <span className="block text-[10px] font-medium text-slate-500">
                Multi-Shop Business OS
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-indigo-600">
              Features
            </a>
            <a href="#receipts" className="transition hover:text-indigo-600">
              Receipts & Due
            </a>
            <a href="#multi-shop" className="transition hover:text-indigo-600">
              Multi-Shop
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-600"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:22px_22px] opacity-60" />
        <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          {/* Left Copy */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>বাংলা ও ইংরেজিতে সহজ ব্যবসা পরিচালনা</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              One simple POS for{" "}
              <span className="text-indigo-600">every shop</span>, every
              product, and every team.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Manage categories, products, fast billing, due payments, receipts,
              and sales statistics in one workspace. Create your own shop, add
              staff, or join an existing shop in seconds with a join code.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.99]"
              >
                <Store className="h-4 w-4" />
                Create Your Shop Free
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
              >
                <KeyRound className="h-4 w-4 text-slate-500" />
                Join with Shop Code
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Bangla & English support
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Print & PDF receipts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Due payment tracking
              </span>
            </div>
          </div>

          {/* Right Live Preview Mockup Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-200/60">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
                    HB
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Dhaka Tech Store
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Active Workspace • Code: SHOP-84K
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-600/20">
                  OWNER
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-100">
                  <p className="text-[11px] font-medium text-slate-500">
                    Today&apos;s Sales
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900">
                    BDT 24,500
                  </p>
                </div>
                <div className="rounded-2xl bg-amber-50/70 p-3.5 ring-1 ring-amber-200/60">
                  <p className="text-[11px] font-medium text-amber-800">
                    Pending Due
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-amber-900">
                    BDT 3,200
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    INV-1042 • Rahim Electronics
                  </span>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Paid
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Thermal Receipt & PDF ready</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-indigo-600">
                    <Download className="h-3 w-3" /> PDF
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-800">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Users className="h-3.5 w-3.5" />3 Active Staff Members
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
                  1 Join Request
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Highlights Strip */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-indigo-200 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-[11px] font-medium text-indigo-600">
                  {item.bn}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features Grid (All Dashboard Tabs) */}
      <section
        id="features"
        className="border-y border-slate-200/80 bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Complete Toolkit
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Everything inside your shop dashboard
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Built around six simple tabs so you and your team can run daily
              operations without training headaches.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group rounded-2xl border border-slate-200/80 bg-slate-50/40 p-6 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:shadow-md"
                >
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset ${feat.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {feat.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-400">
                    {feat.bn}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dedicated Receipt & Due Collection Section */}
      <section
        id="receipts"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 sm:py-20"
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/20">
              <ReceiptText className="h-3.5 w-3.5" />
              Print, Download & Due Tracking
            </span>

            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Clean thermal receipts & effortless due collection
            </h2>

            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Every invoice automatically pulls your shop name, address, phone,
              and custom footer message. Show itemized warranties, quantities
              (`QTY/KG/Ltr`), discounts, paid amounts, and remaining dues—ready to
              print or download as a crisp PDF in one click.
            </p>

            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>One-Click PDF & Print:</strong> Share receipts via
                  WhatsApp or print directly for walk-in customers.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Built-in Warranty Details:</strong> Clearly display
                  warranty months under each product line.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Full Due Management:</strong> Record partial payments
                  at checkout and collect remaining balances anytime with full
                  payment history.
                </span>
              </li>
            </ul>
          </div>

          {/* Right Live Receipt Preview Card */}
          <div className="flex justify-center lg:col-span-6">
            <div className="w-full max-w-sm rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-200/70">
              <div className="mb-5 rounded-xl bg-slate-950 py-2.5 text-center text-xs font-bold text-white shadow-xs">
                Download Receipt PDF
              </div>

              <div className="text-center">
                <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                  PURE LAND
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  House: 12, Road: 4, Mohammadpur, Dhaka
                  <br />
                  Phone: +8801641994962
                </p>
              </div>

              <div className="mt-4 border-y border-dashed border-slate-300 py-2 text-[11px]">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>Inv: INV-202612-18-FCT7UC</span>
                  <span className="font-normal text-slate-500">
                    12/18/2026
                  </span>
                </div>
              </div>

              <div className="space-y-1 border-b border-dashed border-slate-300 py-2.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <span className="font-bold text-slate-800">Akib Alamgir</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Served By:</span>
                  <span className="text-slate-700">Hossain IT</span>
                </div>
              </div>

              <div className="py-2.5 text-[11px]">
                <div className="flex justify-between border-b border-slate-200 pb-1.5 text-[10px] font-bold uppercase text-slate-900">
                  <span>Item</span>
                  <span>Qty/KG/Ltr</span>
                  <span>Total</span>
                </div>

                <div className="divide-y divide-slate-100">
                  <div className="py-2">
                    <div className="flex justify-between font-semibold text-slate-800">
                      <span>AA Alkaline Batteries</span>
                      <span>1</span>
                      <span>65</span>
                    </div>
                    <p className="text-[10px] italic text-slate-400">
                      Warranty: 4 Month(s)
                    </p>
                  </div>
                  <div className="py-2">
                    <div className="flex justify-between font-semibold text-slate-800">
                      <span>Dahua HAC-T1A21P</span>
                      <span>3</span>
                      <span>4,800</span>
                    </div>
                    <p className="text-[10px] italic text-slate-400">
                      Warranty: 6 Month(s)
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-1 border-t border-dashed border-slate-300 pt-2.5 text-[11px]">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>BDT 4,865</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Discount:</span>
                  <span>- BDT 65</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold text-slate-900">
                  <span>Total Amount:</span>
                  <span>BDT 4,800</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Paid Amount:</span>
                  <span>BDT 2,977</span>
                </div>
                <div className="flex justify-between font-extrabold text-amber-700">
                  <span>Due Amount:</span>
                  <span>BDT 1,823</span>
                </div>
              </div>

              <div className="mt-4 border-t border-dashed border-slate-300 pt-3 text-center">
                <p className="text-xs font-bold text-slate-900">
                  Thank you for your purchase!
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  Developed by Hossain Rabbi (hossainrabbi.vercel.app)
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Shop & Team Collaboration Section */}
      <section
        id="multi-shop"
        className="border-t border-slate-200/80 bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Card 1: Create a Shop */}
            <div className="rounded-3xl border border-indigo-200/80 bg-indigo-50/20 p-8 shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
                <Store className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-2xl font-bold text-slate-900">
                Create your own shop
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Set up your storefront in seconds, configure your receipt footer
                and contact info, and invite staff using your unique shop join
                code.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs font-medium text-slate-700">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-600" />
                  Full Owner control over roles, salaries, and settings
                </li>
                <li className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-indigo-600" />
                  Approve or reject staff join requests anytime
                </li>
                <li className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-indigo-600" />
                  Separate, isolated data for each shop you own
                </li>
              </ul>
            </div>

            {/* Card 2: Join as a Member */}
            <div className="rounded-3xl border border-emerald-200/80 bg-emerald-50/20 p-8 shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                <KeyRound className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-2xl font-bold text-slate-900">
                Join a shop as a member
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Working with a team? Enter your shop&apos;s join code from your
                Workspace Hub, wait for owner approval, and jump straight into
                the POS terminal.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs font-medium text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Quick join-code request right from your account
                </li>
                <li className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-emerald-600" />
                  Create sales, print receipts, and collect dues cleanly
                </li>
                <li className="flex items-center gap-2">
                  <ReceiptText className="h-4 w-4 text-emerald-600" />
                  Switch seamlessly between multiple shops you belong to
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-6 py-14 text-center text-white shadow-xl sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />

          <div className="relative mx-auto max-w-2xl space-y-5">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to modernize your shop with HisabBox?
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Print receipts, download PDFs, track due payments, and manage your
              entire team in Bangla or English—all from one clean workspace.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-indigo-50"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                Sign In to Workspace
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer with Developer Link */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <Store className="h-4 w-4 text-indigo-600" />
            <span>HisabBox</span>
          </div>

          <p>© {new Date().getFullYear()} HisabBox. Built for modern shops.</p>

          <a
            href="https://hossainrabbi.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-slate-700 transition hover:text-indigo-600"
          >
            Developed by Hossain Rabbi
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </footer>
    </div>
  );
}