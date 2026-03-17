"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import { ArrowDown, ArrowUp, ChevronsUpDown, Users, Clock, PlayCircle, CheckCircle2, Monitor } from "lucide-react";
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

export default function Queue() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateQuery, setDateQuery] = useState("");
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [editId, setEditId] = useState<any>(null);
  const [currentStatus, setCurrentStatus] = useState("");
  const router = useRouter();

  // Default to today's date
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setDateQuery(today);
  }, []);

  // Auto-fetch when date is set
  useEffect(() => {
    if (dateQuery) {
      fetchList();
    }
  }, [dateQuery]);

  const fetchList = async () => {
    if (!dateQuery) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token || token === "undefined" || token === "null") {
        localStorage.removeItem("token");
        return router.push("/login");
      }
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue?date=${dateQuery}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (res.ok) {
        const list = json.data || json.result || json || [];
        setData(Array.isArray(list) ? list : []);
      } else {
        window.alert(json.error || "Failed to fetch queue");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
    setLoading(false);
  };

  const openEditDialog = (item: any) => {
    setEditId(item.id);
    setCurrentStatus(item.status);
    setSelectedStatus("");
    setOpenEdit(true);
  };

  // Valid transitions per API spec:
  // waiting -> in-progress | skipped
  // in_progress -> done
  const getValidTransitions = (status: string) => {
    if (status === "waiting") return ["in-progress", "skipped"];
    if (status === "in_progress") return ["done"];
    return [];
  };

  const handleUpdateStatus = async (e: any) => {
    e.preventDefault();
    if (!selectedStatus) return window.alert("Please select a status.");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue/${editId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: selectedStatus }),
      });
      if (res.ok) {
        setOpenEdit(false);
        fetchList();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to update status");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
  };

  const getStats = () => {
    const stats = { total: 0, waiting: 0, inProgress: 0, completed: 0 };
    data.forEach(item => {
      stats.total++;
      if (item.status === "waiting") stats.waiting++;
      else if (item.status === "in_progress") stats.inProgress++;
      else if (item.status === "done" || item.status === "skipped") stats.completed++;
    });
    return stats;
  };

  const stats = getStats();

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "tokenNumber",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Token #" />,
      cell: ({ row }) => <span className="font-bold text-lg">{row.getValue("tokenNumber")}</span>,
      enableSorting: true,
    },
    {
      accessorKey: "appointment.patient.name",
      id: "patientName", // Custom ID needed when using dot notation in accessorKey sometimes, but usually fine
      header: ({ column }) => <DataTableColumnHeader column={column} title="Patient Name" />,
      cell: ({ row }) => {
        const appointment: any = row.original.appointment;
        return <div className="font-medium whitespace-nowrap">{appointment?.patient?.name || "N/A"}</div>;
      },
      enableSorting: true,
    },
    {
      accessorKey: "appointment.patient.phone",
      id: "patientPhone",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Phone" />,
      cell: ({ row }) => {
        const appointment: any = row.original.appointment;
        return <span className="text-sm tabular-nums whitespace-nowrap">{appointment?.patient?.phone || "N/A"}</span>;
      },
      enableSorting: false,
    },
    {
      accessorKey: "appointmentId",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Appt. ID" />,
      cell: ({ row }) => <span className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">{row.getValue("appointmentId")}</span>,
      enableSorting: false,
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        let variant: "default" | "secondary" | "destructive" | "outline" = "outline";
        if (status === "waiting") variant = "secondary";
        if (status === "in_progress") variant = "default";
        if (status === "done") variant = "outline"; 
        
        return (
          <Badge variant={variant} className="uppercase whitespace-nowrap">
            {status.replace("_", " ")}
          </Badge>
        );
      },
      enableSorting: true,
    },
    {
      id: "actions",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Actions" />,
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="flex gap-2">
            {getValidTransitions(item.status).length > 0 ? (
              <Button variant="outline" size="sm" onClick={() => openEditDialog(item)}>
                Update Status
              </Button>
            ) : (
              <span className="text-xs text-muted-foreground">No actions</span>
            )}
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
    initialSorting: [{ id: "tokenNumber", desc: false }] 
  });

  return (
    <div>
      <Navbar />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl pb-24">
        
        {/* HEADER & STATISTICS */}
        <div className="mb-8 mt-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Queue Management</h1>
              <p className="text-muted-foreground mt-1">Real-time floor management for receptionist staff.</p>
            </div>
            <div className="flex gap-4 items-center">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => window.open("/tv", "_blank")}
                className="gap-2 bg-neutral-900 text-white hover:bg-neutral-800"
              >
                <Monitor className="w-4 h-4" />
                Launch TV Display
              </Button>
              <form
                onSubmit={(e) => { e.preventDefault(); fetchList(); }}
                className="flex gap-2 items-center bg-card p-2 rounded-lg border shadow-sm"
              >
                <Input
                  type="date"
                  value={dateQuery}
                  onChange={(e) => setDateQuery(e.target.value)}
                  className="w-40 border-none shadow-none focus-visible:ring-0"
                />
                <Button type="submit" size="sm">Refresh List</Button>
              </form>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <Card className="p-4 border shadow-sm flex flex-col gap-1 transition-all hover:bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Users className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">Total Queue</span>
              </div>
              <div className="text-2xl font-bold">{stats.total}</div>
            </Card>
            <Card className="p-4 border shadow-sm border-l-4 border-l-yellow-500 flex flex-col gap-1 transition-all hover:bg-muted/50">
              <div className="flex items-center gap-2 text-yellow-600 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">Waiting</span>
              </div>
              <div className="text-2xl font-bold">{stats.waiting}</div>
            </Card>
            <Card className="p-4 border shadow-sm border-l-4 border-l-blue-500 flex flex-col gap-1 transition-all hover:bg-muted/50">
              <div className="flex items-center gap-2 text-blue-600 mb-1">
                <PlayCircle className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">In Progress</span>
              </div>
              <div className="text-2xl font-bold">{stats.inProgress}</div>
            </Card>
            <Card className="p-4 border shadow-sm border-l-4 border-l-green-500 flex flex-col gap-1 transition-all hover:bg-muted/50">
              <div className="flex items-center gap-2 text-green-600 mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">Completed</span>
              </div>
              <div className="text-2xl font-bold">{stats.completed}</div>
            </Card>
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-2">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              Loading current queue...
            </div>
          ) : data.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground italic">No patient records found for this date.</div>
          ) : (
            <ScrollArea className="w-full whitespace-nowrap">
              <div className="min-w-[850px]">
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
                              className="relative h-12 border-y border-border bg-muted/30 px-3 text-left text-[11px] uppercase font-bold tracking-tight select-none first:border-l first:pl-5 last:border-r last:pr-5 sm:px-4 sm:first:pl-6 sm:last:pr-6"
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
                          className="border-0 hover:bg-muted/50 group"
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell
                              key={cell.id}
                              className="px-3 py-3 text-sm first:pl-5 last:pr-5 sm:px-4 sm:first:pl-6 sm:last:pr-6"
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
                          No active queue data.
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
        <p className="mt-4 text-center text-[10px] text-muted-foreground uppercase tracking-widest sm:hidden">
          ← Swipe to browse queue →
        </p>

        <Dialog open={openEdit} onOpenChange={setOpenEdit}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-xl">Update Patient Status</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateStatus} className="flex flex-col gap-6 mt-4">
              <div className="rounded-lg bg-muted p-4 border flex items-center justify-between">
                <span className="text-sm font-medium">Current Status:</span>
                <Badge variant="outline" className="uppercase">{currentStatus.replace("_", " ")}</Badge>
              </div>
              
              <div className="space-y-3">
                <p className="text-sm font-semibold">Move to:</p>
                <div className="grid gap-2">
                  {getValidTransitions(currentStatus).map((s) => (
                    <label 
                      key={s} 
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors",
                        selectedStatus === s ? "bg-primary/5 border-primary ring-1 ring-primary/20" : "hover:bg-muted/50"
                      )}
                    >
                      <input
                        type="radio"
                        name="status"
                        value={s}
                        checked={selectedStatus === s}
                        onChange={() => setSelectedStatus(s)}
                        className="h-4 w-4 text-primary"
                      />
                      <span className="capitalize text-sm font-medium">{s.replace("-", " ")}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-2 justify-end mt-4">
                <Button variant="ghost" type="button" onClick={() => setOpenEdit(false)}>Cancel</Button>
                <Button type="submit" disabled={!selectedStatus}>Confirm Transition</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
