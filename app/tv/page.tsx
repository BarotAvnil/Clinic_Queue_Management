"use client";

import { useState, useEffect } from "react";

export default function TVPage() {
  const [data, setData] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState("");

  const fetchQueue = async () => {
    try {
      const token = localStorage.getItem("token");
      const today = new Date().toISOString().split("T")[0];
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue?date=${today}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const json = await res.json();
      if (res.ok) {
        const list = json.data || json.result || json || [];
        setData(Array.isArray(list) ? list : []);
      }
    } catch (e) {
      console.error("Failed to fetch queue", e);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchQueue();
    const updateTime = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }));
    updateTime();
    const clockInterval = setInterval(updateTime, 1000);
    const queueInterval = setInterval(fetchQueue, 5000);
    return () => { clearInterval(clockInterval); clearInterval(queueInterval); };
  }, []);

  const current = data.find(i => i.status === "in_progress");
  const upcoming = data.filter(i => i.status === "waiting").slice(0, 5);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans p-10 flex flex-col items-center justify-center">
      <div className="fixed top-10 right-10 text-2xl font-light tabular-nums text-slate-400">
        {time}
      </div>

      <div className="w-full max-w-4xl flex flex-col items-center gap-20">
        {current ? (
          <div className="text-center">
            <h1 className="text-[18rem] font-bold leading-none tracking-tighter text-blue-600 mb-4">
              {current.tokenNumber}
            </h1>
            <p className="text-6xl font-light text-slate-800 uppercase tracking-tight">
              {current.patientName || current.appointment?.patient?.name || ""}
            </p>
          </div>
        ) : (
          <div className="text-4xl font-light text-slate-200 uppercase tracking-widest">
            Queue Ready
          </div>
        )}

        {upcoming.length > 0 && (
          <div className="w-full max-w-2xl pt-20 border-t border-slate-50">
            <div className="flex flex-col gap-6">
              {upcoming.map((item) => (
                <div key={item.id} className="flex justify-between items-baseline opacity-40">
                  <span className="text-5xl font-bold">{item.tokenNumber}</span>
                  <span className="text-2xl font-light uppercase tracking-tighter">
                    {item.patientName || item.appointment?.patient?.name || ""}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
