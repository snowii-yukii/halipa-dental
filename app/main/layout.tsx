import type { Metadata } from "next";
import "../globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Halipa Dental Clinic",
  description: "General Dentist, Orthodontics, Aesthetic Dentistry",
};

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
      <>
        <Navbar />
        {children}
      </>
  );
}
