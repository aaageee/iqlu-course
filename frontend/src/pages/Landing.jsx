import { useCallback, useEffect, useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Hero from "../components/sections/Hero";
import Teachers from "../components/sections/Teachers";
import Testimonials from "../components/sections/Testimonials";
import Pricing from "../components/sections/Pricing";
import Faq from "../components/sections/Faq";
import Registration from "../features/registration/Registration";
import { getPackages } from "../lib/api";

export default function Landing() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [prefill, setPrefill] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    getPackages(controller.signal)
      .then((data) => {
        setPackages(data);
        setLoadError("");
      })
      .catch((error) => {
        if (error.name !== "AbortError") setLoadError(error.message);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const handleSelect = useCallback((selection) => {
    setPrefill({ ...selection, nonce: Date.now() });
    document.getElementById("daftar")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Teachers />
        <Testimonials />

        {loadError ? (
          <div className="mx-auto w-full max-w-6xl px-5 pt-10 md:px-8">
            <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800" role="alert">
              Daftar harga belum dapat dimuat. Silakan muat ulang halaman. ({loadError})
            </p>
          </div>
        ) : null}

        <Pricing packages={packages} loading={loading} onSelect={handleSelect} />
        <Faq />
        <Registration
          key={prefill?.nonce ?? "awal"}
          packages={packages}
          prefill={prefill}
        />
      </main>
      <Footer />
    </div>
  );
}
