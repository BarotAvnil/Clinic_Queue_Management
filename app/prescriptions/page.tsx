"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { ColumnDef } from "@tanstack/react-table";
import { api, isLoggedIn, clearSession } from "@/lib/api";
import { useDataTable, DataTable, SortableHeader } from "@/components/data-table";
import * as React from "react";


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
    if (!isLoggedIn()) {
      clearSession();
      return router.push("/login");
    }

    setLoading(true);
    const { ok, data: list, error } = await api.get<any[]>("/prescriptions/my");
    
    if (ok) {
      setData(Array.isArray(list) ? list : []);
    } else {
      window.alert(error || "Failed to fetch prescriptions");
    }
    setLoading(false);
  };


  useEffect(() => {
    fetchList();
  }, [router]);

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "appointmentId",
      header: ({ column }) => <SortableHeader column={column} title="Appt ID" />,
      cell: ({ row }) => <span className="font-mono text-xs font-bold text-muted-foreground tabular-nums">#{row.original.appointment?.id || row.original.appointmentId || "N/A"}</span>,
      enableSorting: true,
    },
    {
      id: "visitDate",
      header: ({ column }) => <SortableHeader column={column} title="Visit Date" />,
      cell: ({ row }) => <span className="whitespace-nowrap">{formatDate(row.original.appointment?.appointmentDate || row.original.appointmentDate || row.original.createdAt)}</span>,
    },
    {
      accessorKey: "doctor.name",
      header: ({ column }) => <SortableHeader column={column} title="Doctor" />,
      cell: ({ row }) => <div className="font-medium whitespace-nowrap">{row.original.doctor?.name || "N/A"}</div>,
    },
    {
      accessorKey: "medicines",
      header: ({ column }) => <SortableHeader column={column} title="Medicines" />,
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
      header: ({ column }) => <SortableHeader column={column} title="Notes" />,
      cell: ({ row }) => <div className="max-w-[200px] truncate text-xs text-muted-foreground italic">{row.getValue("notes") || "No notes"}</div>,
    }
  ];

  const { table } = useDataTable({
    data,
    columns,
    defaultSort: [{ id: "appointmentId", desc: true }]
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

        <div className="bg-white rounded-xl border shadow-sm">
          {loading ? (
            <div className="py-20 text-center text-muted-foreground italic">Syncing prescriptions...</div>
          ) : (
            <DataTable table={table} columnCount={5} emptyLabel="No medical records found." />
          )}
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground sm:hidden">
          ← Swipe to see more →
        </p>
      </div>
    </div>
  );
}
