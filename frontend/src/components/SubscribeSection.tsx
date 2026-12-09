import React, { useState } from 'react';
import { Check, ExternalLink, FileText, Globe2, Mail, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.ts';
import { RegionOption, SINGLE_CLUB_PLAN, WINTER_MAIL_ITEMS } from '../data/winterMailClub.ts';
import { getPlanSummaryForRegion } from '../utils/mailClubLogic.ts';

interface SubscribeSectionProps {
  onNavigatePrivacy: () => void;
}

export const SubscribeSection: React.FC<SubscribeSectionProps> = ({
  onNavigatePrivacy,
}) => {
  const [region, setRegion] = useState<RegionOption>('international');
  const activePlan = getPlanSummaryForRegion(region);
  const patreonHref =
    siteConfig.payments.patreonUrl ?? siteConfig.socialLinks.patreon ?? 'https://patreon.com/thepixelpoint';
  const indiaGoogleFormHref = siteConfig.payments.indiaGoogleFormUrl;

  // PayPal checkout has been archived in Git history while memberships run via Patreon (Intl) & Google Form (India).

  return (
    <section id="subscribe" className="scroll-mt-16 py-16 sm:py-20 px-4 sm:px-6 border-b border-[#B8CEE2]/60">
      <div className="max-w-5xl mx-auto">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-4xl sm:text-5xl text-[#0F1E2E] leading-[1.04] mb-3" style={{ textWrap: 'balance' }}>
            One Cozy Monthly Envelope
          </h2>
          <p className="text-base text-[#23394F] leading-relaxed">{SINGLE_CLUB_PLAN.description}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          <div className="lg:col-span-5 min-w-0">
            <div className="frost-surface-light rounded-2xl p-6 sm:p-7 h-full flex flex-col justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-3 mb-2">
                  <h3 className="font-display text-[28px] leading-[1.08] text-[#0F1E2E]">{SINGLE_CLUB_PLAN.name}</h3>
                  <span className="font-sans font-bold font-tabular text-2xl text-[#6E2236] whitespace-nowrap">
                    {activePlan.priceLabel}
                  </span>
                </div>
                <p className="font-subheading text-lg text-[#6E2236] leading-snug mb-4">{activePlan.shippingNote}</p>
                <p className="font-subheading text-lg text-[#23394F] leading-snug mb-3">
                  Included Inside Every Envelope
                </p>
                <ul className="space-y-2.5 text-sm text-[#1E3348]">
                  {WINTER_MAIL_ITEMS.map((item) => (
                    <li key={item.id} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#6E2236] shrink-0 mt-0.5" />
                      <span className="break-words">{item.title}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#C4D7E8]/70 flex items-start gap-3 text-xs text-[#354C63] leading-relaxed">
                <Mail className="w-4 h-4 text-[#6E2236] shrink-0 mt-0.5" />
                <span>
                  Monthly studio letters accompany all five keepsakes inside each maroon paper envelope dispatched from Nagpur.
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0">
            <div className="frost-surface-light rounded-2xl p-6 sm:p-7 h-full flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#C4D7E8]/80">
                  <div
                    role="group"
                    aria-label="Shipping region and currency"
                    className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-xl bg-white/75 border border-[#B8CEE2] w-fit"
                  >
                    <span className="hidden sm:inline-flex items-center pl-2 pr-1 text-[#6E2236]" aria-hidden="true">
                      <Globe2 className="w-3.5 h-3.5" />
                    </span>
                    {([
                      { id: 'international' as const, label: `International (${SINGLE_CLUB_PLAN.international.currencySymbol}${SINGLE_CLUB_PLAN.international.price}/mo)` },
                      { id: 'india' as const, label: `India (${SINGLE_CLUB_PLAN.india.currencySymbol}${SINGLE_CLUB_PLAN.india.price}/mo)` },
                    ]).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRegion(opt.id)}
                        aria-pressed={region === opt.id}
                        className={`btn-spring px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                          region === opt.id ? 'bg-[#0F1E2E] text-white' : 'text-[#354C63] hover:text-[#0F1E2E] hover:bg-white/80'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <span className="font-sans font-bold font-tabular text-sm text-[#6E2236] whitespace-nowrap">
                    {activePlan.priceLabel}
                  </span>
                </div>

                {region === 'international' ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-white/90 border border-[#C4D7E8] inline-flex items-center justify-center shrink-0">
                        <img
                          src="/assets/aistudio/patreon_6c568bd8.svg"
                          alt="Patreon logo"
                          width={16}
                          height={16}
                          className="w-4 h-4 object-contain"
                        />
                      </span>
                      <div>
                        <h3 className="font-display text-2xl sm:text-3xl leading-none text-[#0F1E2E]">
                          Join Through Patreon
                        </h3>
                        <p className="text-xs text-[#354C63] mt-1">
                          Monthly pledges, international billing, and shipping details are managed directly on Patreon.
                        </p>
                      </div>
                    </div>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#23394F]">
                      <li className="bg-white/65 border border-[#C4D7E8] rounded-xl px-3.5 py-2.5">
                        <strong className="block text-[#0F1E2E] mb-0.5">All Five Keepsakes Monthly</strong>
                        Two 300 GSM prints, folded winter letter, vinyl sticker sheet, and bookmark with worldwide postage.
                      </li>
                      <li className="bg-white/65 border border-[#C4D7E8] rounded-xl px-3.5 py-2.5">
                        <strong className="block text-[#0F1E2E] mb-0.5">Sending a Gift Parcel?</strong>
                        Reply to your Patreon Welcome Note message with your friend’s name, address, and letter note.
                      </li>
                    </ul>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-white/90 border border-[#C4D7E8] inline-flex items-center justify-center shrink-0 text-[#6E2236]">
                        <FileText className="w-4 h-4" />
                      </span>
                      <div>
                        <h3 className="font-display text-2xl sm:text-3xl leading-none text-[#0F1E2E]">
                          Join via India Order Form
                        </h3>
                        <p className="text-xs text-[#354C63] mt-1">
                          Indian subscribers submit their mailing address, optional gift note, and payment inside the studio’s Google Form.
                        </p>
                      </div>
                    </div>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#23394F]">
                      <li className="bg-white/65 border border-[#C4D7E8] rounded-xl px-3.5 py-2.5">
                        <strong className="block text-[#0F1E2E] mb-0.5">Pan-India Delivery & Gift Notes</strong>
                        Share your domestic postal address—or a friend’s address and personal note—directly in the form.
                      </li>
                      <li className="bg-white/65 border border-[#C4D7E8] rounded-xl px-3.5 py-2.5">
                        <strong className="block text-[#0F1E2E] mb-0.5">Payment Inside Google Form</strong>
                        Complete your {SINGLE_CLUB_PLAN.india.priceLabel} subscription using the payment steps inside our form.
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#C4D7E8]/80 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-sans font-bold font-tabular text-2xl text-[#0F1E2E]">{activePlan.priceLabel}</p>
                    <p className="text-sm font-medium text-[#23394F]">{activePlan.shippingNote}</p>
                  </div>

                  {region === 'international' ? (
                    <a
                      href={patreonHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-spring inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-[#6E2236] hover:bg-[#591A2B] text-white rounded-xl whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E2E]"
                    >
                      <span>Join on Patreon</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : indiaGoogleFormHref ? (
                    <a
                      href={indiaGoogleFormHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-spring inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-[#6E2236] hover:bg-[#591A2B] text-white rounded-xl whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E2E]"
                    >
                      <span>Open India Order Form</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-[#8A5A67]/70 text-white rounded-xl whitespace-nowrap shrink-0 cursor-not-allowed"
                    >
                      <span>India Form Opening Soon</span>
                    </button>
                  )}
                </div>

                {region === 'india' && !indiaGoogleFormHref && (
                  <p className="text-xs text-[#6E2236]">
                    Our studio Google Form link for Indian subscribers is being finalized and will open here shortly.
                  </p>
                )}

                <p className="flex flex-wrap items-center gap-1.5 text-xs text-[#354C63]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6E2236] shrink-0" />
                  <span>No card details or subscriber addresses are stored on this website. Read our</span>
                  <button
                    type="button"
                    onClick={onNavigatePrivacy}
                    className="font-semibold text-[#0F1E2E] underline underline-offset-2 hover:text-[#6E2236] cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  <span>for details.</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
