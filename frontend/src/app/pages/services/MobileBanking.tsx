import { Link } from 'react-router-dom';
import {
  ArrowLeftRight, Check, Headset, History, MapPin, QrCode, Receipt,
  ShieldCheck, Smartphone, SmartphoneCharging, Wallet,
} from 'lucide-react';
import { ServicePage } from '../../components/common/ServiceSections';
import { SectionHeading, serif } from '../../components/common/PageHero';

const highlights = [
  { value: '24/7', label: 'Access to your account' },
  { value: 'Instant', label: 'Transfers with UPI and IMPS' },
  { value: 'Secure', label: 'MPIN and OTP protected' },
];

const features = [
  { icon: Wallet, title: 'Check account balance', text: 'See your balance and account details at any time.' },
  { icon: ArrowLeftRight, title: 'Fund transfers', text: 'Send money within the bank or to other banks.' },
  { icon: Receipt, title: 'Pay bills', text: 'Pay electricity, water, gas and other utility bills.' },
  { icon: QrCode, title: 'UPI payments', text: 'Scan a QR code or pay to a UPI ID in seconds.' },
  { icon: SmartphoneCharging, title: 'Mobile recharge', text: 'Recharge prepaid mobile and DTH connections.' },
  { icon: History, title: 'Transaction history', text: 'View recent transactions and a mini statement.' },
  { icon: MapPin, title: 'Locate branches & ATMs', text: 'Find the nearest branch with address and phone.' },
  { icon: Headset, title: 'Customer support', text: 'Reach the bank for help straight from the app.' },
];

const steps = [
  { title: 'Register your mobile number', text: 'Make sure the mobile number you use is registered with your account. If it is not, visit your branch to update it.' },
  { title: 'Download the app', text: 'Install the bank’s mobile banking app on your smartphone from the official app store.' },
  { title: 'Verify and set your MPIN', text: 'Verify your number with the OTP sent by SMS, then create your login and transaction MPIN.' },
  { title: 'Start banking', text: 'Sign in with your MPIN to check balances, transfer funds and pay bills.' },
];

const requirements = [
  'An active savings or current account with the bank',
  'A mobile number registered with your account',
  'A smartphone with an internet connection',
];

const safetyTips = [
  'Never share your MPIN, password or OTP with anyone, including bank staff.',
  'Download the app only from the official app store, never from a link in a message.',
  'Do not use mobile banking on public or shared Wi-Fi networks.',
  'Lock your phone, and inform your branch at once if it is lost or stolen.',
  'Check your SMS alerts and report any transaction you did not make.',
];

export function MobileBanking() {
  return (
    <ServicePage path="/services/mobile-banking" cta={false}>
      {/* Overview */}
      <section className="pt-10 md:pt-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <SectionHeading eyebrow="Overview" title="Your Bank, Wherever You Are" className="mb-5" />
              <p className="text-slate-600 text-base leading-relaxed">
                Mobile Banking brings your Gandhi Co-operative Urban Bank account to your smartphone. Check your
                balance, transfer funds, pay bills and make UPI payments at any time, without visiting a branch.
                Every sign-in and transaction is protected, so banking on the move stays as safe as banking at the counter.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-3 divide-x divide-brand-navy/10 bg-white rounded-sm border border-brand-navy/10">
              {highlights.map((item) => (
                <div key={item.label} className="px-3 py-5 text-center">
                  <p className={`${serif} text-xl md:text-2xl text-brand-navy`}>{item.value}</p>
                  <p className="mt-1.5 text-[11px] leading-snug text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="pt-10 md:pt-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading eyebrow="What You Can Do" title="Key Features" className="mb-6 md:mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group bg-white rounded-sm border border-brand-navy/10 p-4 md:p-5 transition-colors hover:border-brand-gold/60"
              >
                <feature.icon strokeWidth={1.5} className="w-5 h-5 text-brand-gold-dark mb-3" />
                <h3 className="text-sm font-semibold text-brand-navy">{feature.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Getting started and what you need */}
      <section className="pt-10 md:pt-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-7">
              <SectionHeading eyebrow="Getting Started" title="How to Register" className="mb-6" />
              <ol className="space-y-4">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className={`${serif} flex-shrink-0 w-8 h-8 rounded-full border border-brand-gold/60 flex items-center justify-center text-sm text-brand-gold-dark`}>
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-brand-navy">{step.title}</h3>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-slate-600">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-sm border border-brand-navy/10 p-5 md:p-6">
                <h3 className={`${serif} text-lg text-brand-navy mb-3`}>What You Need</h3>
                <ul className="space-y-2">
                  {requirements.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-600">
                      <Check strokeWidth={2.2} className="w-3.5 h-3.5 flex-shrink-0 text-brand-gold-dark mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white rounded-sm border border-brand-navy/10 p-5 md:p-6">
                <h3 className={`${serif} text-lg text-brand-navy mb-2`}>Need Help Registering?</h3>
                <p className="text-[13px] leading-relaxed text-slate-600">
                  Our branch staff can help you register your mobile number and set up the app.
                </p>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
                  <Link to="/branches" className="text-brand-gold-dark hover:text-brand-navy transition-colors">Find a Branch</Link>
                  <Link to="/contact" className="text-brand-gold-dark hover:text-brand-navy transition-colors">Contact Us</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Safe banking */}
      <section className="pt-10 md:pt-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="bg-white rounded-sm border border-brand-navy/10 border-l-2 border-l-brand-gold p-5 md:p-7">
            <h2 className={`${serif} flex items-center gap-2.5 text-lg md:text-xl text-brand-navy mb-4`}>
              <ShieldCheck strokeWidth={1.5} className="w-5 h-5 text-brand-gold-dark" />
              Safe Mobile Banking
            </h2>
            <ul className="grid md:grid-cols-2 gap-x-10 gap-y-2.5">
              {safetyTips.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-600">
                  <Check strokeWidth={2.2} className="w-3.5 h-3.5 flex-shrink-0 text-brand-gold-dark mt-0.5" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* App download */}
      <section className="py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="relative bg-brand-navy rounded-sm px-6 py-8 md:px-12 md:py-10 overflow-hidden">
            <div className="absolute -bottom-56 left-1/2 -translate-x-1/2 w-[44rem] h-[28rem] rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
              <div className="flex items-center gap-4 lg:flex-1">
                <div className="w-12 h-12 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center">
                  <Smartphone strokeWidth={1.4} className="w-5 h-5 text-brand-gold" />
                </div>
                <div>
                  <h2 className={`${serif} text-xl md:text-2xl text-white`}>Download Our Mobile App</h2>
                  <p className="mt-1 text-sm text-slate-300">Available for iPhone and Android phones.</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button className="px-7 py-3.5 bg-brand-gold text-brand-navy rounded-sm text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white transition-colors cursor-pointer">
                  Download on App Store
                </button>
                <button className="px-7 py-3.5 bg-transparent text-white border border-white/40 rounded-sm text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white hover:text-brand-navy transition-colors cursor-pointer">
                  Get it on Google Play
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </ServicePage>
  );
}
