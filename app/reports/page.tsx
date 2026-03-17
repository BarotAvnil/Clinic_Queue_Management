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


export default function Reports() {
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
    const { ok, data: list, error } = await api.get<any[]>("/reports/my");
    
    if (ok) {
      setData(Array.isArray(list) ? list : []);
    } else {
      window.alert(error || "Failed to fetch reports");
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
      accessorKey: "diagnosis",
      header: ({ column }) => <SortableHeader column={column} title="Diagnosis" />,
      cell: ({ row }) => <div className="font-semibold text-primary">{row.getValue("diagnosis")}</div>,
    },
    {
      accessorKey: "testRecommended",
      header: ({ column }) => <SortableHeader column={column} title="Test Rec" />,
      cell: ({ row }) => <div className="text-xs">{row.getValue("testRecommended") || "None"}</div>,
    },
    {
      accessorKey: "remarks",
      header: ({ column }) => <SortableHeader column={column} title="Remarks" />,
      cell: ({ row }) => <div className="max-w-[150px] truncate text-xs text-muted-foreground italic">{row.getValue("remarks") || "No remarks"}</div>,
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
            <h2 className="text-2xl font-bold tracking-tight">Medical Reports</h2>
            <p className="mt-2 text-muted-foreground">Digital overview of your diagnoses and test results.</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border shadow-sm">
          {loading ? (
            <div className="py-20 text-center text-muted-foreground italic">Fetching medical reports...</div>
          ) : (
            <DataTable table={table} columnCount={6} emptyLabel="No medical records found." />
          )}
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground sm:hidden">
          ← Swipe to see more →
        </p>
      </div>
    </div>
  );
}
