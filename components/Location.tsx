import { Clock, Mail, Map, MapPin, Phone, Pin } from "lucide-react";


export default function Location() {

    return (
        <>
            <section className="min-h-[75vh] grid grid-cols-1 lg:grid-cols-2 justify-center items-center p-6 border-b border-[#ECE3D8]">
                <div className="flex flex-col items-center justify-center gap-2">
                    <h3 className="text-xl text-[#CBB8A1]">Our Location</h3>
                    <h1 className="text-3xl font-bold">Panabo City</h1>
                    <p className="flex items-center gap-1 "><Phone className="w-4 h-4 text-[#CBB8A1]"/>+63 967 5434 304</p>
                    <p className="flex items-center gap-1"><Clock className="w-4 h-4 text-[#CBB8A1]"/>Mon - Sat: 9:00 AM - 6:00 PM</p>
                    <p className="flex items-center gap-1">Door 1, 2nd Floor, Barrios Building, Quezon St,</p>
                    <p>New Pandan, Panabo, 8105 Davao del Norte</p>
                </div>
                <div className="flex items-center justify-center lg:block">
                    <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1663.914018852605!2d125.68380547367286!3d7.300207829949952!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x32f945ca8c50d2df%3A0xff89c623c1e8760!2sHalipa%20Dental%20Clinic!5e0!3m2!1sen!2sph!4v1796481721222!5m2!1sen!2sph" loading="lazy" className="border border-black rounded-2xl h-90 lg:h-140 w-full"></iframe>
                </div>
            </section>
        </>
    )
}