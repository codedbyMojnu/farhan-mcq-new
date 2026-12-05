import { apiClient } from "@/lib/api-client";

export type AdminPermissions = { create: boolean; update: boolean; delete: boolean };
export type ManagedAdmin = {
  id: string;
  mobile: string;
  name: string | null;
  role: "ADMIN" | "SUPER_ADMIN";
  isActive: boolean;
  isBlocked: boolean;
  adminPermissions: AdminPermissions;
  createdAt: string;
};

export const adminManagementApi = {
  async list() {
    return (await apiClient.get<{ data: ManagedAdmin[] }>("/v1/admin-management/admins")).data;
  },
  async create(input: { mobile: string; name?: string; password: string; permissions?: AdminPermissions }) {
    return (await apiClient.post<{ data: ManagedAdmin }>("/v1/admin-management/admins", input)).data;
  },
  async update(id: string, input: Partial<{ name: string; permissions: AdminPermissions; isBlocked: boolean; blockedReason: string; isActive: boolean }>) {
    return (await apiClient.patch<{ data: ManagedAdmin }>(`/v1/admin-management/admins/${id}`, input)).data;
  },
  async password(id: string, password: string) {
    return apiClient.patch(`/v1/admin-management/admins/${id}/password`, { password });
  },
};

export const adminUsersApi = {
  async list(q = "") {
    return (await apiClient.get<{ data: Array<{ id: string; mobile: string; name: string | null; role: string; isBlocked: boolean }> }>(`/v1/admin-management/users?q=${encodeURIComponent(q)}`)).data;
  },
};

export const activityApi = {
  async feed(importantOnly = true, limit = 40) {
    return (await apiClient.get<{ data: any[] }>(`/v1/activity/feed?importantOnly=${importantOnly}&limit=${limit}`)).data;
  },
  async journey(userId: string, days = 7) {
    return (await apiClient.get<{ data: any }>(`/v1/activity/users/${userId}/journey?days=${days}`)).data;
  },
};
