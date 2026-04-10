import React from 'react';
import { ArrowRight, Wallet, LineChart, Target, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Landing = () => {
    return (
        <div className="min-h-screen bg-bg-tameru font-sans">
            {/* Hero Section */}

            <Navbar />

            <section className="max-w-7xl mx-auto px-6 py-20 md:py-32 flex flex-col md:flex-row items-center justify-between gap-12">

                {/* Konten Kiri */}
                <div className="max-w-2xl text-center md:text-left">
                    <h1 className="text-4xl md:text-6xl font-extrabold text-indigo-900 leading-tight">
                        Kelola Uangmu Lebih <br />
                        <span className="bg-gradient-to-r from-ungu-muda to-ungu-tua bg-clip-text text-transparent">
                            Mudah dengan Tameru
                        </span>
                    </h1>
                    <p className="mt-6 text-lg md:text-xl text-indigo-800/80 font-medium max-w-lg">
                        Mulai menabung, atur keuangan, dan capai tujuan finansialmu
                    </p>

                    <div className="mt-10 flex flex-wrap justify-center md:justify-start gap-4">
                        <button className="bg-ungu-muda hover:bg-ungu-tua text-white px-8 py-4 rounded-xl font-bold shadow-lg transition-all active:scale-95">
                            Mulai Sekarang
                        </button>
                        <button className="bg-white/50 hover:bg-white/80 text-indigo-900 px-8 py-4 rounded-xl font-bold backdrop-blur-sm transition-all">
                            Pelajari Lebih Lanjut
                        </button>
                    </div>
                </div>

                {/* Gambar Kanan (Placeholder untuk Ilustrasi) */}
                <div className="relative w-full max-w-md">
                    <div className="absolute -inset-4 bg-white/20 blur-3xl rounded-full"></div>
                    <img
                        src="https://img.freepik.com/free-vector/financial-administration-abstract-concept-vector-illustration-corporate-financial-management-capital-flow-accounting-department-planning-budget-data-analysis-report-abstract-metaphor_335657-2933.jpg"
                        alt="Finansial Ilustrasi"
                        className="relative drop-shadow-2xl rounded-3xl"
                    />
                </div>
            </section>

            {/* Features Section */}
            <section className="max-w-7xl mx-auto px-6 pb-24">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <FeatureCard
                        icon={<Wallet className="text-ungu-muda" />}
                        title="Catat Pemasukan & Pengeluaran"
                        desc="Pantau semua arus kas dengan mudah."
                    />
                    <FeatureCard
                        icon={<LineChart className="text-ungu-muda" />}
                        title="Grafik Keuangan"
                        desc="Lihat perkembanganmu secara visual."
                    />
                    <FeatureCard
                        icon={<Target className="text-ungu-muda" />}
                        title="Target Tabungan"
                        desc="Tetapkan dan capai tujuanmu."
                    />
                    <FeatureCard
                        icon={<ShieldCheck className="text-ungu-muda" />}
                        title="Keamanan Data"
                        desc="Data pribadi aman dan terenkripsi."
                    />
                </div>
            </section>

            {/* Dashboard Feature Section */}
            <section className="max-w-7xl mx-auto px-6 py-20 flex flex-col md:flex-row items-center gap-16">

                {/* Bagian Gambar (Dashboard Mockup) */}
                <div className="w-full md:w-3/5 relative">
                    {/* Efek Cahaya di belakang gambar */}
                    <div className="absolute -top-10 -left-10 w-64 h-64 bg-ungu-muda/30 blur-[100px] rounded-full"></div>

                    <div className="relative bg-white/40 backdrop-blur-xl border border-white/60 p-4 rounded-[2.5rem] shadow-2xl">
                        {/* Mockup Header Dashboard */}
                        <div className="bg-gradient-to-r from-ungu-muda to-ungu-tua w-full h-12 rounded-t-[1.5rem] flex items-center px-6 justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-white/20 rounded-lg flex items-center justify-center">
                                    <div className="w-3 h-3 bg-white rounded-full"></div>
                                </div>
                                <span className="text-white font-bold text-sm">Tameru</span>
                            </div>
                            <div className="flex gap-2">
                                <div className="w-6 h-2 bg-white/30 rounded-full"></div>
                                <div className="w-2 h-2 bg-white/30 rounded-full"></div>
                            </div>
                        </div>

                        {/* Mockup Content Dashboard */}
                        <div className="bg-white/80 p-6 rounded-b-[1.5rem] flex gap-4 min-h-[300px]">
                            {/* Sidebar Mockup */}
                            <div className="w-1/4 space-y-3">
                                <div className="h-8 bg-ungu-muda/10 rounded-lg w-full"></div>
                                <div className="h-6 bg-gray-100 rounded-lg w-4/5"></div>
                                <div className="h-6 bg-gray-100 rounded-lg w-3/4"></div>
                                <div className="h-6 bg-gray-100 rounded-lg w-4/5"></div>
                            </div>

                            {/* Main Area Mockup */}
                            <div className="flex-1 space-y-6">
                                <div className="h-10 bg-white border border-gray-100 rounded-xl w-1/2 shadow-sm p-2">
                                    <div className="h-full bg-gray-50 rounded-md w-3/4"></div>
                                </div>

                                {/* Chart Mockup */}
                                <div className="flex items-end gap-2 h-32 pt-4">
                                    {[40, 60, 30, 80, 50, 90, 45].map((h, i) => (
                                        <div
                                            key={i}
                                            style={{ height: `${h}%` }}
                                            className="flex-1 bg-gradient-to-t from-ungu-muda/40 to-ungu-muda rounded-t-sm"
                                        ></div>
                                    ))}
                                </div>

                                {/* Transaction List Mockup */}
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                        <div className="flex gap-3">
                                            <div className="w-8 h-8 bg-green-100 rounded-full"></div>
                                            <div className="space-y-1">
                                                <div className="h-3 bg-gray-200 rounded w-20"></div>
                                                <div className="h-2 bg-gray-100 rounded w-12"></div>
                                            </div>
                                        </div>
                                        <div className="h-3 bg-green-500/20 rounded w-16"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bagian Teks */}
                <div className="w-full md:w-2/5">
                    <h2 className="text-3xl md:text-5xl font-bold text-indigo-900 leading-tight">
                        Pantau semua keuanganmu dalam satu <span className="text-ungu-tua">dashboard</span> sederhana.
                    </h2>
                    <p className="mt-6 text-indigo-800/70 text-lg leading-relaxed">
                        Lupakan kerumitan mencatat manual. Dengan Tameru, semua transaksi, grafik pemasukan,
                        dan target tabungan tersaji secara visual dan mudah dipahami.
                    </p>

                    <div className="mt-8 flex items-center gap-4 text-ungu-tua font-bold cursor-pointer group">
                        <span>Lihat Fitur Dashboard</span>
                        <div className="p-2 bg-white rounded-full shadow-sm group-hover:translate-x-2 transition-transform">
                            <ArrowRight size={20} />
                        </div>
                    </div>
                </div>
            </section>

            <Footer />

        </div>
    );
};

// Komponen Card Kecil agar rapi
const FeatureCard = ({ icon, title, desc }) => (
    <div className="bg-white/60 backdrop-blur-md p-6 rounded-2xl border border-white/40 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
        <div className="bg-white p-3 rounded-xl w-fit shadow-sm mb-4">
            {icon}
        </div>
        <h3 className="font-bold text-indigo-900 mb-2 leading-tight">{title}</h3>
        <p className="text-sm text-indigo-800/70">{desc}</p>
    </div>
);

export default Landing;