import type { Metadata } from "next";
import "../globals.css";
import { Sidebar } from "lucide-react";

export const metadata: Metadata = {
  title: "Halipa Dental Clinic",
  description: "General Dentist, Orthodontics, Aesthetic Dentistry",
};

export default function StaffLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Sidebar />
      {children}
    </>
  );
}
