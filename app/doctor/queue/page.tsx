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
import { ArrowDown, ArrowUp, ChevronsUpDown, Users, Clock, PlayCircle, CheckCircle2 } from "lucide-react";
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

export default function DoctorQueue() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Prescription dialog state
  const [openRx, setOpenRx] = useState(false);
  const [rxApptId, setRxApptId] = useState<any>(null);
  const [rxPatientName, setRxPatientName] = useState("");
  const [medicines, setMedicines] = useState([{ name: "", dosage: "", duration: "" }]);
  const [rxNotes, setRxNotes] = useState("");
  const [rxLoading, setRxLoading] = useState(false);

  // Report dialog state
  const [openReport, setOpenReport] = useState(false);
  const [reportApptId, setReportApptId] = useState<any>(null);
  const [reportPatientName, setReportPatientName] = useState("");
  const [reportForm, setReportForm] = useState({ diagnosis: "", testRecommended: "", remarks: "" });
  const [reportLoading, setReportLoading] = useState(false);

  const fetchList = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token || token === "undefined" || token === "null") {
        localStorage.removeItem("token");
        return router.push("/login");
      }
      const res = await fetch("https://cmsback.sampaarsh.cloud/doctor/queue", {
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

  useEffect(() => {
    fetchList();
  }, [router]);

  // ---- Prescription ----
  const openRxDialog = (item: any) => {
    setRxApptId(item.appointmentId);
    setRxPatientName(item.patientName);
    setMedicines([{ name: "", dosage: "", duration: "" }]);
    setRxNotes("");
    setOpenRx(true);
  };

  const handleMedicineChange = (index: number, field: string, value: string) => {
    const updated = medicines.map((m, i) => i === index ? { ...m, [field]: value } : m);
    setMedicines(updated);
  };

  const addMedicineRow = () => {
    setMedicines([...medicines, { name: "", dosage: "", duration: "" }]);
  };

  const removeMedicineRow = (index: number) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleAddPrescription = async (e: any) => {
    e.preventDefault();
    if (medicines.some(m => !m.name || !m.dosage || !m.duration)) {
      return window.alert("Fill in all medicine fields.");
    }
    setRxLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/prescriptions/${rxApptId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ medicines, notes: rxNotes }),
      });
      if (res.ok) {
        window.alert("Prescription added successfully!");
        setOpenRx(false);
        fetchList();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to add prescription");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
    setRxLoading(false);
  };

  // ---- Report ----
  const openReportDialog = (item: any) => {
    setReportApptId(item.appointmentId);
    setReportPatientName(item.patientName);
    setReportForm({ diagnosis: "", testRecommended: "", remarks: "" });
    setOpenReport(true);
  };

  const handleReportChange = (e: any) => {
    setReportForm({ ...reportForm, [e.target.name]: e.target.value });
  };

  const handleAddReport = async (e: any) => {
    e.preventDefault();
    if (!reportForm.diagnosis) {
      return window.alert("Diagnosis is required.");
    }
    setReportLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/reports/${reportApptId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(reportForm),
      });
      if (res.ok) {
        window.alert("Report added successfully!");
        setOpenReport(false);
        fetchList();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to add report");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
    setReportLoading(false);
  };

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "tokenNumber",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Token #" />,
      cell: ({ row }) => <span className="font-bold text-lg">{row.getValue("tokenNumber")}</span>,
      enableSorting: true,
    },
    {
      accessorKey: "patientName",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Patient Name" />,
      cell: ({ row }) => <div className="font-medium whitespace-nowrap">{row.getValue("patientName")}</div>,
      enableSorting: true,
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        let variant: "default" | "secondary" | "destructive" | "outline" = "outline";
        if (status === "waiting") variant = "secondary"; // Will restyle in globals.css if needed, or use default Shadcn badge styles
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
      accessorKey: "appointmentId",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Appt. ID" />,
      cell: ({ row }) => <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">{row.getValue("appointmentId")}</span>,
      enableSorting: false,
    },
    {
      id: "actions",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Actions" />,
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="flex gap-2 flex-wrap whitespace-nowrap">
            {item.status !== "done" && item.status !== "skipped" ? (
              <>
                <Button size="sm" variant="outline" onClick={() => openRxDialog(item)}>+ Prescription</Button>
                <Button size="sm" variant="outline" onClick={() => openReportDialog(item)}>+ Report</Button>
              </>
            ) : (
              <span className="text-xs text-muted-foreground italic">Record Finalized</span>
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
  });

  return (
    <div>
      <Navbar />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl pb-24">
        
        {/* HEADER & STATISTICS */}
        <div className="mb-8 mt-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Doctor's Workspace</h1>
              <p className="text-muted-foreground mt-1">Review your patient queue and document clinical findings.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchList} className="bg-card shadow-sm">
                Refresh Queue
              </Button>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <Card className="p-4 border shadow-sm flex flex-col gap-1 transition-all hover:bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Users className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">Today's Patients</span>
              </div>
              <div className="text-2xl font-bold">{stats.total}</div>
            </Card>
            <Card className="p-4 border shadow-sm border-l-4 border-l-yellow-500 flex flex-col gap-1 transition-all hover:bg-muted/50">
              <div className="flex items-center gap-2 text-yellow-600 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">Next in Line</span>
              </div>
              <div className="text-2xl font-bold">{stats.waiting}</div>
            </Card>
            <Card className="p-4 border shadow-sm border-l-4 border-l-blue-500 flex flex-col gap-1 transition-all hover:bg-muted/50">
              <div className="flex items-center gap-2 text-blue-600 mb-1">
                <PlayCircle className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">Currently Consulting</span>
              </div>
              <div className="text-2xl font-bold">{stats.inProgress}</div>
            </Card>
            <Card className="p-4 border shadow-sm border-l-4 border-l-green-500 flex flex-col gap-1 transition-all hover:bg-muted/50">
              <div className="flex items-center gap-2 text-green-600 mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">Consulted</span>
              </div>
              <div className="text-2xl font-bold">{stats.completed}</div>
            </Card>
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-2">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              Loading your patient queue...
            </div>
          ) : data.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground italic">No patients in the queue for today.</div>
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
        <p className="mt-4 text-center text-[10px] text-muted-foreground uppercase tracking-widest sm:hidden">
          ← Swipe to browse patients →
        </p>

        {/* Add Prescription Dialog */}
        <Dialog open={openRx} onOpenChange={setOpenRx}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Prescription — {rxPatientName}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddPrescription} className="flex flex-col gap-4 mt-2">
              <p className="text-xs text-gray-500">Appointment ID: {rxApptId}</p>

              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-semibold">Medicines</p>
                  <Button type="button" variant="outline" size="sm" onClick={addMedicineRow} className="h-7 text-xs">
                    + Add Row
                  </Button>
                </div>
                {medicines.map((med, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Input
                      placeholder="Medicine"
                      value={med.name}
                      onChange={(e) => handleMedicineChange(index, "name", e.target.value)}
                      className="flex-1"
                    />
                    <Input
                      placeholder="Dosage"
                      value={med.dosage}
                      onChange={(e) => handleMedicineChange(index, "dosage", e.target.value)}
                      className="w-24"
                    />
                    <Input
                      placeholder="Duration"
                      value={med.duration}
                      onChange={(e) => handleMedicineChange(index, "duration", e.target.value)}
                      className="w-24"
                    />
                    {medicines.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeMedicineRow(index)}
                        className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold">Care Notes</p>
                <Input
                  name="notes"
                  placeholder="e.g. After food"
                  value={rxNotes}
                  onChange={(e) => setRxNotes(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={rxLoading}>
                {rxLoading ? "Saving..." : "Save Prescription"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Add Report Dialog */}
        <Dialog open={openReport} onOpenChange={setOpenReport}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Report — {reportPatientName}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddReport} className="flex flex-col gap-4 mt-2">
              <p className="text-xs text-gray-500">Appointment ID: {reportApptId}</p>
              <div className="space-y-1">
                <p className="text-sm font-semibold">Diagnosis</p>
                <Input
                  name="diagnosis"
                  placeholder="Primary Diagnosis (required)"
                  value={reportForm.diagnosis}
                  onChange={handleReportChange}
                />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold">Test Recommended</p>
                <Input
                  name="testRecommended"
                  placeholder="e.g. Blood Test"
                  value={reportForm.testRecommended}
                  onChange={handleReportChange}
                />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold">Remarks</p>
                <Input
                  name="remarks"
                  placeholder="Remarks"
                  value={reportForm.remarks}
                  onChange={handleReportChange}
                />
              </div>
              <Button type="submit" disabled={reportLoading}>
                {reportLoading ? "Saving..." : "Save Report"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
