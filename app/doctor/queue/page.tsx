"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Users, Clock, PlayCircle, CheckCircle2 } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { api, isLoggedIn, clearSession } from "@/lib/api";
import { QueueEntry, Medicine } from "@/lib/types";
import { useDataTable, DataTable, SortableHeader } from "@/components/data-table";

export default function DoctorWorkspace() {
  const [data, setData] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();


  const [openRx, setOpenRx] = useState(false);
  const [rxForm, setRxForm] = useState({ apptId: 0, patientName: "", notes: "", medicines: [{ name: "", dosage: "", duration: "" }] });
  
  const [openReport, setOpenReport] = useState(false);
  const [reportForm, setReportForm] = useState({ apptId: 0, patientName: "", diagnosis: "", testRecommended: "", remarks: "" });

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    if (!isLoggedIn()) {
      clearSession();
      return router.push("/login");
    }
    setLoading(true);
    const { ok, data: list } = await api.get<QueueEntry[]>("/doctor/queue");
    if (ok) {
      const normalized = (Array.isArray(list) ? list : []).map(item => ({
        ...item,
        status: (item.status?.replace("_", "-") || item.status) as any
      }));
      setData(normalized);
    }
    setLoading(false);
  };

  const handlePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rxForm.medicines.some(m => !m.name)) return alert("Please specify medicine names.");

    const { ok } = await api.post(`/prescriptions/${rxForm.apptId}`, { 
      medicines: rxForm.medicines, 
      notes: rxForm.notes 
    });
    
    if (ok) {
      alert("Prescription saved.");
      setOpenRx(false);
      fetchQueue();
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportForm.diagnosis) return alert("Diagnosis is required.");

    const { ok } = await api.post(`/reports/${reportForm.apptId}`, {
      diagnosis: reportForm.diagnosis,
      testRecommended: reportForm.testRecommended,
      remarks: reportForm.remarks
    });

    if (ok) {
      alert("Report saved.");
      setOpenReport(false);
      fetchQueue();
    }
  };

  const stats = {
    total: data.length,
    waiting: data.filter(i => i.status === "waiting").length,
    active: data.filter(i => i.status === "in-progress").length,
    done: data.filter(i => i.status === "done").length
  };

  const columns: ColumnDef<QueueEntry>[] = [
    {
      accessorKey: "tokenNumber",
      header: ({ column }) => <SortableHeader column={column} title="Token" />,
      cell: ({ row }) => <span className="font-bold text-lg">{row.original.tokenNumber}</span>,
    },
    {
      id: "patientName",
      header: ({ column }) => <SortableHeader column={column} title="Patient" />,
      cell: ({ row }) => <div className="font-medium">{row.original.patientName || "N/A"}</div>,
    },
    {
      accessorKey: "status",
      header: "Status",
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
      header: "Session Logs",
      cell: ({ row }) => {
        const item: any = row.original;
        if (item.status === "done" || item.status === "skipped") return <span className="text-xs italic text-slate-400">Treatment logged</span>;
        
        return (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => {
              setRxForm({ apptId: item.appointmentId, patientName: item.patientName, notes: "", medicines: [{ name: "", dosage: "", duration: "" }] });
              setOpenRx(true);
            }}>+ Prescription</Button>
            <Button size="sm" variant="outline" onClick={() => {
              setReportForm({ apptId: item.appointmentId, patientName: item.patientName, diagnosis: "", testRecommended: "", remarks: "" });
              setOpenReport(true);
            }}>+ Report</Button>
          </div>
        );
      },
    }
  ];

  const { table } = useDataTable({ data, columns });

  return (
    <div className="min-h-screen bg-slate-50/30 pb-20">
      <Navbar />
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8 mt-4 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Physician Portal</h1>
            <p className="text-slate-500 mt-1">Review active queue and document patient visits.</p>
          </div>
          <Button variant="outline" size="sm" onClick={fetchQueue}>Refresh Queue</Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={<Users className="w-4 h-4 text-slate-500" />} title="Total Cases" value={stats.total} />
          <StatCard icon={<Clock className="w-4 h-4 text-orange-500" />} title="Next in Line" value={stats.waiting} border="border-l-orange-400" />
          <StatCard icon={<PlayCircle className="w-4 h-4 text-blue-500" />} title="Currently Consulting" value={stats.active} border="border-l-blue-400" />
          <StatCard icon={<CheckCircle2 className="w-4 h-4 text-green-500" />} title="Completed Today" value={stats.done} border="border-l-green-400" />
        </div>

        <div className="bg-white rounded-xl border-slate-200 border shadow-sm">
          {loading ? (
             <div className="py-20 text-center text-slate-400 italic">Updating workspace...</div>
          ) : (
            <DataTable table={table} columnCount={4} emptyLabel="No patients currently in your queue." />
          )}
        </div>


        <Dialog open={openRx} onOpenChange={setOpenRx}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>New Prescription — {rxForm.patientName}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handlePrescription} className="space-y-6 mt-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Medications</span>
                  <Button type="button" variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setRxForm(prev => ({ ...prev, medicines: [...prev.medicines, { name: "", dosage: "", duration: "" }] }))}>+ Add</Button>
                </div>
                {rxForm.medicines.map((m, i) => (
                  <div key={i} className="flex gap-2">
                    <Input placeholder="Medicine name" value={m.name} onChange={e => {
                      const updated = [...rxForm.medicines];
                      updated[i].name = e.target.value;
                      setRxForm({...rxForm, medicines: updated});
                    }} className="flex-1" />
                    <Input placeholder="Dosage" value={m.dosage} onChange={e => {
                      const updated = [...rxForm.medicines];
                      updated[i].dosage = e.target.value;
                      setRxForm({...rxForm, medicines: updated});
                    }} className="w-24" />
                    <Input placeholder="Duration" value={m.duration} onChange={e => {
                      const updated = [...rxForm.medicines];
                      updated[i].duration = e.target.value;
                      setRxForm({...rxForm, medicines: updated});
                    }} className="w-24" />
                    {rxForm.medicines.length > 1 && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => setRxForm({...rxForm, medicines: rxForm.medicines.filter((_, idx) => idx !== i)})}>✕</Button>
                    )}
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold">Special Instructions</p>
                <Input placeholder="e.g. Twice daily, after meals" value={rxForm.notes} onChange={e => setRxForm({...rxForm, notes: e.target.value})} />
              </div>
              <Button type="submit" className="w-full">Sign & Save Prescription</Button>
            </form>
          </DialogContent>
        </Dialog>


        <Dialog open={openReport} onOpenChange={setOpenReport}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Clinical Findings — {reportForm.patientName}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleReport} className="space-y-4 mt-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold">Primary Diagnosis</p>
                <Input placeholder="Required" value={reportForm.diagnosis} onChange={e => setReportForm({...reportForm, diagnosis: e.target.value})} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold">Recommended Tests</p>
                <Input placeholder="e.g. CBC, Ultrasound" value={reportForm.testRecommended} onChange={e => setReportForm({...reportForm, testRecommended: e.target.value})} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold">General Remarks</p>
                <Input value={reportForm.remarks} onChange={e => setReportForm({...reportForm, remarks: e.target.value})} />
              </div>
              <Button type="submit" className="w-full">Submit Medical Report</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, border = "" }: any) {
  return (
    <Card className={`p-5 flex flex-col gap-1 bg-white shadow-sm border ${border}`}>
      <div className="flex items-center gap-2 text-slate-400 mb-1">
        {icon} <span className="text-[10px] font-bold uppercase tracking-widest">{title}</span>
      </div>
      <div className="text-3xl font-bold text-slate-800">{value}</div>
    </Card>
  );
}
