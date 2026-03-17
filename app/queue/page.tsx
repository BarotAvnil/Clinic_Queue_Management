"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Queue() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateQuery, setDateQuery] = useState("");
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [formData, setFormData] = useState({ status: "" });
  const [editId, setEditId] = useState<any>(null);
  const router = useRouter();

  const fetchList = async (e?: any) => {
    if (e) e.preventDefault();
    if (!dateQuery) return window.alert("Select a date");
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return router.push("/login");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue?date=${dateQuery}`, {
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

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const openEditDialog = (item: any) => {
    setEditId(item.id);
    setFormData({ status: item.status || "" });
    setOpenEdit(true);
  };

  const handleEdit = async (e: any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue/${editId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setOpenEdit(false);
        fetchList();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to update");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
  };

  const handleDelete = async (id: any) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchList();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to delete");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Daily Queue (Receptionist)</h1>
          <form onSubmit={fetchList} className="flex gap-2 items-center">
            <Input type="date" value={dateQuery} onChange={(e) => setDateQuery(e.target.value)} />
            <Button type="submit">Load Items</Button>
          </form>
          <Dialog open={openCreate} onOpenChange={setOpenCreate}>
            <DialogTrigger asChild>
              <Button>Create Queue Item</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Queue (Not standard API use)</DialogTitle>
              </DialogHeader>
              <form onSubmit={(e) => { e.preventDefault(); window.alert("Done by Appt."); setOpenCreate(false); }} className="flex flex-col gap-4 mt-4">
                <Input name="status" placeholder="Status" />
                <Button type="submit">Submit</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="p-6 border rounded shadow-sm">
          {loading ? (
            <p>Loading...</p>
          ) : data.length === 0 ? (
            <p className="p-4 text-center">No records found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Token No</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Appt. ID</TableHead>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.id}</TableCell>
                    <TableCell>{item.tokenNumber}</TableCell>
                    <TableCell>{item.status}</TableCell>
                    <TableCell>{item.queueDate}</TableCell>
                    <TableCell>{item.appointmentId}</TableCell>
                    <TableCell>{item.appointment?.patient?.name || "N/A"}</TableCell>
                    <TableCell className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(item)}>Edit</Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}>Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <Dialog open={openEdit} onOpenChange={setOpenEdit}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Queue Status</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEdit} className="flex flex-col gap-4 mt-4">
              <Input name="status" placeholder="in-progress | done | skipped" value={formData.status} onChange={handleChange} />
              <Button type="submit">Update</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
