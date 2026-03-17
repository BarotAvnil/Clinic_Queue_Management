"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Monitor, Users, Clock, PlayCircle, CheckCircle2 } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { api, isLoggedIn, clearSession } from "@/lib/api";
import { QueueEntry } from "@/lib/types";
import { useDataTable, DataTable, SortableHeader } from "@/components/data-table";

export default function ReceptionistQueue() {
  const [data, setData] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateQuery, setDateQuery] = useState("");
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [currentStatus, setCurrentStatus] = useState("");
  const router = useRouter();


  useEffect(() => {
    setDateQuery(new Date().toISOString().split("T")[0]);
  }, []);


  useEffect(() => {
    if (dateQuery) fetchList();
  }, [dateQuery]);

  const fetchList = async () => {
    if (!isLoggedIn()) {
      clearSession();
      return router.push("/login");
    }

    setLoading(true);
    const { ok, data: list } = await api.get<QueueEntry[]>(`/queue?date=${dateQuery}`);
    
    if (ok) {
      const normalized = (Array.isArray(list) ? list : []).map(item => ({
        ...item,
        status: (item.status?.replace("_", "-") || item.status) as any
      }));
      setData(normalized);
    } else {
      alert("Could not load the queue. Please check your connection.");
    }
    setLoading(false);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStatus || !editId) return;

    const { ok, error } = await api.patch(`/queue/${editId}`, { status: selectedStatus });
    if (ok) {
      setOpenEdit(false);
      fetchList();
    } else {
      alert(error || "Failed to update patient status.");
    }
  };

  const stats = {
    total: data.length,
    waiting: data.filter(i => i.status === "waiting").length,
    active: data.filter(i => i.status === "in-progress").length,
    done: data.filter(i => i.status === "done" || i.status === "skipped").length
  };

  const columns: ColumnDef<QueueEntry>[] = [
    {
      accessorKey: "tokenNumber",
      header: ({ column }) => <SortableHeader column={column} title="Token" />,
      cell: ({ row }) => <span className="font-bold text-base">{row.original.tokenNumber}</span>,
    },
    {
      id: "patientName",
      header: ({ column }) => <SortableHeader column={column} title="Patient" />,
      cell: ({ row }) => <div className="font-medium">{row.original.appointment?.patient?.name || "N/A"}</div>,
    },
    {
      id: "phone",
      header: "Contact",
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.appointment?.patient?.phone || "—"}</span>,
    },
    {
      accessorKey: "status",
      header: ({ column }) => <SortableHeader column={column} title="Status" />,
      cell: ({ row }) => {
        const s = row.original.status;
        return (
          <Badge variant={s === "in-progress" ? "default" : s === "waiting" ? "secondary" : "outline"} className="capitalize">
            {s.replace("-", " ")}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      header: "Manage",
      cell: ({ row }) => {
        const item = row.original;
        if (item.status === "done" || item.status === "skipped") return <span className="text-xs text-slate-400">Finalized</span>;
        
        return (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              setEditId(item.id);
              setCurrentStatus(item.status);
              setSelectedStatus("");
              setOpenEdit(true);
            }}
          >
            Update
          </Button>
        );
      },
    }
  ];

  const { table } = useDataTable({ data, columns, defaultSort: [{ id: "tokenNumber", desc: false }] });

  return (
    <div className="min-h-screen bg-slate-50/30 pb-20">
      <Navbar />
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">Queue Dashboard</h1>
            <p className="text-sm text-slate-500">Managing patient flow for {dateQuery}</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => window.open("/tv", "_blank")} className="gap-2">
              <Monitor className="w-4 h-4" /> TV Mode
            </Button>
            <div className="flex bg-white border rounded-lg p-1 shadow-sm">
              <Input 
                type="date" 
                value={dateQuery} 
                onChange={(e) => setDateQuery(e.target.value)} 
                className="border-none shadow-none focus-visible:ring-0 h-8 w-36"
              />
              <Button size="sm" onClick={fetchList} className="h-8">Refresh</Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={<Users className="w-4 h-4" />} title="Registered" value={stats.total} color="slate" />
          <StatCard icon={<Clock className="w-4 h-4" />} title="Waiting" value={stats.waiting} color="orange" />
          <StatCard icon={<PlayCircle className="w-4 h-4" />} title="In Progress" value={stats.active} color="blue" />
          <StatCard icon={<CheckCircle2 className="w-4 h-4" />} title="Completed" value={stats.done} color="green" />
        </div>

        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-20 text-center text-slate-400">Syncing with server...</div>
          ) : (
            <DataTable table={table} columnCount={5} emptyLabel="No patients found for this date." />
          )}
        </div>

        <Dialog open={openEdit} onOpenChange={setOpenEdit}>
          <DialogContent className="max-w-xs">
            <DialogHeader>
              <DialogTitle>Update Status</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateStatus} className="space-y-6 mt-4">
              <div className="space-y-2">
                {currentStatus === "waiting" && (
                  <div className="flex flex-col gap-2">
                    <StatusOption label="Begin Consultation" val="in-progress" current={selectedStatus} onSelect={setSelectedStatus} />
                    <StatusOption label="Mark as Skipped" val="skipped" current={selectedStatus} onSelect={setSelectedStatus} />
                  </div>
                )}
                {currentStatus === "in-progress" && (
                  <StatusOption label="Finish Treatment" val="done" current={selectedStatus} onSelect={setSelectedStatus} />
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" className="flex-1" type="button" onClick={() => setOpenEdit(false)}>Cancel</Button>
                <Button className="flex-1" type="submit" disabled={!selectedStatus}>Update</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, color }: any) {
  const colors: any = {
    slate: "text-slate-600 border-l-slate-400",
    orange: "text-orange-600 border-l-orange-400",
    blue: "text-blue-600 border-l-blue-400",
    green: "text-green-600 border-l-green-400"
  };
  return (
    <Card className={`p-4 border-l-4 ${colors[color]} bg-white shadow-sm`}>
      <div className="flex items-center gap-2 opacity-70 mb-1">
        {icon} <span className="text-[10px] font-bold uppercase tracking-wider">{title}</span>
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
    </Card>
  );
}

function StatusOption({ label, val, current, onSelect }: any) {
  const active = current === val;
  return (
    <button
      type="button"
      onClick={() => onSelect(val)}
      className={`w-full p-4 rounded-lg border text-sm font-medium transition-all text-left ${
        active ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:bg-slate-50 border-slate-100"
      }`}
    >
      {label}
    </button>
  );
}
