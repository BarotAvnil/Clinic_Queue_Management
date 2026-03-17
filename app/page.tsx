"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { isLoggedIn, clearSession } from "@/lib/api";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn()) {
      clearSession();
      router.push("/login");
    } else {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user.role === "admin") router.push("/admin/users");
        else if (user.role === "doctor") router.push("/doctor/queue");
        else if (user.role === "receptionist") router.push("/queue");
        else router.push("/appointments");
      } else {
        router.push("/appointments");
      }
    }
  }, [router]);

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto p-6">
        <p className="text-slate-400 italic">Redirecting to dashboard...</p>
      </div>
    </div>
  );
}
