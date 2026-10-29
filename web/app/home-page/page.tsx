'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BUSINESS_INFO, SERVICES } from '@/lib/config';
import InquiryFormModal from './components/InquiryFormModal';
import FeatureCard from './components/FeatureCard';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');

  function openQuote(service = '') {
    setSelectedService(service);
    setIsModalOpen(true);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#25394d] to-black text-white">
      <nav className="sticky top-0 z-50 px-6 py-4 border-b border-white/10 bg-black/80 backdrop-blur-lg" aria-label="Main navigation">
        <div className="max-w-6xl mx-auto flex justify-between items-center gap-4">
          <Link href="/home-page" className="flex items-center gap-3 text-white hover:opacity-90 transition-opacity">
            <span aria-hidden="true" className="flex w-10 h-10 items-center justify-center rounded bg-[#546778] text-white font-bold">N</span>
            <span className="text-sm font-medium tracking-widest text-gray-200">{BUSINESS_INFO.name}</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm">
            <a href="#about" className="text-gray-300 hover:text-white">About</a>
            <a href="#services" className="text-gray-300 hover:text-white">Services</a>
            <a href="#contact" className="text-gray-300 hover:text-white">Contact</a>
          </div>
          <Link href="/dashboard" className="px-4 py-2 text-sm font-medium border border-white rounded hover:bg-white hover:text-black transition-colors">Demo Dashboard</Link>
        </div>
      </nav>

      <section id="about" className="min-h-[75vh] flex items-center justify-center px-6 py-24">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          <p className="text-white text-xs font-medium tracking-[0.3em] uppercase">Premium Mobile Detailing · Fictional Business Demo</p>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">{BUSINESS_INFO.tagline}</h1>
          <p className="text-gray-300 text-lg">Professional detailing, tailored to you. Explore our services and try the quote-request experience.</p>
          <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
            <button type="button" onClick={() => openQuote()} className="px-8 py-4 bg-[#546778] text-white font-medium rounded hover:opacity-90 transition-opacity">Request a Quote</button>
            <a href="#services" className="px-8 py-4 border border-white text-white font-medium rounded hover:bg-white/10 transition-colors">View Services</a>
          </div>
          <p className="text-sm text-amber-200">This is a demonstration. Please submit fictional customer details only.</p>
        </div>
      </section>

      <section id="services" className="py-24 bg-[#1a2630] scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-center text-white text-3xl md:text-4xl font-bold mb-4">Our Services</h2>
          <p className="text-center text-gray-300 mb-14">Illustrative prices for a fictional business.</p>
          <div className="grid md:grid-cols-3 gap-8">
            {SERVICES.map((service) => <FeatureCard key={service.id} {...service} onSelect={openQuote} />)}
          </div>
        </div>
      </section>

      <section id="contact" className="py-16 px-6 text-center space-y-4">
        <h2 className="text-3xl font-semibold">Have a question about your car?</h2>
        <p className="text-gray-300">Try the customer inquiry demo and follow it through the dashboard.</p>
        <button type="button" onClick={() => openQuote()} className="px-7 py-3 rounded bg-[#546778] font-medium hover:opacity-90">Request a Quote</button>
      </section>

      {isModalOpen && <InquiryFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} initialService={selectedService} />}

      <footer className="py-12 bg-black border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between gap-6 text-sm text-gray-300">
          <div><p className="text-white font-semibold tracking-wider">{BUSINESS_INFO.name}</p><p className="mt-2">Fictional company for ClientFlow demonstrations.</p></div>
          <div className="md:text-right">
            <p>{BUSINESS_INFO.address.street}</p>
            <p>{BUSINESS_INFO.address.city}, {BUSINESS_INFO.address.zipCode}</p>
            <p>{BUSINESS_INFO.address.country}</p>
            <p className="mt-2">{BUSINESS_INFO.phone} · Fictional details</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
