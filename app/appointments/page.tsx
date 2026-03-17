"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Appointments() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [formData, setFormData] = useState({ appointmentDate: "", timeSlot: "" });
  const [editId, setEditId] = useState<any>(null);
  const router = useRouter();

  const fetchList = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return router.push("/login");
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

  const openEditDialog = (item: any) => {
    setEditId(item.id);
    setFormData({ 
      appointmentDate: item.appointmentDate || "", 
      timeSlot: item.timeSlot || "" 
    });
    setOpenEdit(true);
  };

  const handleEdit = async (e: any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/appointments/${editId}`, {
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
      const res = await fetch(`https://cmsback.sampaarsh.cloud/appointments/${id}`, {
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
          <h1 className="text-2xl font-bold">My Appointments</h1>
          <Dialog open={openCreate} onOpenChange={setOpenCreate}>
            <DialogTrigger asChild>
              <Button>Create Appointment</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Book Appointment</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="flex flex-col gap-4 mt-4">
                <Input name="appointmentDate" type="date" placeholder="YYYY-MM-DD" value={formData.appointmentDate} onChange={handleChange} />
                <Input name="timeSlot" placeholder="e.g. 10:00-10:15" value={formData.timeSlot} onChange={handleChange} />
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
                  <TableHead>Date</TableHead>
                  <TableHead>Time Slot</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Patient ID</TableHead>
                  <TableHead>Clinic ID</TableHead>
                  <TableHead>Queue Token</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.id}</TableCell>
                    <TableCell>{item.appointmentDate}</TableCell>
                    <TableCell>{item.timeSlot}</TableCell>
                    <TableCell>{item.status}</TableCell>
                    <TableCell>{item.patientId}</TableCell>
                    <TableCell>{item.clinicId}</TableCell>
                    <TableCell>{item.queueEntry?.tokenNumber || "N/A"}</TableCell>
                    <TableCell>{item.createdAt}</TableCell>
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
              <DialogTitle>Edit Appointment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEdit} className="flex flex-col gap-4 mt-4">
              <Input name="appointmentDate" type="date" placeholder="YYYY-MM-DD" value={formData.appointmentDate} onChange={handleChange} />
              <Input name="timeSlot" placeholder="e.g. 10:00-10:15" value={formData.timeSlot} onChange={handleChange} />
              <Button type="submit">Update</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
