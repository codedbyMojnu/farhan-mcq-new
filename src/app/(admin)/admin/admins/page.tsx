"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import {
  adminManagementApi,
  type AdminPermissions,
  type ManagedAdmin,
} from "@/features/admin-management/services/admin-management.api";

const DEFAULT: AdminPermissions = { create: true, update: true, delete: true };

export default function AdminsPage() {
  const { isSuperAdmin } = useAuth();
  const [admins, setAdmins] = useState<ManagedAdmin[]>([]);
  const [mobile, setMobile] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [perms, setPerms] = useState<AdminPermissions>(DEFAULT);
  const [busy, setBusy] = useState(false);

  const load = () => adminManagementApi.list().then(setAdmins).catch((e) => toast.error(e.message));
  useEffect(() => { if (isSuperAdmin) void load(); }, [isSuperAdmin]);

  if (!isSuperAdmin) {
    return <div className="p-6"><Card><CardContent className="py-10 text-center">Only super admin can view this page.</CardContent></Card></div>;
  }

  const create = async () => {
    setBusy(true);
    try {
      await adminManagementApi.create({ mobile, name, password, permissions: perms });
      toast.success("Admin created");
      setMobile(""); setName(""); setPassword("");
      await load();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };

  const toggleBlock = async (a: ManagedAdmin) => {
    try {
      await adminManagementApi.update(a.id, { isBlocked: !a.isBlocked });
      toast.success(a.isBlocked ? "Admin unblocked" : "Admin blocked");
      await load();
    } catch (e) { toast.error((e as Error).message); }
  };

  const setPermission = async (a: ManagedAdmin, key: keyof AdminPermissions, value: boolean) => {
    try {
      const next = { ...a.adminPermissions, [key]: value };
      await adminManagementApi.update(a.id, { permissions: next });
      setAdmins((list) => list.map((x) => (x.id === a.id ? { ...x, adminPermissions: next } : x)));
      toast.success("Permission updated");
    } catch (e) { toast.error((e as Error).message); }
  };

  const changePassword = async (a: ManagedAdmin) => {
    const next = window.prompt(a.mobile + " - new password (min 6 chars)");
    if (!next) return;
    try {
      await adminManagementApi.password(a.id, next);
      toast.success("Password updated");
    } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">Admin management</h1>

      <Card>
        <CardContent className="grid gap-3 py-5 md:grid-cols-4">
          <Input placeholder="Mobile (11 digits)" value={mobile} onChange={(e) => setMobile(e.target.value)} />
          <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button disabled={busy} onClick={() => void create()}>Create admin</Button>
          <div className="flex flex-wrap gap-4 md:col-span-4">
            {(["create", "update", "delete"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={perms[k]} onChange={(e) => setPerms({ ...perms, [k]: e.target.checked })} />
                {k}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {admins.map((a) => (
          <Card key={a.id} className={a.isBlocked ? "border-red-400/60" : ""}>
            <CardContent className="flex flex-wrap items-center gap-4 py-4">
              <div className="min-w-40">
                <p className="font-semibold">{a.name || "Admin"}</p>
                <p className="text-xs text-muted-foreground">{a.mobile} · {a.role}</p>
              </div>
              <div className="flex gap-3">
                {(["create", "update", "delete"] as const).map((k) => (
                  <label key={k} className="flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      disabled={a.role === "SUPER_ADMIN" || a.isBlocked}
                      checked={a.adminPermissions[k]}
                      onChange={(e) => void setPermission(a, k, e.target.checked)}
                    />
                    {k}
                  </label>
                ))}
              </div>
              <div className="ml-auto flex gap-2">
                {a.role !== "SUPER_ADMIN" && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => void changePassword(a)}>Password</Button>
                    <Button size="sm" variant={a.isBlocked ? "default" : "destructive"} onClick={() => void toggleBlock(a)}>
                      {a.isBlocked ? "Unblock" : "Block"}
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
