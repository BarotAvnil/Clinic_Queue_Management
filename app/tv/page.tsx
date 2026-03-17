"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { QueueEntry } from "@/lib/types";

export default function TVPage() {
  const [data, setData] = useState<QueueEntry[]>([]);
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState("");

  const fetchQueue = async () => {
    const today = new Date().toISOString().split("T")[0];
    const { ok, data: list } = await api.get<QueueEntry[]>(`/queue?date=${today}`);
    if (ok && list) {
      const normalized = (Array.isArray(list) ? list : []).map(item => ({
        ...item,
        status: (item.status?.replace("_", "-") || item.status) as any
      }));
      setData(normalized);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchQueue();
    
    const updateTime = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }));
    updateTime();
    
    const clockInterval = setInterval(updateTime, 1000);
    const queueInterval = setInterval(fetchQueue, 5000 * 2); 
    
    return () => { 
      clearInterval(clockInterval); 
      clearInterval(queueInterval); 
    };
  }, []);

  const current = data.find(i => i.status === "in-progress");
  const upcoming = data.filter(i => i.status === "waiting").slice(0, 5);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans p-10 flex flex-col items-center justify-center">
      <div className="fixed top-10 right-10 text-2xl font-light tabular-nums text-slate-400">
        {time}
      </div>

      <div className="w-full max-w-4xl flex flex-col items-center gap-12 md:gap-20">
        {current ? (
          <div className="text-center animate-in fade-in zoom-in duration-700">
            <h1 className="text-[12rem] md:text-[18rem] font-bold leading-none tracking-tighter text-blue-600 mb-4 drop-shadow-sm">
              {current.tokenNumber}
            </h1>
            <p className="text-4xl md:text-6xl font-light text-slate-800 uppercase tracking-tight">
              {current.patientName || current.appointment?.patient?.name || ""}
            </p>
          </div>
        ) : (
          <div className="text-4xl font-light text-slate-200 uppercase tracking-widest animate-pulse">
            Active Queue
          </div>
        )}

        {upcoming.length > 0 && (
          <div className="w-full max-w-2xl pt-20 border-t border-slate-50">
            <div className="flex flex-col gap-8">
              {upcoming.map((item, idx) => (
                <div 
                  key={item.id} 
                  className="flex justify-between items-baseline opacity-40 transition-opacity hover:opacity-100 duration-500"
                  style={{ opacity: 0.4 - (idx * 0.05) }}
                >
                  <span className="text-4xl md:text-5xl font-bold">{item.tokenNumber}</span>
                  <span className="text-xl md:text-2xl font-light uppercase tracking-tighter">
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
