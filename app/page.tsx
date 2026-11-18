import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">

      <main className="flex-1">
        {/* Hero Section */}
        <section className="min-h-screen relative overflow-hidden border-b border-[#ECE3D8]">
          <div>
            <Link href={'/main'}>
              <div>
                Go to main page
              </div>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

