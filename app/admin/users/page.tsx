"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Building2, Users2, Calendar, Activity } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { api, isLoggedIn, clearSession } from "@/lib/api";
import { User, ClinicInfo } from "@/lib/types";
import { useDataTable, DataTable, SortableHeader } from "@/components/data-table";

export default function AdminStaffManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [clinic, setClinic] = useState<ClinicInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [formData, setFormData] = useState({ id: 0, name: "", email: "", password: "", role: "", phone: "" });
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    if (!isLoggedIn()) {
      clearSession();
      return router.push("/login");
    }
    setLoading(true);
    const [userRes, clinicRes] = await Promise.all([
      api.get<User[]>("/admin/users"),
      api.get<ClinicInfo>("/admin/clinic")
    ]);

    if (userRes.ok) setUsers(userRes.data || []);
    if (clinicRes.ok) setClinic(clinicRes.data || null);
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const { ok } = await api.post("/admin/users", formData);
    if (ok) {
      setOpenCreate(false);
      setFormData({ id: 0, name: "", email: "", password: "", role: "", phone: "" });
      fetchData();
    } else {
      alert("Could not create user account.");
    }
  };



  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => <SortableHeader column={column} title="Staff Member" />,
      cell: ({ row }) => <div className="font-semibold">{row.getValue("name")}</div>,
    },
    {
      accessorKey: "email",
      header: ({ column }) => <SortableHeader column={column} title="Email" />,
      cell: ({ row }) => <span className="text-muted-foreground">{row.getValue("email")}</span>,
    },
    {
      accessorKey: "role",
      header: ({ column }) => <SortableHeader column={column} title="Role" />,
      cell: ({ row }) => {
        const role = row.getValue("role") as string;
        const variants: any = { admin: "default", doctor: "secondary", receptionist: "outline", patient: "outline" };
        return <Badge variant={variants[role] || "outline"} className="capitalize">{role}</Badge>;
      },
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => <span className="tabular-nums">{row.getValue("phone") || "—"}</span>,
    },

  ];

  const { table } = useDataTable({ data: users, columns });

  return (
    <div className="min-h-screen bg-slate-50/20 pb-20">
      <Navbar />
      <div className="container mx-auto px-4 max-w-6xl">
        <section className="mb-12 mt-6">
          <h2 className="text-2xl font-bold mb-6 tracking-tight">Clinic Overview</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatsCard icon={<Building2 className="w-4 h-4" />} label="Clinic name" value={clinic?.name} sub={`${clinic?.code} · System Active`} />
            <StatsCard icon={<Users2 className="w-4 h-4" />} label="Active staff" value={clinic?.userCount} sub="Registered accounts" />
            <StatsCard icon={<Calendar className="w-4 h-4" />} label="Lifetime appointments" value={clinic?.appointmentCount} sub="Total history" />
            <StatsCard icon={<Activity className="w-4 h-4" />} label="Patients today" value={clinic?.queueCount} sub="In current queue" />
          </div>
        </section>

        <section>
          <div className="flex justify-between items-end mb-6 border-b pb-4 border-slate-100">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">User Directory</h2>
              <p className="text-sm text-slate-500">Add or manage hospital staff and patient accounts.</p>
            </div>
            <Dialog open={openCreate} onOpenChange={setOpenCreate}>
              <DialogTrigger asChild>
                <Button>+ Register New User</Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Account</DialogTitle>
                </DialogHeader>
                <UserForm data={formData} update={setFormData} submit={handleCreate} btn="Create User Account" />
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="py-20 text-center text-slate-300">Loading directory...</div>
            ) : (
              <DataTable table={table} columnCount={4} emptyLabel="No users found." />
            )}
          </div>
        </section>


      </div>
    </div>
  );
}

function StatsCard({ icon, label, value, sub }: any) {
  return (
    <Card className="p-6 transition-all hover:border-slate-300">
      <div className="flex items-center gap-2 text-slate-400 mb-2">
        {icon} <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-3xl font-bold mb-1">{value || "—"}</div>
      <div className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{sub}</div>
    </Card>
  );
}

function UserForm({ data, update, submit, btn }: any) {
  const handleChange = (e: any) => update({ ...data, [e.target.name]: e.target.value });
  return (
    <form onSubmit={submit} className="space-y-4 mt-2">
      <div className="grid grid-cols-2 gap-3">
        <Input name="name" placeholder="Full Name" value={data.name} onChange={handleChange} required />
        <Input name="phone" placeholder="Phone" value={data.phone} onChange={handleChange} />
      </div>
      <Input name="email" type="email" placeholder="Email Address" value={data.email} onChange={handleChange} required />
      <Input name="password" type="password" placeholder="Password (set or change)" value={data.password} onChange={handleChange} required={!data.id} />
      <div className="space-y-2">
        <p className="text-xs font-bold text-slate-400 uppercase">Assigned Role</p>
        <div className="grid grid-cols-2 gap-2">
          {["doctor", "receptionist", "patient", "admin"].map((r) => (
            <label key={r} className={`flex items-center gap-3 p-2 rounded border cursor-pointer text-sm transition-all ${data.role === r ? "bg-slate-50 border-slate-400" : "hover:bg-slate-50/50"}`}>
              <input type="radio" name="role" value={r} checked={data.role === r} onChange={handleChange} required className="accent-slate-900" />
              <span className="capitalize">{r}</span>
            </label>
          ))}
        </div>
      </div>
      <Button type="submit" className="w-full mt-4">{btn}</Button>
    </form>
  );
}
