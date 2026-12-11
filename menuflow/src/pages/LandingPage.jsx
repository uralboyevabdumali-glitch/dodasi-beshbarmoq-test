import { Link } from 'react-router-dom';
import { QrCode, Smartphone, BarChart3, Globe, ArrowRight, Check } from 'lucide-react';
import Button from '../components/ui/Button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-[#111827] text-white flex items-center justify-center font-bold text-sm">
              M
            </div>
            <span className="font-display font-bold text-lg tracking-tight">MenuFlow</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/menu/caravan-bistro?table=5"
              className="hidden sm:inline-flex text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              Live Demo Menu
            </Link>
            <Link to="/login">
              <Button variant="primary" size="md">
                Sign In
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-gray-200/80 shadow-subtle text-xs font-medium text-gray-600 mb-6">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Multi-Tenant QR Digital Menu & Table Ordering
        </div>
        <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-gray-900 max-w-3xl mx-auto leading-[1.08]">
          The modern dining OS for restaurants & cafes.
        </h1>
        <p className="mt-5 text-base sm:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Launch a fast, multilingual QR menu in minutes. Accept table-aware orders without app downloads, manage your kitchen queue, and track revenue in real time.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/menu/caravan-bistro?table=5">
            <Button variant="primary" size="lg">
              Explore Demo Menu (Table 5)
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="secondary" size="lg">
              Open Admin Dashboard
            </Button>
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
          {[
            {
              icon: Smartphone,
              title: 'Instant Mobile Menu',
              desc: 'Zero app installs. Guests scan and order in Uzbek, Russian, or English.',
            },
            {
              icon: QrCode,
              title: 'Smart Table QRs',
              desc: 'Generate, download PNGs, and print branded QR cards with automatic table detection.',
            },
            {
              icon: BarChart3,
              title: 'Live Kitchen & Analytics',
              desc: 'Real-time order status updates, popular dish tracking, and daily revenue charts.',
            },
            {
              icon: Globe,
              title: 'Multi-Tenant Isolation',
              desc: 'PostgreSQL Row Level Security keeps every restaurant workspace strictly isolated.',
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-card"
              >
                <div className="h-9 w-9 rounded-xl bg-gray-100 text-gray-900 flex items-center justify-center mb-3.5">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900">{f.title}</h3>
                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Plans Preview */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
          {[
            {
              name: 'Starter',
              price: '$0',
              desc: 'Basic digital menu for small cafes.',
              features: ['Up to 25 menu items', 'Up to 5 tables', 'UZ / RU / EN menu'],
            },
            {
              name: 'Professional',
              price: '$29',
              desc: 'Full ordering & table QR workflows.',
              features: ['Unlimited menu items', 'Individual table QR codes', 'Revenue & order analytics'],
              highlight: true,
            },
            {
              name: 'Business',
              price: '$79',
              desc: 'Scale across high-volume venues.',
              features: ['Everything in Professional', 'Unlimited tables', 'Priority support'],
            },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-6 border ${
                plan.highlight
                  ? 'bg-[#111827] text-white border-[#111827] shadow-elevated'
                  : 'bg-white text-gray-900 border-gray-200/80 shadow-card'
              }`}
            >
              <div className="flex items-baseline justify-between">
                <h3 className="text-base font-semibold">{plan.name}</h3>
                <span className="text-2xl font-bold">
                  {plan.price}
                  <span className={`text-xs font-normal ${plan.highlight ? 'text-gray-400' : 'text-gray-500'}`}>
                    /mo
                  </span>
                </span>
              </div>
              <p className={`text-xs mt-1.5 ${plan.highlight ? 'text-gray-300' : 'text-gray-500'}`}>
                {plan.desc}
              </p>
              <ul className="mt-5 space-y-2.5">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-xs">
                    <Check className={`h-3.5 w-3.5 ${plan.highlight ? 'text-blue-400' : 'text-emerald-600'}`} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
