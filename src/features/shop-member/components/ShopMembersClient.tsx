"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Users,
  Plus,
  Edit3,
  CheckCircle2,
  X,
  Power,
  Trash2,
  AlertCircle,
  Shield,
  Clock,
} from "lucide-react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import type { ShopMember, ShopMemberStatus } from "../shop-member.type";
import {
  addShopMemberSchema,
  updateShopMemberSchema,
  type AddShopMemberFormData,
  type AddShopMemberInput,
  type UpdateShopMemberFormData,
  type UpdateShopMemberInput,
} from "../shop-member.validation";
import {
  addShopMember,
  deactivateShopMember,
  fetchShopMembers,
  removeShopMember,
  updateShopMember,
} from "../shop-member.service";

const STATUS_BADGE: Record<ShopMemberStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  PENDING_REQUEST: "bg-amber-50 text-amber-700",
  PENDING_INVITE: "bg-indigo-50 text-indigo-700",
  SUSPENDED: "bg-rose-50 text-rose-700",
};

const ROLE_BADGE: Record<string, string> = {
  OWNER: "bg-slate-900 text-white",
  ADMIN: "bg-indigo-100 text-indigo-700",
  MEMBER: "bg-slate-100 text-slate-700",
};

export default function ShopMembersClient() {
  const router = useRouter();
  const [activeShopId, setActiveShopId] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem("activeShopId") : null,
  );
  const [members, setMembers] = useState<ShopMember[]>([]);
  const [statusFilter, setStatusFilter] = useState<ShopMemberStatus | "ALL">("ALL");
  const [isLoading, setIsLoading] = useState(true);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  const [editingMember, setEditingMember] = useState<ShopMember | null>(null);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const addForm = useForm<AddShopMemberInput, any, AddShopMemberFormData>({
    resolver: zodResolver(addShopMemberSchema),
    defaultValues: {
      email: "",
      role: "MEMBER",
      designation: "",
      salary: undefined,
      joiningDate: "",
      activateImmediately: true,
    },
  });

  const editForm = useForm<UpdateShopMemberInput, any, UpdateShopMemberFormData>({
    resolver: zodResolver(updateShopMemberSchema),
  });

  useEffect(() => {
    const syncShopId = () => {
      const currentShopId = localStorage.getItem("activeShopId");
      if (!currentShopId) {
        router.replace("/me");
        return;
      }
      setActiveShopId(currentShopId);
    };

    syncShopId();
    window.addEventListener("storage", syncShopId);
    window.addEventListener("active-shop-changed", syncShopId);
    return () => {
      window.removeEventListener("storage", syncShopId);
      window.removeEventListener("active-shop-changed", syncShopId);
    };
  }, [router]);

  const handleApiError = useCallback(
    (error: any, fallback: string) => {
      const status = error?.response?.status;
      const message = error?.response?.data?.message || error?.message || fallback;

      if (status === 403 && typeof window !== "undefined") {
        localStorage.removeItem("activeShopId");
        toast.error(message || "No active access to this shop");
        router.replace("/me");
        return;
      }

      toast.error(message);
    },
    [router],
  );

  const loadMembers = useCallback(async () => {
    if (!activeShopId) return;
    try {
      setIsLoading(true);
      const res = await fetchShopMembers(
        statusFilter === "ALL" ? undefined : statusFilter,
      );
      setMembers(res?.data || []);
    } catch (error: any) {
      handleApiError(error, "Failed to load shop members");
    } finally {
      setIsLoading(false);
    }
  }, [activeShopId, statusFilter, handleApiError]);

  useEffect(() => {
    if (activeShopId) {
      loadMembers();
    }
  }, [activeShopId, loadMembers]);

  const onAddSubmit = async (data: AddShopMemberFormData) => {
    setIsSubmittingAdd(true);
    try {
      const res = await addShopMember({
        email: data.email,
        role: data.role,
        designation: data.designation || undefined,
        salary: data.salary,
        joiningDate: data.joiningDate || undefined,
        activateImmediately: data.activateImmediately,
      });
      toast.success(res?.message || "Member added successfully");
      setIsAddOpen(false);
      addForm.reset();
      loadMembers();
    } catch (error: any) {
      handleApiError(error, "Failed to add member");
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const openEditModal = (member: ShopMember) => {
    setEditingMember(member);
    editForm.reset({
      role: member.role === "OWNER" ? "ADMIN" : member.role,
      status: member.status,
      designation: member.designation || "",
      salary: member.salary,
      joiningDate: member.joiningDate ? member.joiningDate.slice(0, 10) : "",
    });
  };

  const onEditSubmit = async (data: UpdateShopMemberFormData) => {
    if (!editingMember) return;
    setIsSubmittingEdit(true);
    try {
      const res = await updateShopMember(editingMember._id, {
        role: data.role,
        status: data.status,
        designation: data.designation === "" ? null : data.designation,
        salary: data.salary === undefined ? null : data.salary,
        joiningDate: data.joiningDate === "" ? null : data.joiningDate,
      });
      toast.success(res?.message || "Member updated successfully");
      setEditingMember(null);
      loadMembers();
    } catch (error: any) {
      handleApiError(error, "Failed to update member");
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleApprove = async (member: ShopMember) => {
    try {
      await updateShopMember(member._id, { status: "ACTIVE" });
      toast.success(`${member.userId?.name || "Member"} approved`);
      loadMembers();
    } catch (error: any) {
      handleApiError(error, "Failed to approve member");
    }
  };

  const handleDeactivate = async (member: ShopMember) => {
    try {
      await deactivateShopMember(member._id);
      toast.success(`${member.userId?.name || "Member"} suspended`);
      loadMembers();
    } catch (error: any) {
      handleApiError(error, "Failed to deactivate member");
    }
  };

  const handleRemove = async (member: ShopMember) => {
    if (!window.confirm(`Remove ${member.userId?.name || "this member"} from the shop?`)) {
      return;
    }
    try {
      await removeShopMember(member._id);
      toast.success("Member removed successfully");
      loadMembers();
    } catch (error: any) {
      handleApiError(error, "Failed to remove member");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" /> Shop Members
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage staff, roles, pending join requests, and access for this shop.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 bg-[#0B132B] hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          ["ALL", "ACTIVE", "PENDING_REQUEST", "PENDING_INVITE", "SUSPENDED"] as const
        ).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              statusFilter === status
                ? "bg-indigo-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {status.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
            <p className="text-xs font-semibold text-slate-400">
              Loading shop members...
            </p>
          </div>
        ) : members.length === 0 ? (
          <div className="text-center py-16 space-y-2">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No members found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Member</th>
                  <th className="py-3.5 px-6">Role</th>
                  <th className="py-3.5 px-6">Designation</th>
                  <th className="py-3.5 px-6">Salary</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {members.map((member) => {
                  const isOwner = member.role === "OWNER";
                  return (
                    <tr key={member._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-900">
                          {member.userId?.name || "Unknown User"}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {member.userId?.email}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold ${ROLE_BADGE[member.role] || ROLE_BADGE.MEMBER}`}
                        >
                          <Shield className="w-3 h-3" /> {member.role}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        {member.designation || "—"}
                      </td>
                      <td className="py-4 px-6 text-slate-700 font-medium">
                        {member.salary !== undefined ? `৳${member.salary}` : "—"}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold ${STATUS_BADGE[member.status]}`}
                        >
                          {member.status === "ACTIVE" ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {member.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        {!isOwner && member.status === "PENDING_REQUEST" && (
                          <button
                            type="button"
                            onClick={() => handleApprove(member)}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold transition cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        {!isOwner && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(member)}
                              title="Edit Member"
                              className="p-1.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 rounded-lg transition cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {member.status !== "SUSPENDED" && (
                              <button
                                type="button"
                                onClick={() => handleDeactivate(member)}
                                title="Suspend Member"
                                className="p-1.5 bg-slate-100 hover:bg-amber-50 hover:text-amber-600 text-slate-600 rounded-lg transition cursor-pointer"
                              >
                                <Power className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemove(member)}
                              title="Remove Member"
                              className="p-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 rounded-lg transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs px-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-900 text-base">Add Shop Member</h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={addForm.handleSubmit(onAddSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  User Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  {...addForm.register("email")}
                  placeholder="staff@example.com"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900"
                />
                {addForm.formState.errors.email && (
                  <p className="text-xs text-rose-600 mt-1">
                    {addForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Role
                  </label>
                  <select
                    {...addForm.register("role")}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900"
                  >
                    <option value="MEMBER">MEMBER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Salary (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    {...addForm.register("salary")}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Designation
                </label>
                <input
                  type="text"
                  {...addForm.register("designation")}
                  placeholder="e.g., Cashier, Manager"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <div className="w-32">
                  <LoadingButton
                    type="submit"
                    isLoading={isSubmittingAdd}
                    loadingText="Saving..."
                  >
                    Add Member
                  </LoadingButton>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs px-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-900 text-base">
                Edit {editingMember.userId?.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Role
                  </label>
                  <select
                    {...editForm.register("role")}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900"
                  >
                    <option value="MEMBER">MEMBER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    {...editForm.register("status")}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PENDING_INVITE">PENDING INVITE</option>
                    <option value="PENDING_REQUEST">PENDING REQUEST</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    {...editForm.register("designation")}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Salary (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    {...editForm.register("salary")}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <div className="w-32">
                  <LoadingButton
                    type="submit"
                    isLoading={isSubmittingEdit}
                    loadingText="Updating..."
                  >
                    Save Changes
                  </LoadingButton>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}