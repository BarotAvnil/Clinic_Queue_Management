export interface Patient {
  id?: number;
  name: string;
  phone?: string;
  email?: string;
}

export interface Appointment {
  id: number;
  patientId: number;
  doctorId: number;
  date: string;
  timeSlot: string;
  status: string;
  patient?: Patient;
}

export interface QueueEntry {
  id: number;
  appointmentId: number;
  tokenNumber: string;
  status: "waiting" | "in-progress" | "done" | "skipped";
  appointment?: Appointment;
  patientName?: string; 
}

export interface Medicine {
  name: string;
  dosage: string;
  duration: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "doctor" | "receptionist" | "patient";
  phone?: string;
}

export interface ClinicInfo {
  name: string;
  code: string;
  userCount: number;
  appointmentCount: number;
  queueCount: number;
}
