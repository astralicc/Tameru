import React from "react";
import { ChevronDown, ArrowRight } from "lucide-react";

function Navbar() {
    return (
        <nav className="sticky top-0 z-50 w-full bg-white/10 backdrop-blur-md border-b border-white/20 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    
                    {/* Bagian Logo */}
                    <div className="flex-shrink-0">
                        <h1 className="text-2xl font-bold font-sans bg-gradient-to-r from-ungu-muda to-ungu-tua bg-clip-text text-transparent">
                            Tameru
                        </h1>
                    </div>

                    {/* Bagian Navlink */}
                    <div className="hidden md:block">
                        <ul className="flex space-x-8">
                            <li>
                                <a href="#" className="text-gray-600 hover:text-ungu-tua font-medium transition">Beranda</a>
                            </li>
                            <li>
                                <a href="#" className="text-gray-600 hover:text-ungu-tua font-medium transition">Fitur</a>
                            </li>
                            <li>
                                <a href="#" className="text-gray-600 hover:text-ungu-tua font-medium transition">Cara kerja</a>
                            </li>
                        </ul>
                    </div>

                    <div className="md:block">
                        <button className="gap-2 items-center flex bg-gradient-to-r from-ungu-muda to-ungu-tua text-white px-5 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition">
                            Get Started
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>

                </div>
            </div>
        </nav>
    );
}

export default Navbar;