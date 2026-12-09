import React, { useState } from 'react';
import { Feather, Package } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.ts';
import { SINGLE_CLUB_PLAN } from '../data/winterMailClub.ts';
import studioDeskImg from '../assets/images/about_studio_desk_1796120598642.jpg';
import waxSealingImg from '../assets/images/about_wax_sealing_1796120597695.jpg';
import parcelJourneyImg from '../assets/images/about_parcel_journey_1796120599121.jpg';

interface AboutUsPageProps {
  onOpenEnvelope: () => void;
  onExploreItems: () => void;
  onJoinClub: () => void;
}

interface ArtworkFrameProps {
  src: string;
  alt: string;
  caption: string;
  aspectClass: string;
}

const ArtworkFrame: React.FC<ArtworkFrameProps> = ({ src, alt, caption, aspectClass }) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="frost-surface-light rounded-2xl p-3 sm:p-4 flex flex-col gap-3 h-full">
      <div className={`w-full ${aspectClass} rounded-xl overflow-hidden bg-[#DCE8F4] border border-[#B8CEE2]/80 relative`}>
        {failed ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center bg-gradient-to-br from-[#E2EDF7] to-[#D1E2F2]">
            <Feather className="w-6 h-6 text-[#6E2236]" />
            <p className="font-display text-xl text-[#0F1E2E]">{alt}</p>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <figcaption className="text-sm text-[#354C63] px-1 leading-relaxed">{caption}</figcaption>
    </figure>
  );
};

export const AboutUsPage: React.FC<AboutUsPageProps> = ({
  onOpenEnvelope,
  onExploreItems,
  onJoinClub,
}) => (
  <article className="py-12 sm:py-16 px-4 sm:px-6 border-b border-[#B8CEE2]/60">
    <div className="max-w-6xl mx-auto space-y-16 sm:space-y-20">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between gap-6 py-2">
          <div>
            <h1
              className="font-display text-4xl sm:text-6xl text-[#0F1E2E] leading-[1.02] mb-5"
              style={{ textWrap: 'balance' }}
            >
              Slow Mail Built One Pixel at a Time
            </h1>

            <p className="text-base text-[#1E3348] leading-relaxed mb-4">
              {siteConfig.brandName} started on a sunlit wooden desk in Nagpur, the Orange City of India, with one cheerful
              wish: pixel art feels much cozier when it arrives inside a real mailbox with the rest of your winter mail.
            </p>
            <p className="text-sm sm:text-base text-[#354C63] leading-relaxed">
              Every month, all five Winter Special Edition keepsakes come together inside one maroon paper envelope: two
              300 GSM art prints, our studio’s folded A4 letter, a nine-sprite vinyl sticker sheet, and an A7 300 GSM bookmark.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onExploreItems}
              className="btn-spring px-5 py-2.5 text-xs sm:text-sm font-semibold bg-[#6E2236] hover:bg-[#591A2B] text-white rounded-xl whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E2E]"
            >
              See This Month’s Items
            </button>
            <button
              type="button"
              onClick={onOpenEnvelope}
              className="btn-spring px-4 py-2.5 text-xs sm:text-sm font-semibold frost-surface-light text-[#0F1E2E] hover:bg-white rounded-xl whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E2E]"
            >
              Open 3D Envelope
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ArtworkFrame
            src={studioDeskImg}
            alt="The Pixel Point studio workbench in Nagpur with maroon envelopes, brass seal, and fresh Nagpur oranges"
            caption="Morning light on the packing table in Nagpur: freshly printed winter art, maroon paper envelopes, and a bowl of mandarin oranges for studio morale."
            aspectClass="aspect-[16/10] lg:aspect-[16/9]"
          />
        </div>
      </section>

      <section className="space-y-12 sm:space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <ArtworkFrame
              src={waxSealingImg}
              alt="Maroon wax seal with tiny pixel flower stickers and starry bookmark"
              caption="Ready for the postbox: a freshly sealed maroon envelope alongside bright pixel stickers and the Campfire Cat bookmark."
              aspectClass="aspect-[4/3]"
            />
          </div>

          <div className="lg:col-span-6 space-y-4 px-1 sm:px-3">
            <h2 className="font-display text-3xl sm:text-4xl text-[#0F1E2E] leading-[1.06]" style={{ textWrap: 'balance' }}>
              Tiny Squares Built for Desks and Bookshelves
            </h2>
            <p className="text-sm sm:text-base text-[#354C63] leading-relaxed">
              Late-night pixel sketches deserve a place outside your camera roll. Printing the Pond Duckling, Frostcap
              Mushroom Patch Card, and Campfire Cat bookmark onto crisp 300 GSM paper alongside our vinyl sticker sheet
              lets them live beside mugs, sketchbooks, and evening reading stacks.
            </p>
            <p className="text-sm sm:text-base text-[#354C63] leading-relaxed">
              Because every keepsake travels inside one maroon envelope together, membership stays wonderfully simple.
              Everyone receives the full five-piece parcel with postage folded right in.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-4 px-1 sm:px-3">
            <h2 className="font-display text-3xl sm:text-4xl text-[#0F1E2E] leading-[1.06]" style={{ textWrap: 'balance' }}>
              A Little Winter Cozy From India’s Orange City
            </h2>
            <p className="text-sm sm:text-base text-[#354C63] leading-relaxed">
              Nagpur December mornings bring crisp air, tall mugs of tea, and bright winter oranges everywhere you look.
              Whether a parcel is heading across town for {SINGLE_CLUB_PLAN.india.priceLabel} or crossing three oceans for {SINGLE_CLUB_PLAN.international.priceLabel}, it carries the exact same
              studio warmth, plus quiet supervision from our ginger studio cat.
            </p>
            <p className="text-sm sm:text-base text-[#354C63] leading-relaxed">
              Monthly members receive our studio owner’s seasonal A4 letter tucked alongside the art keepsakes. Sending
              an envelope to a friend? Share your gift details through our Patreon welcome message or India order form and
              we will fold your note inside our heart-bordered paper letter.
            </p>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <ArtworkFrame
              src={parcelJourneyImg}
              alt="Maroon wax-sealed parcel beside a miniature frosted Nagpur orange tree and curious ginger cat"
              caption="Small stacks, winter frost keepsakes, citrus blossoms, and cautious feline supervision."
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      <section className="frost-surface-light rounded-2xl p-6 sm:p-10">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-3xl sm:text-4xl text-[#0F1E2E] leading-[1.06] mb-2" style={{ textWrap: 'balance' }}>
            How Each Monthly Parcel Comes Together
          </h2>
          <p className="text-base text-[#23394F] leading-relaxed">
            A calm monthly rhythm built around small batches, fair shipping, and cheerful pixel illustrations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="pt-4 border-t border-[#C4D7E8]">
            <h3 className="font-display text-2xl leading-tight text-[#0F1E2E] mb-2">Pixel Characters & Keepsakes</h3>
            <p className="text-sm text-[#354C63] leading-relaxed">
              Each duckling, mushroom, vinyl sticker sheet, and starry cat bookmark is illustrated pixel by pixel to brighten desks and reading corners.
            </p>
          </div>

          <div className="pt-4 border-t border-[#C4D7E8]">
            <h3 className="font-display text-2xl leading-tight text-[#0F1E2E] mb-2">Five Pieces in One Envelope</h3>
            <p className="text-sm text-[#354C63] leading-relaxed">
              All five pieces gather inside one maroon paper envelope alongside the A4 winter letter, or your own message when gifting a friend.
            </p>
          </div>

          <div className="pt-4 border-t border-[#C4D7E8]">
            <h3 className="font-display text-2xl leading-tight text-[#0F1E2E] mb-2">Simple All-Inclusive Pricing</h3>
            <p className="text-sm text-[#354C63] leading-relaxed">
              Postage is folded directly into both our Patreon tier ({SINGLE_CLUB_PLAN.international.priceLabel} international) and India order form ({SINGLE_CLUB_PLAN.india.priceLabel} India) with no surprise fees.
            </p>
          </div>
        </div>
      </section>

      <section className="frost-surface-light rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-subheading text-xl sm:text-2xl text-[#6E2236] mb-2">
            “{siteConfig.studioOriginQuote}”
          </p>
          <p className="text-base text-[#23394F] leading-relaxed">
            Ready to have a maroon envelope waiting in your postbox this winter?
          </p>
        </div>

        <button
          type="button"
          onClick={onJoinClub}
          className="btn-spring inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#6E2236] hover:bg-[#591A2B] text-white rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E2E]"
        >
          <Package className="w-4 h-4" />
          Join {siteConfig.brandName}
        </button>
      </section>
    </div>
  </article>
);
