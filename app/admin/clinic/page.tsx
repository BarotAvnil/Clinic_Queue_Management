"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminClinic() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchClinic = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return router.push("/login");
      const res = await fetch("https://cmsback.sampaarsh.cloud/admin/clinic", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (res.ok) {
        setData(json.data || json.result || json || {});
      } else {
        window.alert(json.error || "Failed to fetch");
      }
    } catch (e) {
      window.alert("Something went wrong. Try again.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchClinic();
  }, [router]);

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Clinic Info (Admin)</h1>
        <Card className="p-6 border rounded shadow-sm">
          {loading ? (
            <p>Loading...</p>
          ) : !data ? (
            <p className="p-4 text-center">No records found.</p>
          ) : (
            <div className="flex flex-col gap-2">
              <p><strong>Name:</strong> {data.name}</p>
              <p><strong>Code:</strong> {data.code}</p>
              <p><strong>Users:</strong> {data.userCount}</p>
              <p><strong>Appointments:</strong> {data.appointmentCount}</p>
              <p><strong>Queue:</strong> {data.queueCount}</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
