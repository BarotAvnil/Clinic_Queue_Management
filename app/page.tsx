"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    } else {
      router.push("/appointments");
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
