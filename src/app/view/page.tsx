'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Camera, Phone, Instagram, Mail, ExternalLink } from 'lucide-react';
import { getMicrositeById } from '@/lib/storage';
import { Microsite } from '@/types';

export default function ViewPage() {
  const searchParams = useSearchParams();
  const [site, setSite] = useState<Microsite | null>(null);
  const id = searchParams.get('id');

  useEffect(() => {
    if (id) {
      const microsite = getMicrositeById(id);
      setSite(microsite);
    }
  }, [id]);

  if (!site) {
    return (
      
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Camera className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Microsite Tidak Ditemukan</h2>
          <p className="text-gray-600">ID microsite tidak valid atau sudah dihapus</p>
        </div>
      
    );
  }

  const handleCTA = () => {
    if (site.ctaType === 'whatsapp' && site.whatsapp) {
      window.open('https://wa.me/' + site.whatsapp, '_blank');
    } else if (site.ctaType === 'custom' && site.ctaLink) {
      window.open(site.ctaLink, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 p-8 text-center text-white">
          <h1 className="text-2xl font-bold mb-2">{site.businessName}</h1>
          <p className="text-emerald-50 text-sm">{site.description}</p>
        </div>

        {site.gallery && site.gallery.length > 0 && (
          <div className="grid grid-cols-3 gap-2 p-4">
            {site.gallery.map((img, idx) => (
              <div key={idx} className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
                <img src={img} alt={'Product ' + (idx + 1)} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}

       <div className="p-6 space-y-4">
        {site.whatsapp && (
            <a
            href={'https://wa.me/' + site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 bg-green-50 rounded-xl hover:bg-green-100 transition"
            >
            <Phone className="w-5 h-5 text-green-600" />
            <span className="text-gray-700">WhatsApp</span>
            </a>
        )}

        {site.instagram && (
            <a
            href={'https://instagram.com/' + site.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 bg-pink-50 rounded-xl hover:bg-pink-100 transition"
            >
            <Instagram className="w-5 h-5 text-pink-600" />
            <span className="text-gray-700">@{site.instagram}</span>
            </a>
        )}

        {site.email && (
            <a
            href={'mailto:' + site.email}
            className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition"
            >
            <Mail className="w-5 h-5 text-blue-600" />
            <span className="text-gray-700">{site.email}</span>
            </a>
        )}
    </div>


        {((site.ctaType === 'whatsapp' && site.whatsapp) || (site.ctaType === 'custom' && site.ctaLink)) && (
          <div className="p-6 pt-0">
            <button
              onClick={handleCTA}
              className="w-full bg-emerald-600 text-white py-4 rounded-xl font-semibold hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
            >
              {site.ctaText}
              <ExternalLink className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="p-6 pt-0 text-center">
          <p className="text-xs text-gray-400">Powered by Microsite Builder</p>
        </div>
      </div>
    </div>
  );
}