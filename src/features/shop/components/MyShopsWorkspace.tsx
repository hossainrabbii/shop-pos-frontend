"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Check,
  Clock,
  Copy,
  Info,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { fetchMyShops } from "../shop.service";
import type { MyShopMembership, ShopMemberStatus } from "../shop.type";
import CreateShopModal from "./CreateShopModal";
import JoinShopModal from "./JoinShopModal";
import { toast } from "sonner";

const STATUS_BADGE: Record<
  ShopMemberStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  ACTIVE: {
    label: "Active",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },
  PENDING_REQUEST: {
    label: "Approval Pending",
    dotClass: "bg-amber-500 animate-pulse",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-600/20",
  },
  PENDING_INVITE: {
    label: "Invited",
    dotClass: "bg-blue-500",
    badgeClass: "bg-blue-50 text-blue-700 ring-blue-600/20",
  },
  SUSPENDED: {
    label: "Suspended",
    dotClass: "bg-rose-500",
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-600/20",
  },
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "SP";

export default function MyShopsWorkspace() {
  const router = useRouter();
  const [memberships, setMemberships] = useState<MyShopMembership[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const loadShops = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchMyShops();
      setMemberships(response.data ?? []);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      if (status === 401) {
        router.replace("/login");
        return;
      }
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to load your shops";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadShops();
  }, [loadShops]);

  const ownedShops = memberships.filter((m) => m.role === "OWNER");
  const joinedShops = memberships.filter((m) => m.role !== "OWNER");

  const handleSelectShop = (shopId: string) => {
    localStorage.setItem("activeShopId", shopId);
    window.dispatchEvent(new Event("active-shop-changed"));
    router.push("/dashboard");
  };

  const handleCopyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.dispatchEvent(new Event("active-shop-changed"));
    toast.success("Logged out successfully");
    router.replace("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Hero / Workspace Header */}
      <div className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-60" />
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/80 px-3 py-1 text-xs font-medium text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Workspace Hub</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              My Workspaces
            </h1>
            <p className="max-w-xl text-sm text-slate-600 sm:text-base">
              Launch a shop&apos;s POS terminal, spin up a new storefront, or
              collaborate with an existing team using a join code.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsJoinOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99] cursor-pointer"
            >
              <KeyRound className="h-4 w-4 text-slate-500" />
              Join a Shop
            </button>

            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.99] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Create New Shop
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm font-semibold text-rose-700 shadow-2xs transition hover:border-rose-300 hover:bg-rose-100/80 active:scale-[0.99] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {error && (
          <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700 shadow-xs">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadShops}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100/60"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-10">
            {[1, 2].map((section) => (
              <div key={section} className="space-y-4">
                <div className="h-6 w-44 animate-pulse rounded-lg bg-slate-200" />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map((card) => (
                    <div
                      key={card}
                      className="h-52 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-slate-200" />
                        <div className="space-y-2">
                          <div className="h-4 w-32 rounded bg-slate-200" />
                          <div className="h-3 w-20 rounded bg-slate-100" />
                        </div>
                      </div>
                      <div className="mt-6 h-10 rounded-xl bg-slate-100" />
                      <div className="mt-5 h-10 rounded-xl bg-slate-200" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Section 1: Owned Shops */}
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                    <Store className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      My Owned Shops
                    </h2>
                    <p className="text-xs text-slate-500">
                      Storefronts you created and manage as owner
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-slate-200/70 px-3 py-1 text-xs font-semibold text-slate-700">
                  {ownedShops.length}{" "}
                  {ownedShops.length === 1 ? "Shop" : "Shops"}
                </span>
              </div>

              {/* Instruction Callout: How to Create & Add Staff */}
              <div className="flex flex-col gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-xs text-indigo-900 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <p className="leading-relaxed">
                    <span className="font-semibold">How it works:</span> Click{" "}
                    <span className="font-semibold">Create New Shop</span> to
                    start your storefront. Share your shop&apos;s{" "}
                    <span className="font-semibold">Join Code</span> with staff,
                    or open the dashboard &rarr;{" "}
                    <span className="font-semibold">Shop Members</span> to add
                    them directly by <span className="font-semibold">email</span>{" "}
                    and approve join requests.
                  </p>
                </div>
              </div>

              {ownedShops.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-2xs">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    No shops created yet
                  </h3>
                  <p className="mt-1 max-w-sm text-sm text-slate-500">
                    Set up your first shop to start tracking inventory, billing
                    customers, and inviting staff.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(true)}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Create Your First Shop
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {ownedShops.map((item) => (
                    <div
                      key={item.membershipId}
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                    >
                      <div>
                        {/* Card Top */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-xs">
                              {getInitials(item.shop.name)}
                            </div>
                            <div>
                              <h3 className="line-clamp-1 text-base font-bold text-slate-900">
                                {item.shop.name}
                              </h3>
                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                                {item.shop.city && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3 w-3 text-slate-400" />
                                    {item.shop.city}
                                  </span>
                                )}
                                {item.shop.phone && (
                                  <span className="inline-flex items-center gap-1">
                                    <Phone className="h-3 w-3 text-slate-400" />
                                    {item.shop.phone}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                            <ShieldCheck className="h-3 w-3" />
                            OWNER
                          </span>
                        </div>

                        {/* Join Code Box */}
                        <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span>Join Code</span>
                            <code className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-slate-800 ring-1 ring-slate-200">
                              {item.shop.joinCode}
                            </code>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyCode(item.shop.joinCode)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50 cursor-pointer"
                          >
                            {copiedCode === item.shop.joinCode ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span className="text-emerald-600">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectShop(item.shop._id)}
                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600 cursor-pointer"
                      >
                        <span>Open Dashboard</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Section 2: Joined & Requested Shops */}
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Joined Shops
                    </h2>
                    <p className="text-xs text-slate-500">
                      Workspaces where you collaborate as staff or admin
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-slate-200/70 px-3 py-1 text-xs font-semibold text-slate-700">
                  {joinedShops.length}{" "}
                  {joinedShops.length === 1 ? "Workspace" : "Workspaces"}
                </span>
              </div>

              {/* Instruction Callout: Two Ways to Join a Shop */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 text-xs text-emerald-950 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 ring-1 ring-emerald-200">
                    <KeyRound className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-900">
                      Option 1: Ask for the Shop Code
                    </p>
                    <p className="mt-0.5 leading-relaxed text-emerald-800/80">
                      Request the <span className="font-semibold">Join Code</span>{" "}
                      from the shop owner, click{" "}
                      <span className="font-semibold">Join a Shop</span>, and
                      wait for them to approve your request.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 ring-1 ring-emerald-200">
                    <Mail className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-900">
                      Option 2: Get Added by Email
                    </p>
                    <p className="mt-0.5 leading-relaxed text-emerald-800/80">
                      Share your registered{" "}
                      <span className="font-semibold">account email</span> with
                      the shop owner so they can add you directly from their{" "}
                      <span className="font-semibold">Shop Members</span> tab.
                    </p>
                  </div>
                </div>
              </div>

              {joinedShops.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-2xs">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <KeyRound className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    Not part of any team yet
                  </h3>
                  <p className="mt-1 max-w-sm text-sm text-slate-500">
                    Ask the shop owner for their Join Code or share your account
                    email so they can add you as a member.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsJoinOpen(true)}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50 cursor-pointer"
                  >
                    <KeyRound className="h-4 w-4 text-slate-500" />
                    Join with Shop Code
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {joinedShops.map((item) => {
                    const badge = STATUS_BADGE[item.status];
                    const isActive = item.status === "ACTIVE";

                    return (
                      <div
                        key={item.membershipId}
                        className={`group flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-xs transition-all duration-200 ${
                          isActive
                            ? "border-slate-200/90 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                            : "border-slate-200/70 bg-slate-50/40"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3.5">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-sm font-bold text-white shadow-xs">
                                {getInitials(item.shop.name)}
                              </div>
                              <div>
                                <h3 className="line-clamp-1 text-base font-bold text-slate-900">
                                  {item.shop.name}
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                  Role:{" "}
                                  <span className="font-semibold text-slate-700">
                                    {item.role}
                                  </span>
                                  {item.shop.city ? ` • ${item.shop.city}` : ""}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${badge.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${badge.dotClass}`}
                              />
                              {badge.label}
                            </span>
                          </div>
                        </div>

                        {isActive ? (
                          <button
                            type="button"
                            onClick={() => handleSelectShop(item.shop._id)}
                            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 cursor-pointer"
                          >
                            <span>Open POS</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="mt-6 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-500"
                          >
                            <Clock className="h-4 w-4 text-slate-400" />
                            <span>
                              {item.status === "PENDING_REQUEST"
                                ? "Waiting for Owner Approval"
                                : "Workspace Unavailable"}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Modals */}
      <CreateShopModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={(createdShopId) => {
          setIsCreateOpen(false);
          handleSelectShop(createdShopId);
        }}
      />

      <JoinShopModal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        onSuccess={() => {
          setIsJoinOpen(false);
          loadShops();
        }}
      />
    </div>
  );
}