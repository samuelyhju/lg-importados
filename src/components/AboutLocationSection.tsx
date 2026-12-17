import { MapPin, Clock, Phone, Instagram, ExternalLink, ShieldCheck, Award, Store } from 'lucide-react';
import { StoreSettings } from '../types/store';
import { STORE_ASSETS, buildGoogleMapsLink, buildWhatsAppLink } from '../data/defaultData';

interface AboutLocationSectionProps {
  settings: StoreSettings;
}

export function AboutLocationSection({ settings }: AboutLocationSectionProps) {
  const cleanInsta = settings.instagram.replace(/^@/, '').trim();

  return (
    <>
      {/* Sobre Section */}
      <section id="sobre" className="py-16 lg:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Brand Story & Differentiators */}
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                Sobre a Empresa
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
                Referência em iPhones, Eletrônicos e Acessórios Originais
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed whitespace-pre-line">
                {settings.aboutText}
              </p>

              {settings.ownerName && (
                <p className="mt-4 text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">Responsável:</span>{' '}
                  {settings.ownerName}
                </p>
              )}

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200">
                <div>
                  <Award className="w-5 h-5 text-[#0A2540]" />
                  <p className="mt-2 font-display text-sm font-bold text-slate-900">
                    +2.000 iPhones
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Entregues com procedência comprovada
                  </p>
                </div>
                <div>
                  <ShieldCheck className="w-5 h-5 text-[#0A2540]" />
                  <p className="mt-2 font-display text-sm font-bold text-slate-900">
                    Autorizada X-One
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Películas blindadas e acessórios Eskilo
                  </p>
                </div>
                <div>
                  <Store className="w-5 h-5 text-[#0A2540]" />
                  <p className="mt-2 font-display text-sm font-bold text-slate-900">
                    Loja Física
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Atendimento presencial no Centro
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Real Interior Store Photos */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white aspect-[4/5]">
                <img
                  src={STORE_ASSETS.casesWall}
                  alt="Vitrine de capas e proteção na loja física LG Importados"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white aspect-[4/5]">
                <img
                  src={STORE_ASSETS.accessoriesWall}
                  alt="Parede de acessórios originais X-One, cabos, fontes e fones na LG Importados"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Localização Section */}
      <section id="localizacao" className="py-16 lg:py-24 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left: Store Location & Contact Card */}
            <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                  Visite Nossa Loja
                </p>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 tracking-tight">
                  Localização e Horários
                </h2>

                <div className="mt-8 space-y-5">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#0A2540] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-slate-500">Endereço</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {settings.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock className="w-5 h-5 text-[#0A2540] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Horário de Funcionamento
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {settings.hours}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="w-5 h-5 text-[#0A2540] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        WhatsApp e Telefone
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                        {settings.whatsapp}
                        {settings.landline ? ` · Fixo: ${settings.landline}` : ''}
                      </p>
                    </div>
                  </div>

                  {cleanInsta && (
                    <div className="flex items-start gap-3.5">
                      <Instagram className="w-5 h-5 text-[#0A2540] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Instagram</p>
                        <a
                          href={`https://instagram.com/${cleanInsta}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-[#1D4ED8] hover:underline"
                        >
                          <span>@{cleanInsta}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap gap-3">
                <a
                  href={buildGoogleMapsLink(settings.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0A2540] text-white text-sm font-semibold hover:bg-[#071A2E] transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Abrir rota no Google Maps</span>
                </a>
                <a
                  href={buildWhatsAppLink(
                    settings.whatsapp,
                    'Olá! Gostaria de falar com a loja LG Importados em Porto Nacional.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100 transition-colors"
                >
                  <span>Chamar no WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Right: Storefront Architectural Photo Card */}
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-[#0A2540] relative min-h-[340px]">
              <img
                src={STORE_ASSETS.facade}
                alt="Fachada da loja LG Importados na Av. Joaquim Aires, 2065, Centro, Porto Nacional - TO"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-6 text-white">
                <p className="font-display text-base font-bold">
                  {settings.companyName} — Centro, Porto Nacional - TO
                </p>
                <p className="mt-0.5 text-xs text-slate-200">
                  Estacionamento fácil em frente à loja na Av. Joaquim Aires, 2065.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
