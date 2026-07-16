// Application type definitions

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  token?: string;
}

export interface EmergencyAlert {
  id: string;
  title: string;
  category: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "INFO";
  description: string;
  area: string;
  time: string;
  source: string;
}

export interface SOSReport {
  id: string;
  userId: string;
  name: string;
  phone: string;
  type: string;
  gps: { lat: number; lng: number };
  time: string;
  battery: number;
  description: string;
  photo?: string;
  voice?: string;
  severity?: number;
  priority?: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  summary?: string;
  status: "PENDING" | "DISPATCHED" | "RESOLVED";
  synced?: boolean;
}

export interface MedicalProfile {
  userId: string;
  bloodGroup: string;
  conditions: string;
  allergies: string;
  medications: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  insuranceDetails: string;
  otherNeeds?: string;
  organDonor?: string;
  doctorName?: string;
  doctorPhone?: string;
  height?: string;
  weight?: string;
  dob?: string;
  dnrStatus?: string;
}

export interface ResourceShare {
  id: string;
  userId: string;
  type: "Food" | "Water" | "Medicine" | "Blankets" | "Charging Station" | "Shelter";
  name: string;
  description: string;
  gps: { lat: number; lng: number };
  quantity: string;
  contact: string;
  time: string;
  synced?: boolean;
}

export interface MissingPerson {
  id: string;
  name: string;
  age: number;
  lastSeen: string;
  description: string;
  contactNumber: string;
  photo?: string;
  status: "MISSING" | "FOUND";
  time: string;
  synced?: boolean;
}

export interface FirstAidItem {
  id: string;
  title: string;
  category: string;
  steps: string[];
  tips: string[];
  icon: string;
}
