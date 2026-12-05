import Image from "next/image"
import dentists from "@/assets/dentists.jpg"


export default function About() {

    
    return(
        <>
            <section className="min-h-[75vh] p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 items-center overflow-x-hidden border-b border-[#ECE3D8]">
                    <div className="flex justify-center p-6 lg:pl-30">
                        <div className="max-w-md overflow-hidden rounded-2xl border-[#ECE3D8] shadow-md">
                            <Image
                                src={dentists}
                                alt="dentists"
                                className="object-cover"
                            />
                        </div>
                    </div> 
                    <div className="flex flex-col gap-6 p-6">
                        <h3 className="text-1xl lg:text-2xl text-[#CBB8A1]">Who We Are?</h3>
                        <h1 className="text-3xl lg:text-5xl">About Us</h1>
                        <div className="text-md lg:text-lg w-full max-w-xl flex flex-col gap-4 text-justify">
                            <p>Halipa Dental Clinic is built on the foundation of being accommodating and friendly, offering affordable but qualitative services, and being conveniently located near you. We strive to provide a positive and welcoming environment for our clients and employees alike.</p>
                            <p>Our commitment to quality means that we use only the best materials and techniques to ensure that our services meet your expectations and exceed them.</p>
                            <p>Our convenient location means that you won't have to travel far to take advantage of our services, making it easy for you to fit us into your busy schedule.</p>
                            <p>So whether you're looking for a regular dental check up or a complete dental rehabilitation, we've got you covered.</p>
                        </div>
                    </div>
            </section>
        </>
    )
}