import React, { useState } from "react";
import { Mail, MapPin, Phone, MessageSquare, Send, CheckCircle2, Instagram, Facebook } from "lucide-react";
import { sanitizeWhatsApp } from "../lib/formatter";

interface ContactSectionProps {
  whatsappNumber: string;
}

export default function ContactSection({ whatsappNumber }: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    // Send via WhatsApp direct message link as a neat extra feature:
    const formattedMsg = `Halo Admin VivaBangli,

Saya mengirim pesan hubungi dari form kontak website.

Nama: ${name}
Email: ${email}
Pesan: ${message}

Terima kasih.`;

    const encodedMsg = encodeURIComponent(formattedMsg);
    const cleanedPhone = sanitizeWhatsApp(whatsappNumber);
    const waUrl = `https://wa.me/${cleanedPhone}?text=${encodedMsg}`;

    // Mark as submitted locally for UI feedback
    setSubmitted(true);
    
    // Smooth timer to open WhatsApp link
    setTimeout(() => {
      window.open(waUrl, "_blank");
    }, 1200);
  };

  return (
    <div id="contact-page" className="py-24 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mb-2 font-display">Hubungi Kami</h2>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white font-display">Tinggalkan Pesan</h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed text-sm">
            Apakah Anda memiliki pertanyaan seputar itinerary pariwisata, pemesanan katering berskala besar, atau kerja sama kemitraan? Kami siap melayani Anda.
          </p>
        </div>

        {/* Form and Map Info block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          
          {/* Contact Details Left (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-150/50 dark:border-gray-750 shadow-sm flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm font-display mb-1">Kantor Pusat</h4>
                <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
                  Jl. Linkungan Sinar Baru, Sungailiat, Bangka Belitung, Indonesia
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-150/50 dark:border-gray-750 shadow-sm flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm font-display mb-1">Surel/Email</h4>
                <a href="mailto:info@vivabangli.com" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
                  sabillimaulana190405@gmail.com
                </a>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-150/50 dark:border-gray-750 shadow-sm flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm font-display mb-1">Layanan WhatsApp</h4>
                <a 
                  href={`https://wa.me/${whatsappNumber}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-xs text-gray-500 dark:text-gray-400 hover:text-emerald-500 font-semibold"
                >
                  +{whatsappNumber}
                </a>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-150/50 dark:border-gray-750 shadow-sm">
              <h4 className="font-bold text-gray-900 dark:text-white text-sm font-display mb-1">Owner: Sabilli Maulana</h4>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-3.5 leading-relaxed">Hubungi owner Sabilli Maulana secara langsung atau lihat info serta update harian petualangan kami.</p>
              <div className="flex items-center gap-3">
                <a 
                  href="https://www.instagram.com/sblimlna?igsh=MWlsZzh5bG1vZTZ0" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-10 h-10 rounded-xl bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-600 text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md"
                  title="Instagram Owner"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a 
                  href="https://www.facebook.com/share/1Fr9ragSEN/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md"
                  title="Facebook Owner"
                >
                  <Facebook className="w-5 h-5" />
                </a>
                <a 
                  href={`https://wa.me/${whatsappNumber}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md"
                  title="WhatsApp Owner"
                >
                  <MessageSquare className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Google maps standard placeholder card with static embed */}
            <div className="rounded-2xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700 h-64 bg-gray-100 relative">
              <iframe 
                src="https://maps.google.com/maps?q=Sinar+Baru,+Sungailiat,+Bangka+Belitung&t=&z=14&ie=UTF8&iwloc=&output=embed" 
                className="w-full h-full border-0" 
                allowFullScreen={false} 
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

          </div>

          {/* Form Block Right (8 cols) */}
          <div className="lg:col-span-8">
            <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-3xl border border-gray-100 dark:border-gray-750 shadow-md">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 font-display">Format Pesan Langsung</h3>
              
              {submitted ? (
                <div className="py-12 text-center space-y-4 animate-scaleIn">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-gray-900 dark:text-white font-extrabold text-lg">Pesan Sukses Terkirim!</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                    Terima kasih telah berkomunikasi dengan VivaBangli. Ponsel Anda sedang merutekan pesan WhatsApp chat langsung ke Customer Service kami...
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">Nama Lengkap</label>
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama Anda" 
                        required
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">Email</label>
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.com" 
                        required
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">Tulis Pesan Masukan / Pertanyaan</label>
                    <textarea 
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tulis pesan lengkap isi masukan perjalanan, rincian katering, dll..." 
                      rows={5}
                      required
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      id="contact-form-submit"
                      className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-md shadow-blue-500/10 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>KIRIM PESAN KE WHATSAPP</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
