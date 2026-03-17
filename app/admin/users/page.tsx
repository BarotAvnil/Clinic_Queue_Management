"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import {
  type Column,
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown, Building2, Users2, Calendar, Activity } from "lucide-react";
import * as React from "react";

// --- SHADCN BLOCK START: Data Table Column Header ---
type DataTableColumnHeaderProps<TData, TValue> = {
  column: Column<TData, TValue>;
  title: string;
};

const DataTableColumnHeader = <TData, TValue>({
  column,
  title,
}: DataTableColumnHeaderProps<TData, TValue>) => {
  const canSort = column.getCanSort();
  const sorted = column.getIsSorted();

  if (!canSort) {
    return (
      <span className="flex h-8 items-center text-xs font-medium text-foreground sm:text-sm">
        {title}
      </span>
    );
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="flex h-8 items-center gap-2 px-0 text-xs font-medium text-foreground sm:text-sm"
      onClick={() => column.toggleSorting(sorted === "asc")}
    >
      <span>{title}</span>
      {sorted === "desc" ? (
        <ArrowDown className="h-3 w-3 sm:h-4 sm:w-4" />
      ) : sorted === "asc" ? (
        <ArrowUp className="h-3 w-3 sm:h-4 sm:w-4" />
      ) : (
        <ChevronsUpDown className="h-3 w-3 opacity-50 sm:h-4 sm:w-4" />
      )}
    </Button>
  );
};
// --- SHADCN BLOCK END ---

type UseDataTableOptions<TData> = {
  data: Array<TData>;
  columns: Array<ColumnDef<TData, unknown>>;
  getRowId?: (row: TData) => string;
  initialSorting?: SortingState;
};

export function useDataTable<TData>(options: UseDataTableOptions<TData>) {
  const { data, columns, getRowId, initialSorting = [] } = options;
  const [sorting, setSorting] = React.useState<SortingState>(initialSorting);

  const table = useReactTable({
    data,
    columns,
    getRowId,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return { table, sorting, setSorting };
}

export default function AdminUsers() {
  const [data, setData] = useState<any[]>([]);
  const [clinicData, setClinicData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [clinicLoading, setClinicLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "", phone: "" });
  const [editId, setEditId] = useState<any>(null);
  const router = useRouter();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token || token === "undefined" || token === "null") {
        localStorage.removeItem("token");
        return router.push("/login");
      }
      const res = await fetch("https://cmsback.sampaarsh.cloud/admin/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (res.ok) {
        const list = json.data || json.result || json || [];
        setData(Array.isArray(list) ? list : []);
      } else {
        window.alert(json.error || "Failed to fetch users");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
    setLoading(false);
  };

  const fetchClinic = async () => {
    setClinicLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("https://cmsback.sampaarsh.cloud/admin/clinic", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (res.ok) {
        setClinicData(json.data || json.result || json || {});
      }
    } catch (e) {
      console.error("Failed to fetch clinic data", e);
    }
    setClinicLoading(false);
  };

  useEffect(() => {
    fetchUsers();
    fetchClinic();
  }, [router]);

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCreate = async (e: any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("https://cmsback.sampaarsh.cloud/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setOpenCreate(false);
        setFormData({ name: "", email: "", password: "", role: "", phone: "" });
        fetchUsers();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to create");
      }
    } catch (e) {
      console.error(e);
      window.alert("Something went wrong. Try again.");
    }
  };

  const openEditDialog = (item: any) => {
    setEditId(item.id);
    setFormData({ 
      name: item.name || "", 
      email: item.email || "", 
      password: "", 
      role: item.role || "", 
      phone: item.phone || "" 
    });
    setOpenEdit(true);
  };

  const handleEdit = async (e: any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/admin/users/${editId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setOpenEdit(false);
        fetchUsers();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to update");
      }
    } catch (e) {
      console.error(e);
      window.alert("Something went wrong. Try again.");
    }
  };

  const handleDelete = async (id: any) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchUsers();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to delete");
      }
    } catch (e) {
      console.error(e);
      window.alert("Something went wrong. Try again.");
    }
  };

  // Define table columns
  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "id",
      header: ({ column }) => <DataTableColumnHeader column={column} title="ID" />,
      cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.getValue("id")}</span>,
      enableSorting: true,
    },
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
      cell: ({ row }) => <div className="font-medium whitespace-nowrap">{row.getValue("name")}</div>,
      enableSorting: true,
    },
    {
      accessorKey: "email",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
      cell: ({ row }) => <span className="text-sm text-muted-foreground whitespace-nowrap">{row.getValue("email")}</span>,
      enableSorting: true,
    },
    {
      accessorKey: "role",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
      cell: ({ row }) => {
        const role = row.getValue("role") as string;
        let variant: "default" | "secondary" | "destructive" | "outline" = "outline";
        if (role === "admin") variant = "default";
        if (role === "doctor") variant = "secondary";
        if (role === "patient") variant = "outline";
        return (
          <Badge variant={variant} className="capitalize whitespace-nowrap">
            {role}
          </Badge>
        );
      },
      enableSorting: true,
    },
    {
      accessorKey: "phone",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Phone" />,
      cell: ({ row }) => <span className="text-sm whitespace-nowrap tabular-nums">{row.getValue("phone") || "N/A"}</span>,
      enableSorting: false,
    },
    {
      id: "actions",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Actions" />,
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="flex gap-2 whitespace-nowrap">
            <Button variant="outline" size="sm" onClick={() => openEditDialog(item)}>Edit</Button>
            <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}>Delete</Button>
          </div>
        );
      },
      enableSorting: false,
    },
  ];

  const { table } = useDataTable({
    data: data,
    columns,
    getRowId: (row) => row.id?.toString(),
  });

  return (
    <div>
      <Navbar />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl pb-24">
        
        {/* CLINIC INFO SECTION */}
        <div className="mb-8 mt-4">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Clinic Dashboard</h2>
          {clinicLoading ? (
            <div className="p-4 text-sm text-muted-foreground w-full rounded-lg border bg-card shadow-sm h-32 flex items-center justify-center">Loading clinic info...</div>
          ) : clinicData ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="p-6 border shadow-sm flex flex-col gap-1">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Building2 className="w-4 h-4" />
                  <span className="text-sm font-medium">Clinic Name</span>
                </div>
                <div className="text-2xl font-bold">{clinicData.name || "N/A"}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  Code: <Badge variant="secondary" className="px-1 text-[10px]">{clinicData.code || "N/A"}</Badge>
                </div>
              </Card>
              <Card className="p-6 border shadow-sm flex flex-col gap-1">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Users2 className="w-4 h-4" />
                  <span className="text-sm font-medium">Total Staff</span>
                </div>
                <div className="text-2xl font-bold">{clinicData.userCount || 0}</div>
                <p className="text-xs text-muted-foreground">Registered users</p>
              </Card>
              <Card className="p-6 border shadow-sm flex flex-col gap-1">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">Total Appointments</span>
                </div>
                <div className="text-2xl font-bold">{clinicData.appointmentCount || 0}</div>
                <p className="text-xs text-muted-foreground">Historical total</p>
              </Card>
              <Card className="p-6 border shadow-sm flex flex-col gap-1">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Activity className="w-4 h-4" />
                  <span className="text-sm font-medium">Current Queue</span>
                </div>
                <div className="text-2xl font-bold">{clinicData.queueCount || 0}</div>
                <p className="text-xs text-muted-foreground">Patients waiting today</p>
              </Card>
            </div>
          ) : null}
        </div>

        {/* USERS SECTION (CREATE + LIST) */}
        <div className="mt-12 mb-6 text-left flex justify-between items-end border-b pb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Staff Management</h2>
            <p className="mt-1 text-muted-foreground">
              Manage all users across your clinic including doctors, patients, and receptionists.
            </p>
          </div>
          <Dialog open={openCreate} onOpenChange={setOpenCreate}>
            <DialogTrigger asChild>
              <Button>Create User</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create User</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="flex flex-col gap-4 mt-4">
                <Input name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
                <Input name="email" type="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
                <Input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
                <Input name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} />
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium">Select Role:</p>
                  {["doctor", "receptionist", "patient", "admin"].map((r) => (
                    <label key={r} className="flex items-center gap-2 cursor-pointer text-sm capitalize">
                      <input
                        type="radio"
                        name="role"
                        value={r}
                        checked={formData.role === r}
                        onChange={handleChange}
                        required
                      />
                      {r}
                    </label>
                  ))}
                </div>
                <Button type="submit">Create User</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* -- BEAUTIFUL SHADCN DATATABLE INTEGRATION -- */}
        <div className="w-full overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">Loading users...</div>
          ) : (
            <ScrollArea className="w-full whitespace-nowrap">
              <div className="min-w-[800px]">
                <Table className="table-fixed border-separate border-spacing-0 [&_tr:not(:last-child)_td]:border-b">
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow
                        key={headerGroup.id}
                        className="hover:bg-transparent"
                      >
                        {headerGroup.headers.map((header) => {
                          return (
                            <TableHead
                              key={header.id}
                              colSpan={header.colSpan}
                              className="relative h-12 border-y border-border bg-muted/50 px-3 text-left text-xs font-medium select-none first:border-l first:pl-3 last:border-r last:pr-3 sm:px-4 sm:text-sm sm:first:pl-5 sm:last:pr-5"
                            >
                              {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                  )}
                            </TableHead>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows?.length ? (
                      table.getRowModel().rows.map((row) => (
                        <TableRow
                          key={row.id}
                          data-state={row.getIsSelected() && "selected"}
                          className="border-0 hover:bg-muted/50"
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell
                              key={cell.id}
                              className="px-3 py-2 text-xs first:pl-3 last:pr-3 sm:px-4 sm:py-3 sm:text-sm sm:first:pl-5 sm:last:pr-5"
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow className="border-0">
                        <TableCell
                          colSpan={columns.length}
                          className="h-24 px-4 text-center text-sm text-muted-foreground"
                        >
                          No results.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          )}
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground sm:hidden">
          ← Swipe to see more →
        </p>

        <Dialog open={openEdit} onOpenChange={setOpenEdit}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEdit} className="flex flex-col gap-4 mt-4">
              <Input name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
              <Input name="email" type="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
              <Input name="password" type="password" placeholder="New Password (optional)" value={formData.password} onChange={handleChange} />
              <Input name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} />
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">Role:</p>
                {["doctor", "receptionist", "patient", "admin"].map((r) => (
                  <label key={r} className="flex items-center gap-2 cursor-pointer text-sm capitalize">
                    <input
                      type="radio"
                      name="role"
                      value={r}
                      checked={formData.role === r}
                      onChange={handleChange}
                      required
                    />
                    {r}
                  </label>
                ))}
              </div>
              <Button type="submit">Update User</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
