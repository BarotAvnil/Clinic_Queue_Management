"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { clearSession } from "@/lib/api";

export default function Navbar() {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setRole(user.role);
      } catch (e) {
        setRole(null);
      }
    }
  }, []);

  const handleLogout = () => {
    clearSession();
    router.push("/login");
  };

  return (
    <nav className="flex items-center justify-between p-4 bg-white border border-slate-200 shadow-sm mb-6 max-w-6xl mx-auto rounded-xl mt-4 sticky top-4 z-50">
      <div className="flex gap-6 font-medium overflow-x-auto whitespace-nowrap items-center text-sm">
        <Link href="/" className="font-bold text-slate-900 border-r pr-4">ClinicQueue</Link>
        {role === "admin" && (
          <Link href="/admin/users" className="text-slate-600 hover:text-slate-900 transition-colors">Staff Management</Link>
        )}
        {role === "patient" && (
          <>
            <Link href="/appointments" className="text-slate-600 hover:text-slate-900 transition-colors">Appointments</Link>
            <Link href="/prescriptions" className="text-slate-600 hover:text-slate-900 transition-colors">Prescriptions</Link>
            <Link href="/reports" className="text-slate-600 hover:text-slate-900 transition-colors">Medical Reports</Link>
          </>
        )}
        {role === "doctor" && (
          <Link href="/doctor/queue" className="text-slate-600 hover:text-slate-900 transition-colors">Physician Portal</Link>
        )}
        {role === "receptionist" && (
          <Link href="/queue" className="text-slate-600 hover:text-slate-900 transition-colors">Queue Dashboard</Link>
        )}
      </div>
      <Button onClick={handleLogout} variant="ghost" size="sm" className="text-slate-500 hover:text-red-600 transition-colors">
        Sign Out
      </Button>
    </nav>
  );
}
