"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Trash2, KeyRound } from "lucide-react";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([
    { id: "usr_1", name: "Dr. Suresh Patil", email: "hod@department.edu", role: "HOD", department: "Computer Engg", status: "ACTIVE" },
    { id: "usr_2", name: "Dr. Rajesh Kulkarni", email: "tg@department.edu", role: "TG", department: "Computer Engg", status: "ACTIVE" },
    { id: "usr_3", name: "Prof. Anjali Verma", email: "faculty@department.edu", role: "FACULTY", department: "Computer Engg", status: "ACTIVE" },
    { id: "usr_4", name: "Rahul Sharma", email: "student@department.edu", role: "STUDENT", department: "Computer Engg (TE-A)", status: "ACTIVE" },
    { id: "usr_5", name: "System Administrator", email: "admin@department.edu", role: "SUPER_ADMIN", department: "IT Cell", status: "ACTIVE" },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("STUDENT");

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser = {
      id: `usr_${Date.now()}`,
      name: newName,
      email: newEmail,
      role: newRole,
      department: "Computer Engg",
      status: "ACTIVE",
    };
    setUsers([...users, newUser]);
    toast.success(`User account created for ${newName}! Default password set to 'password123'.`);
    setShowModal(false);
    setNewName("");
    setNewEmail("");
  };

  const handleToggleStatus = (id: string) => {
    setUsers(
      users.map((u) =>
        u.id === id ? { ...u, status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" } : u
      )
    );
    toast.info("User status toggled.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Administration"
        description="Section 22: Provision, configure, and manage user identities and role assignments across all 5 roles"
      >
        <Button onClick={() => setShowModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Provision New User
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Email Address</th>
                <th className="px-4 py-3">Assigned Role</th>
                <th className="px-4 py-3">Department / Batch</th>
                <th className="px-4 py-3">Account Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3 font-semibold text-xs">{u.name}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground font-mono">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-bold">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{u.department}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      u.status === "ACTIVE" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => toast.success(`Reset password link issued for ${u.email}`)}
                      >
                        <KeyRound className="h-3 w-3" />
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => handleToggleStatus(u.id)}
                      >
                        {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl">
            <h3 className="text-lg font-bold">Provision New User Account</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Section 22: Administrator creates user credentials with Argon2id password hashing
            </p>

            <form onSubmit={handleCreateUser} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Vikram Malhotra"
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Official Institutional Email</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. v.malhotra@department.edu"
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">System Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  <option value="STUDENT">Student (BLE Device Bound)</option>
                  <option value="FACULTY">Faculty (Teaching &amp; Presence)</option>
                  <option value="TG">Teacher Guardian (Cohort Management)</option>
                  <option value="HOD">Head of Department (Executive)</option>
                  <option value="SUPER_ADMIN">Super Administrator (Technical Infrastructure)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Save &amp; Provision User
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

