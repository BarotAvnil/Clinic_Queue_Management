"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Reports() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [formData, setFormData] = useState({ appointmentId: "", diagnosis: "", testRecommended: "", remarks: "" });
  const [editId, setEditId] = useState<any>(null);
  const router = useRouter();

  const fetchList = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return router.push("/login");
      const res = await fetch("https://cmsback.sampaarsh.cloud/reports/my", {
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
    if (!formData.appointmentId || !formData.diagnosis) {
      return window.alert("Appointment ID and diagnosis are required");
    }
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/reports/${formData.appointmentId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          diagnosis: formData.diagnosis,
          testRecommended: formData.testRecommended,
          remarks: formData.remarks
        }),
      });
      if (res.ok) {
        setOpenCreate(false);
        setFormData({ appointmentId: "", diagnosis: "", testRecommended: "", remarks: "" });
        fetchList();
      } else {
        const err = await res.json();
        window.alert(err.error || "Failed to create report");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
  };

  const openEditDialog = (item: any) => {
    setEditId(item.id);
    setFormData({ 
      appointmentId: item.appointment?.id || "", 
      diagnosis: item.diagnosis || "", 
      testRecommended: item.testRecommended || "", 
      remarks: item.remarks || "" 
    });
    setOpenEdit(true);
  };

  const handleEdit = async (e: any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/reports/${editId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ diagnosis: formData.diagnosis, testRecommended: formData.testRecommended, remarks: formData.remarks }),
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
      const res = await fetch(`https://cmsback.sampaarsh.cloud/reports/${id}`, {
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
          <h1 className="text-2xl font-bold">Reports</h1>
          <Dialog open={openCreate} onOpenChange={setOpenCreate}>
            <DialogTrigger asChild>
              <Button>Create Report</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Report (Doctor Action)</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="flex flex-col gap-4 mt-4">
                <Input name="appointmentId" placeholder="Appointment ID" value={formData.appointmentId} onChange={handleChange} />
                <Input name="diagnosis" placeholder="Diagnosis" value={formData.diagnosis} onChange={handleChange} />
                <Input name="testRecommended" placeholder="Test Recommended" value={formData.testRecommended} onChange={handleChange} />
                <Input name="remarks" placeholder="Remarks" value={formData.remarks} onChange={handleChange} />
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
                  <TableHead>Doctor Name</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>Test Rec</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.id}</TableCell>
                    <TableCell>{item.doctor?.name || "N/A"}</TableCell>
                    <TableCell>{item.diagnosis}</TableCell>
                    <TableCell>{item.testRecommended}</TableCell>
                    <TableCell>{item.remarks}</TableCell>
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
              <DialogTitle>Edit Report</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEdit} className="flex flex-col gap-4 mt-4">
              <Input name="diagnosis" placeholder="Diagnosis" value={formData.diagnosis} onChange={handleChange} />
              <Input name="testRecommended" placeholder="Test Recommended" value={formData.testRecommended} onChange={handleChange} />
              <Input name="remarks" placeholder="Remarks" value={formData.remarks} onChange={handleChange} />
              <Button type="submit">Update</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
