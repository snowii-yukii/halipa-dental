import { Star } from 'lucide-react'
import { text } from 'stream/consumers';

export default function Testimonial() {

    const testimonials = [
        {name: "Murzy Barotoc", star: 5, text: "Highly recommended clinic in Panabo! 🫶 The staff are incredibly friendly, accommodating, and professional. They genuinely care about their patients and make sure everything is going well throughout the recovery process. Dr. Garampiel was very approachable and gentle during the operation. Truly, gaan kaayo ug kamot—I barely felt any pain! Overall, such a great experience. Definitely worth recommending!"},
        {name : "Fleura", star: 5, text: "💯 Would definitely recommend this dental clinic to my friends! The staff are so professional, gentle, and veryy soft spoken. They make you feel so comfortable and at ease throughout your visit. thank you pooo!"},
        {name: "Ressa Mae Porio", star: 5, text: "The place is comfortable, and the staff are very welcoming and accommodating, which made me feel at ease throughout the whole process."},
        {name: "Marister Awa", star: 5, text: "Quality dental clinic, trustworthy. The doctors recommend what's best for you and very gentle in doing with my tooth filling.. Kudos to all staff❤"},
        {name: "Sweety", star: 5, text: "Affordable dental services. The staff are very friendly and make you feel comfortable during the visit. Highly recommended for anyone looking for reliable and budget-friendly dental care in Panabo City."},
        {name: "Venes Comar", star: 5, text: "Quality Dental Service"},
        {name: "Casey Mae Jorgio", star: 5, text: "I highly recommend this clinic! This isn't my first time availing their services and yet they still remain very professional, accomodating and kind every time. Thank you, halipa dental clinic, for the excellent service. 💯"},
        {name: "Merjuly Daquio", star: 5, text: "Very accommodating and but an kaayo ang mga staffs and doctors, highly recommend 🤍"},
        {name: "Reymond Lumandas", star: 5, text: "Always satisfied with the service and well accommodated 🫶❤️"},
    ]

    function getInitial(name: string) {
        const parts = name.trim().split(/\s+/)

        if (parts.length === 1) return parts[0]
        [0]?.toUpperCase() ?? "";

        return `${parts[0][0]}${parts[parts.length - 1]
        [0]}`.toUpperCase()
    }

    const AVATAR_COLORS = [
    "bg-teal-100 text-teal-700",
    "bg-sky-100 text-sky-700",
    "bg-indigo-100 text-indigo-700",
    "bg-emerald-100 text-emerald-700",
    ];
    
    return (
        <>
            <section>
                <div className='border-t border-b border-[#ECE3D8] fade'>
                    <div className='overflow-hidden'>
                        <div className='flex gap-6 p-6 infinite-scroll w-max'>
                            {[...testimonials, ...testimonials].map((testimonial, index) => {
                                
                                const colorClass = AVATAR_COLORS[testimonial.name.charCodeAt(0) % AVATAR_COLORS.length]
                                
                                return (
                                    <div key={index} className='w-80 shrink-0 rounded-xl bg-white p-5 shadow-sm'>
                                        <div className='flex gap-2'>
                                            <div className={`flex justify-center items-center w-10 h-10 rounded-full ${colorClass}`}>
                                            {getInitial(testimonial.name)}
                                            </div>
                                            <div className=''>
                                                <p className='text-sm font-medium text-[#0E0D0C]'>
                                                    {testimonial.name}
                                                </p>
                                                <p className='text-xs text-stone-400'>
                                                    Google Review
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className='flex pt-2 gap-0.5'>
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star key={star} 
                                                className={`h-4 w-4 ${
                                                    star <= testimonial.star
                                                    ? "fill-amber-400 text-amber-400"
                                                    : "fill-slate-200 text-slate-200"
                                                }`}/>
                                            ))}
                                        </div>

                                        <div className='line-clamp-3 pt-4 font-serif text-sm'>
                                            {testimonial.text}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}