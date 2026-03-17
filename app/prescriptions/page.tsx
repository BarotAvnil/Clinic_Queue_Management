"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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

export default function Prescriptions() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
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

  const fetchList = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token || token === "undefined" || token === "null") {
        localStorage.removeItem("token");
        return router.push("/login");
      }
      const userStr = localStorage.getItem("user");
      let currentUserRole = null;
      if (userStr) {
        currentUserRole = JSON.parse(userStr).role;
      }
      
      if (currentUserRole !== "patient") {
        return router.push("/"); 
      }
      
      const res = await fetch("https://cmsback.sampaarsh.cloud/prescriptions/my", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (res.ok) {
        const list = json.data || json.result || json || [];
        setData(Array.isArray(list) ? list : []);
      } else {
        if (res.status === 403) {
          return router.push("/");
        }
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

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "appointmentId",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Appt ID" />,
      cell: ({ row }) => <span className="font-mono text-xs font-bold text-muted-foreground tabular-nums">#{row.original.appointment?.id || row.original.appointmentId || "N/A"}</span>,
      enableSorting: true,
    },
    {
      id: "visitDate",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Visit Date" />,
      cell: ({ row }) => <span className="whitespace-nowrap">{formatDate(row.original.appointment?.appointmentDate || row.original.appointmentDate || row.original.createdAt)}</span>,
    },
    {
      accessorKey: "doctor.name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Doctor" />,
      cell: ({ row }) => <div className="font-medium whitespace-nowrap">{row.original.doctor?.name || "N/A"}</div>,
    },
    {
      accessorKey: "medicines",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Medicines" />,
      cell: ({ row }) => {
        const medicines: any[] = row.getValue("medicines");
        return (
          <div className="space-y-1 py-1">
            {medicines?.map((m: any, i: number) => (
              <div key={i} className="text-[11px] leading-tight flex flex-col sm:flex-row sm:gap-1">
                <span className="font-bold text-primary">{m.name}</span>
                <span className="text-muted-foreground">{m.dosage} ({m.duration})</span>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: "notes",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Notes" />,
      cell: ({ row }) => <div className="max-w-[200px] truncate text-xs text-muted-foreground italic">{row.getValue("notes") || "No notes"}</div>,
    }
  ];

  const { table } = useDataTable({
    data,
    columns,
    getRowId: (row) => row.id?.toString(),
    initialSorting: [{ id: "appointmentId", desc: true }]
  });

  return (
    <div>
      <Navbar />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl pb-24">
        <div className="mb-8 text-left flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Prescriptions</h2>
            <p className="mt-2 text-muted-foreground">Detailed list of medications provided by your doctors.</p>
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">Loading prescriptions...</div>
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
      </div>
    </div>
  );
}
