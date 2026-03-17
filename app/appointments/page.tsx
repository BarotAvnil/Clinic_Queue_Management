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
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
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

export default function Appointments() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [openDetails, setOpenDetails] = useState(false);
  const [formData, setFormData] = useState({ appointmentDate: "", timeSlot: "" });
  const [detailsData, setDetailsData] = useState<any>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const router = useRouter();
  
  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr === "N/A") return "N/A";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  const formatDateTime = (dateStr: string) => {
    if (!dateStr || dateStr === "N/A") return "N/A";
    try {
      const date = new Date(dateStr);
      return date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return dateStr;
    }
  };

  const timeSlots = [];
  for (let hour = 8; hour < 20; hour++) {
    for (let min = 0; min < 60; min += 15) {
      const start = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      let nextMin = min + 15;
      let nextHour = hour;
      if (nextMin === 60) {
        nextMin = 0;
        nextHour++;
      }
      const end = `${nextHour.toString().padStart(2, '0')}:${nextMin.toString().padStart(2, '0')}`;
      timeSlots.push(`${start}-${end}`);
    }
  }

  const fetchList = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token || token === "undefined" || token === "null") {
        localStorage.removeItem("token");
        return router.push("/login");
      }
      const res = await fetch("https://cmsback.sampaarsh.cloud/appointments/my", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (res.ok) {
        const list = json.data || json.result || json || [];
        setData(Array.isArray(list) ? list : []);
      } else {
        window.alert(json.error || "Failed to fetch");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchList();
  }, [router]);

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCreate = async (e: any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("https://cmsback.sampaarsh.cloud/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setOpenCreate(false);
        setFormData({ appointmentDate: "", timeSlot: "" });
        fetchList();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to create");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
  };

  const handleViewDetails = async (id: any) => {
    setDetailsLoading(true);
    setOpenDetails(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/appointments/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setDetailsData(json);
      } else {
        window.alert("Failed to fetch details");
        setOpenDetails(false);
      }
    } catch (e) {
      window.alert("Something went wrong.");
      setOpenDetails(false);
    }
    setDetailsLoading(false);
  };

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "appointmentDate",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Date" />,
      cell: ({ row }) => <span className="font-medium whitespace-nowrap">{formatDate(row.getValue("appointmentDate"))}</span>,
      enableSorting: true,
    },
    {
      accessorKey: "timeSlot",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Time Slot" />,
      cell: ({ row }) => <span className="tabular-nums whitespace-nowrap">{row.getValue("timeSlot")}</span>,
      enableSorting: true,
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        let variant: "default" | "secondary" | "destructive" | "outline" = "outline";
        if (status === "waiting") variant = "secondary";
        if (status === "approved" || status === "completed") variant = "default";
        
        return (
          <Badge variant={variant} className="uppercase whitespace-nowrap">
            {status}
          </Badge>
        );
      },
      enableSorting: true,
    },
    {
      accessorKey: "queueEntry",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Queue Token" />,
      cell: ({ row }) => {
        const queueEntry: any = row.getValue("queueEntry");
        return (
          <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">
            {queueEntry?.tokenNumber || "N/A"}
          </span>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: "clinicId",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Clinic ID" />,
      cell: ({ row }) => <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">{row.getValue("clinicId")}</span>,
      enableSorting: false,
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Booked On" />,
      cell: ({ row }) => <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(row.getValue("createdAt"))}</span>,
      enableSorting: true,
    },
    {
      id: "actions",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Actions" />,
      cell: ({ row }) => {
        return (
          <Button variant="outline" size="sm" onClick={() => handleViewDetails(row.original.id)}>
            View Details
          </Button>
        );
      },
      enableSorting: false,
    },
  ];

  const { table } = useDataTable({
    data: data,
    columns,
    getRowId: (row) => row.id?.toString(),
    initialSorting: [{ id: "createdAt", desc: true }]
  });

  return (
    <div>
      <Navbar />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl pb-24">
        <div className="mb-8 text-left flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Appointments</h2>
            <p className="mt-2 text-muted-foreground">Manage your upcoming and past clinic visits.</p>
          </div>
          <Dialog open={openCreate} onOpenChange={setOpenCreate}>
            <DialogTrigger asChild>
              <Button>Book Appointment</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Book Appointment</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="flex flex-col gap-4 mt-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Appointment Date</label>
                  <Input name="appointmentDate" type="date" value={formData.appointmentDate} onChange={handleChange} required />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Time Slot (15m)</label>
                  <select 
                    name="timeSlot" 
                    value={formData.timeSlot} 
                    onChange={handleChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Select a slot</option>
                    {timeSlots.map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
                <Button type="submit">Submit</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="w-full overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">Loading appointments...</div>
          ) : data.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No records found.</div>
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

        <Dialog open={openDetails} onOpenChange={setOpenDetails}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Appointment Details</DialogTitle>
            </DialogHeader>
            {detailsLoading || !detailsData ? (
              <p className="p-4 text-center">Loading...</p>
            ) : (
              <div className="mt-4 space-y-6">
                <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded border">
                  <div><span className="font-semibold text-gray-600">Date:</span> {formatDate(detailsData.appointmentDate)}</div>
                  <div><span className="font-semibold text-gray-600">Time:</span> {detailsData.timeSlot}</div>
                  <div><span className="font-semibold text-gray-600">Status:</span> <span className="uppercase">{detailsData.status}</span></div>
                  <div><span className="font-semibold text-gray-600">Queue Token:</span> {detailsData.queueEntry?.tokenNumber || "N/A"} ({detailsData.queueEntry?.status || "N/A"})</div>
                </div>

                {detailsData.prescription ? (
                  <div>
                    <h3 className="font-bold text-lg mb-2 text-blue-700">Prescription</h3>
                    <div className="border rounded p-4 text-sm bg-blue-50/30">
                      <ul className="list-disc pl-5 mb-2">
                        {detailsData.prescription.medicines?.map((m: any, idx: number) => (
                          <li key={idx}><span className="font-semibold">{m.name}</span> - {m.dosage} ({m.duration})</li>
                        ))}
                      </ul>
                      <p><span className="font-semibold">Notes:</span> {detailsData.prescription.notes || "None"}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No prescription available yet.</p>
                )}

                {detailsData.report ? (
                  <div>
                    <h3 className="font-bold text-lg mb-2 text-green-700">Medical Report</h3>
                    <div className="border rounded p-4 text-sm bg-green-50/30">
                      <p className="mb-1"><span className="font-semibold">Diagnosis:</span> {detailsData.report.diagnosis}</p>
                      <p className="mb-1"><span className="font-semibold">Tests Recommended:</span> {detailsData.report.testRecommended || "None"}</p>
                      <p><span className="font-semibold">Remarks:</span> {detailsData.report.remarks || "None"}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No medical report available yet.</p>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
