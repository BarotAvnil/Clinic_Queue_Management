"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function AdminUsers() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "", phone: "" });
  const [editId, setEditId] = useState<any>(null);
  const router = useRouter();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return router.push("/login");
      const res = await fetch("https://cmsback.sampaarsh.cloud/admin/users", {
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
    fetchUsers();
  }, [router]);

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCreate = async (e: any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("https://cmsback.sampaarsh.cloud/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setOpenCreate(false);
        setFormData({ name: "", email: "", password: "", role: "", phone: "" });
        fetchUsers();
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
      name: item.name || "", 
      email: item.email || "", 
      password: "", 
      role: item.role || "", 
      phone: item.phone || "" 
    });
    setOpenEdit(true);
  };

  const handleEdit = async (e: any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://cmsback.sampaarsh.cloud/admin/users/${editId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setOpenEdit(false);
        fetchUsers();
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
      const res = await fetch(`https://cmsback.sampaarsh.cloud/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchUsers();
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
          <h1 className="text-2xl font-bold">Admin Users</h1>
          <Dialog open={openCreate} onOpenChange={setOpenCreate}>
            <DialogTrigger asChild>
              <Button>Create User</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create User</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="flex flex-col gap-4 mt-4">
                <Input name="name" placeholder="Name" value={formData.name} onChange={handleChange} />
                <Input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} />
                <Input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} />
                <Input name="role" placeholder="Role (receptionist, patient, doctor)" value={formData.role} onChange={handleChange} />
                <Input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} />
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
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.id}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.email}</TableCell>
                    <TableCell>{item.role}</TableCell>
                    <TableCell>{item.phone}</TableCell>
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
              <DialogTitle>Edit User</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEdit} className="flex flex-col gap-4 mt-4">
              <Input name="name" placeholder="Name" value={formData.name} onChange={handleChange} />
              <Input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} />
              <Input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} />
              <Input name="role" placeholder="Role" value={formData.role} onChange={handleChange} />
              <Input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} />
              <Button type="submit">Update</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
