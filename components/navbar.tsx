"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  return (
    <nav className="flex items-center justify-between p-4 bg-gray-100 shadow-sm mb-6 max-w-5xl mx-auto rounded mt-4">
      <div className="flex gap-4 font-semibold overflow-x-auto whitespace-nowrap">
        <Link href="/">Home</Link>
        <Link href="/admin/users">Users</Link>
        <Link href="/appointments">Appointments</Link>
        <Link href="/queue">Receptionist Queue</Link>
        <Link href="/doctor/queue">Doctor Queue</Link>
        <Link href="/prescriptions">Prescriptions</Link>
        <Link href="/reports">Reports</Link>
      </div>
      <Button onClick={handleLogout} variant="destructive">
        Logout
      </Button>
    </nav>
  );
}
