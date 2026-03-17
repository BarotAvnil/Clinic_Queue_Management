"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || token === "undefined" || token === "null") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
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
        <p>Loading...</p>
      </div>
    </div>
  );
}
