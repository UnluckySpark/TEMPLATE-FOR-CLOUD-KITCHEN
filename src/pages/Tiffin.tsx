import { WhatsappLogo, Check, Medal, Crown, Lightning, Clock, Confetti, CaretRight } from '@phosphor-icons/react'
import { useConfig } from '../context'
import { formatCurrencyShort } from '../utils/billCalculator'
import { useNavigate } from 'react-router-dom'

export function Tiffin() {
  const { config } = useConfig()
  const navigate = useNavigate()
  const whatsappNumber = config.business.whatsappNumber

  // If tiffin is disabled in config, redirect to menu
  if (!config.tiffin?.enabled) {
    navigate('/menu')
    return null
  }

  const tiffinConfig = config.tiffin
  const tiffinPackages = tiffinConfig.plans

  // Icon mapping for plan IDs
  const iconMap: Record<string, any> = {
    'gold-plan': Medal,
    'platinum-plan': Crown,
    'titanium-plan': Lightning,
  }

  const handleWhatsApp = (plan?: string) => {
    const text = plan 
      ? `Hi, I'm interested in the ${plan} Tiffin Package.` 
      : "Hi, I'd like to enquire about your Tiffin Services."
    window.open(`https://wa.me/91${whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Modern Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 pt-24 pb-24 md:pb-32 sm:px-6 lg:px-8">
        {/* Abstract Shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
           <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-coral-500/10 blur-3xl" />
           <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-500/10 blur-3xl" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-coral-400 text-[10px] font-bold uppercase tracking-widest mb-3">
            Premium Subscription
          </span>
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-8 leading-tight">
            {tiffinConfig.title}
          </h1>
          <p className="text-sm sm:text-lg text-gray-300 max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
            {tiffinConfig.description}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 rounded-full bg-white text-navy-900 font-bold hover:bg-gray-100 transition-all shadow-lg active:scale-95"
            >
              View Packages
            </button>
            <button 
              onClick={() => handleWhatsApp()}
              className="px-8 py-4 rounded-full bg-white/10 text-white font-bold backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <WhatsappLogo size={20} weight="fill" />
              Chat with Us
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1920px] px-4 sm:px-6 lg:px-8 -mt-6 md:-mt-8 relative z-20">

        
        {/* Packages Grid */}
        <div id="packages" className={`grid ${tiffinPackages.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-6 lg:gap-8 max-w-7xl mx-auto mb-20`}>
          {tiffinPackages.map((pkg) => {
            const Icon = iconMap[pkg.id] || Medal
            return (
            <div
              key={pkg.id}
              className={`relative group flex flex-col bg-white rounded-[2.5rem] overflow-hidden transition-all duration-300 hover:-translate-y-2 ${
                pkg.popular
                  ? 'shadow-2xl shadow-coral-500/10 border-2 border-coral-500 ring-4 ring-coral-500/10 z-10'
                  : 'shadow-xl border border-gray-100 hover:shadow-2xl'
              }`}
            >
              {pkg.popular && (
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-coral-500 to-coral-600" />
              )}

              {/* Card Header */}
              <div className="p-5 border-b border-gray-50 bg-gradient-to-b from-gray-50/50 to-white">
                 <div className="flex justify-between items-start mb-2.5">
                   <div className={`p-2 ${
                     pkg.id === 'gold-plan' ? 'bg-amber-50 text-amber-600 rounded-xl' :
                     pkg.id === 'platinum-plan' ? 'bg-gray-100 text-gray-700 rounded-full' :
                     pkg.id === 'titanium-plan' ? 'bg-purple-50 text-purple-600 rounded-lg' :
                     'bg-navy-50 text-navy-900 rounded-xl'
                   }`}>
                      <Icon size={24} weight="duotone" />
                   </div>
                   {pkg.popular && (
                     <span className="bg-coral-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                       Most Popular
                     </span>
                   )}
                 </div>
                 <h3 className="text-xl font-bold text-navy-900 mb-1">{pkg.name}</h3>
                 <p className="text-gray-500 text-sm font-medium line-clamp-3 min-h-[3rem] break-words">{pkg.description}</p>
              </div>

              {/* Pricing - Redesigned */}
              <div className="px-5 pt-3.5 pb-3.5">
                 {/* Main Subscription Price */}
                 <div className="mb-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-4xl font-bold text-navy-900 leading-tight">{formatCurrencyShort(Number(pkg.price))}</span>
                      <span className="text-gray-500 font-medium text-sm">/ {pkg.duration}</span>
                    </div>
                    {(pkg.deliveryCharge ?? 0) > 0 && (
                      <div className="text-xs text-gray-400 font-medium mt-2 flex items-center gap-1">
                         <span>+ {formatCurrencyShort(Number(pkg.deliveryCharge))} delivery</span>
                      </div>
                    )}
                 </div>

                 {/* Trial Option */}
                 {pkg.trialPrice && (
                   <>
                     <div className="h-px bg-gray-100 my-3" />
                     <div className="flex items-center justify-between bg-coral-50 rounded-xl p-3 border border-coral-100/50">
                        <div>
                            <span className="block text-[10px] font-bold text-coral-800 uppercase tracking-wide mb-0.5">Trial Meal</span>
                            <div className="text-sm font-bold text-coral-700 leading-none">
                               {formatCurrencyShort(Number(pkg.trialPrice))} <span className="text-[10px] font-medium opacity-80 text-coral-600">/ tiffin</span>
                            </div>
                        </div>
                        {(pkg.trialDelivery ?? 0) > 0 && (
                            <div className="text-[10px] font-bold text-coral-600 bg-white px-2 py-1 rounded-lg shadow-sm border border-coral-100">
                               + {formatCurrencyShort(Number(pkg.trialDelivery))} del.
                            </div>
                        )}
                     </div>
                   </>
                 )}
              </div>

              {/* Timings */}
              {pkg.timings && pkg.timings.length > 0 && (
                <div className="px-5 pb-3.5">
                  <div className="flex flex-col gap-2">
                    {pkg.timings.map((timing, idx) => (
                      <div key={idx} className="flex items-center justify-between px-3 py-2 rounded-xl bg-gray-50 border border-gray-100/50 w-full">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                           <Clock size={12} weight="duotone" />
                           {timing.tag}
                        </span>
                        <span className="text-xs font-bold text-navy-900">{timing.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Features List */}
              <div className="px-5 py-3.5 flex-1">
                 <ul className="space-y-4">
                   {pkg.features.map((feature, idx) => (
                     <li key={idx} className="flex items-start gap-3">
                       <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                         pkg.popular ? 'bg-coral-100 text-coral-600' : 'bg-gray-100 text-gray-500'
                       }`}>
                         <Check size={12} weight="bold" />
                       </div>
                       <span className="text-sm text-gray-600 font-medium leading-relaxed">{feature}</span>
                     </li>
                   ))}
                 </ul>
              </div>

              {/* CTA */}
              <div className="p-5 mt-auto">
                 <button
                   onClick={() => handleWhatsApp(pkg.name)}
                   className={`w-full py-4 rounded-xl font-bold transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 ${
                     pkg.popular
                       ? 'bg-navy-900 text-white hover:bg-navy-800 shadow-navy-900/20'
                       : 'bg-white text-navy-900 border-2 border-navy-900 hover:bg-navy-50'
                   }`}
                 >
                   <span>Choose Plan</span>
                   <CaretRight size={16} weight="bold" />
                 </button>
              </div>
            </div>
            )
          })}
        </div>

        {/* Feature Sections Container */}
        <div className="max-w-7xl mx-auto space-y-8 mb-16">
            {/* Important Terms - Refined to match premium aesthetic */}
            <div className="bg-white rounded-[2.5rem] p-10 md:p-16 border border-gray-100 shadow-xl shadow-navy-900/5">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                    <div className="max-w-xl">
                        <h3 className="text-3xl md:text-4xl font-display font-bold text-navy-900 mb-3">Important Information</h3>
                        <p className="text-lg text-gray-500">Essential details to know before starting your subscription</p>
                    </div>
                    <div className="hidden md:block">
                        <div className="h-1.5 w-24 bg-coral-500 rounded-full opacity-20" />
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {(tiffinConfig.terms && tiffinConfig.terms.length > 0 ? tiffinConfig.terms : [
                      'Rate applicable only for 100% advance payment',
                      'Food will not be counted if informed 4 hours in advance',
                      'Missed meals without notice will be counted'
                    ]).map((term, idx) => (
                      <div key={idx} className="flex gap-5 items-start">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-coral-50 flex items-center justify-center text-coral-600 font-bold text-xs mt-1">
                              {idx + 1}
                          </div>
                          <p className="text-lg text-navy-900 font-semibold leading-relaxed">{term}</p>
                      </div>
                    ))}
                </div>
            </div>

            {/* Party Orders Banner - Simplified */}
            <div className="relative overflow-hidden rounded-[2.5rem] bg-navy-900 text-white shadow-xl shadow-navy-900/10">
                <div className="relative z-10 px-8 py-12 md:p-16 flex flex-col md:flex-row items-center justify-between gap-10">
                    <div className="flex-1 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-coral-400 text-xs font-bold uppercase tracking-wider mb-6 border border-white/10">
                            <Confetti size={16} weight="fill" />
                            <span>Bulk Catering Available</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl md:text-5xl font-display font-bold mb-6 leading-tight">
                            <span className="text-white opacity-90">Planning a Party?</span> <br/>
                            <span className="inline-block bg-coral-500 text-white px-4 py-2 rounded-2xl mt-3 transform -rotate-1 shadow-xl shadow-coral-500/20">
                               Let Us Handle the Food.
                            </span>
                        </h2>
                        <p className="text-gray-300 text-lg leading-relaxed max-w-xl">
                            From birthdays to corporate gatherings, get authentic home-style Indian cuisine for your guests. Custom menus available.
                        </p>
                    </div>
                    <div className="flex-shrink-0">
                        <button 
                            onClick={() => window.open(`https://wa.me/91${whatsappNumber}?text=${encodeURIComponent("Hi, I'd like to enquire about Party Orders.")}`, '_blank')}
                            className="bg-white text-navy-900 hover:bg-gray-100 px-10 py-5 rounded-full font-bold text-lg shadow-xl transition-all active:scale-95 flex items-center gap-3"
                        >
                            <WhatsappLogo size={24} weight="fill" className="text-[#25D366]" />
                            Enquire Now
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {/* Support Section - Subtle & Minimal */}
        {(tiffinConfig.phoneNumbers && tiffinConfig.phoneNumbers.length > 0) && (
          <div className="max-w-7xl mx-auto px-4 pb-16 pt-8 text-center border-t border-gray-100 mt-12">
             <h2 className="text-2xl md:text-3xl font-display font-bold text-navy-900 mb-2">Still have questions?</h2>
             <p className="text-gray-500 mb-8 max-w-lg mx-auto font-medium">
               Our team is here to help you choose the right plan for your needs.
             </p>
             
             <div className="flex flex-wrap justify-center gap-4">
               {tiffinConfig.phoneNumbers.map((num) => (
                 <a
                   key={num}
                   href={`tel:${num}`}
                   className="px-8 py-3 rounded-xl bg-white border border-gray-200 text-navy-900 font-bold hover:border-coral-500 hover:text-coral-600 transition-all shadow-sm active:scale-95"
                 >
                   {num}
                 </a>
               ))}
             </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default Tiffin