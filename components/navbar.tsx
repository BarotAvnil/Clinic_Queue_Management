"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      setRole(user.role);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <nav className="flex items-center justify-between p-4 bg-gray-100 shadow-sm mb-6 max-w-5xl mx-auto rounded mt-4">
      <div className="flex gap-4 font-semibold overflow-x-auto whitespace-nowrap">
        <Link href="/">Home</Link>
        {role === "admin" && (
          <>
            <Link href="/admin/users">Admin Dashboard</Link>
          </>
        )}
        {role === "patient" && (
          <>
            <Link href="/appointments">Appointments</Link>
            <Link href="/prescriptions">Prescriptions</Link>
            <Link href="/reports">Reports</Link>
          </>
        )}
        {role === "doctor" && (
          <>
            <Link href="/doctor/queue">Doctor Queue</Link>
          </>
        )}
        {role === "receptionist" && (
          <>
            <Link href="/queue">Queue (Receptionist)</Link>
          </>
        )}
      </div>
      <Button onClick={handleLogout} variant="destructive">
        Logout
      </Button>
    </nav>
  );
}

