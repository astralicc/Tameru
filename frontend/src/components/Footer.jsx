import React from 'react';
import { 
  IconBrandInstagram, 
  IconBrandX, 
  IconBrandFacebook, 
  IconCreditCard,
  IconArrowRight 
} from '@tabler/icons-react';

const Footer = () => {
    return (
        <footer className="bg-gray-950 text-gray-400 py-16 px-6 font-sans">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">

                    {/* Kolom 1: Logo & Deskripsi */}
                    <div className="col-span-1 md:col-span-1">
                        <h2 className="text-3xl font-bold bg-gradient-to-r from-ungu-muda to-ungu-tua bg-clip-text text-transparent mb-6">
                            Tameru
                        </h2>
                        <p className="text-sm leading-relaxed mb-8">
                            Solusi cerdas untuk mengelola keuangan pribadi.
                            Membantu visioner menggapai kebebasan finansial
                            dengan pencatatan yang presisi dan visual.
                        </p>
                        {/* Social Icons */}
                        <div className="flex gap-4">
                            <SocialIcon icon={<IconBrandInstagram size={18} />} />
                            <SocialIcon icon={<IconBrandX size={18} />} />
                            <SocialIcon icon={<IconCreditCard size={18} />} />
                        </div>
                    </div>

                    {/* Kolom 2: Experiences */}
                    <div>
                        <h3 className="text-white font-semibold mb-6">Experiences</h3>
                        <ul className="space-y-4 text-sm">
                            <FooterLink label="Dashboard" />
                            <FooterLink label="Pencatatan Otomatis" />
                            <FooterLink label="Target Tabungan" />
                            <FooterLink label="Laporan Bulanan" />
                            <FooterLink label="Keamanan Data" />
                        </ul>
                    </div>

                    {/* Kolom 3: Company */}
                    <div>
                        <h3 className="text-white font-semibold mb-6">Company</h3>
                        <ul className="space-y-4 text-sm">
                            <FooterLink label="Tentang Kami" />
                            <FooterLink label="Partner Kami" />
                            <FooterLink label="Karir" />
                            <FooterLink label="Blog" />
                            <FooterLink label="Kontak" />
                        </ul>
                    </div>

                    {/* Kolom 4: Legal */}
                    <div>
                        <h3 className="text-white font-semibold mb-6">Legal</h3>
                        <ul className="space-y-4 text-sm">
                            <FooterLink label="Terms of Service" />
                            <FooterLink label="Privacy Policy" />
                            <FooterLink label="Cookie Policy" />
                            <FooterLink label="License" />
                        </ul>
                    </div>

                </div>

                {/* Garis Pemisah */}
                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-xs">
                        © 2026 Tameru. All rights reserved.
                    </p>

                    {/* Payment Icons Placeholder */}
                    <div className="flex gap-4 opacity-50 grayscale hover:grayscale-0 transition-all">
                        <IconCreditCard size={20} />
                        <div className="w-8 h-5 bg-gray-700 rounded-sm"></div>
                        <div className="w-8 h-5 bg-gray-700 rounded-sm"></div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

const FooterLink = ({ label }) => (
    <li>
        <a href="#" className="hover:text-white transition-colors duration-300">
            {label}
        </a>
    </li>
);

const SocialIcon = ({ icon }) => (
    <a href="#" className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center hover:bg-ungu-tua hover:text-white transition-all duration-300">
        {icon}
    </a>
);

export default Footer;