import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.ts';

interface PrivacyPolicyPageProps {
  onBackHome: () => void;
  onJoinClub: () => void;
}

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({
  onBackHome,
  onJoinClub,
}) => (
  <article className="py-12 sm:py-16 px-4 sm:px-6 border-b border-[#B8CEE2]/60">
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="btn-spring inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold frost-surface-light text-[#0F1E2E] hover:bg-white rounded-xl cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Envelope</span>
        </button>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E2236]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Effective Date: December 2026</span>
        </span>
      </div>

      <header className="frost-surface-light rounded-2xl p-6 sm:p-10 space-y-4">
        <h1 className="font-display text-4xl sm:text-5xl text-[#0F1E2E] leading-[1.04]">
          Privacy Policy
        </h1>
        <p className="text-sm sm:text-base text-[#1E3348] leading-relaxed">
          {siteConfig.brandName} respects your privacy and handles personal information in accordance with applicable
          global data protection laws, including India’s Digital Personal Data Protection Act, 2023 (DPDP), the European
          Union and United Kingdom General Data Protection Regulation (GDPR / UK GDPR), and the California Consumer
          Privacy Act (CCPA / CPRA).
        </p>
        <p className="text-xs sm:text-sm text-[#354C63] leading-relaxed">
          This Privacy Policy explains what information is collected when you browse this showcase website, view archived
          studio artwork, or enroll in our physical mail club through Patreon (International) or our designated Google Form
          (India).
        </p>
      </header>

      <div className="frost-surface-light rounded-2xl p-6 sm:p-10 space-y-8 text-sm text-[#23394F] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl text-[#0F1E2E]">1. Information Collected & Platform Boundaries</h2>
          <p>
            This website serves strictly as our interactive studio showcase and seasonal art Archive. Our website database
            stores studio artwork, edition specifications, and public Archive memories only—it does not maintain visitor
            login accounts, checkout forms, payment credentials, or member shipping tables on the website server.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="text-[#0F1E2E]">International Memberships via Patreon:</strong> When you pledge on
              Patreon for a physical mail tier, Patreon collects your member name, email address, pledge status, and
              mailing address (plus any gift recipient instructions you share via Patreon Messages) so we can prepare
              and post your monthly envelope.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">India Memberships via Studio Google Form:</strong> When Indian
              subscribers enroll through our designated Google Form, the studio collects the contact name, email or phone
              number, Pan-India delivery address, optional gift note, and payment confirmation reference submitted inside
              that form strictly for domestic parcel fulfillment.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">Essential Technical & Security Metadata:</strong> Our web hosting and
              API infrastructure processes minimal transient operational metadata (such as rate-limiting IP headers and TLS
              transport handshakes) strictly to protect availability and mitigate automated abuse. We do not deploy
              third-party advertising trackers or cross-site behavioral cookies.
            </li>
          </ul>
        </section>

        <section className="space-y-2 pt-6 border-t border-[#C4D7E8]/80">
          <h2 className="font-display text-2xl sm:text-3xl text-[#0F1E2E]">2. Lawful Bases & Purposes of Processing</h2>
          <p>Personal information submitted through our enrollment channels is processed solely on valid legal grounds:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="text-[#0F1E2E]">Contract Performance & Parcel Fulfillment:</strong> Addressing, packing,
              and posting monthly maroon envelopes containing seasonal prints, letters, stickers, and bookmarks.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">Consent:</strong> Processing voluntary gift recipient details or special
              delivery instructions provided directly by the subscriber, which consent may be withdrawn at any time.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">Legitimate Interests & Statutory Obligations:</strong> Protecting service
              security, resolving undelivered mail inquiries, maintaining accounting and tax records required under Indian
              and international commerce laws, and responding to lawful requests by competent public authorities.
            </li>
          </ul>
        </section>

        <section className="space-y-2 pt-6 border-t border-[#C4D7E8]/80">
          <h2 className="font-display text-2xl sm:text-3xl text-[#0F1E2E]">3. Third-Party Services & Payment Security</h2>
          <p>
            {siteConfig.brandName} never sells, rents, or trades subscriber personal information. Data is shared only
            with trusted platforms strictly needed to run the mail club:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="text-[#0F1E2E]">Patreon (International Billing & Shipping):</strong> International
              pledges, payment cards, tax invoicing, and member shipping records are processed on Patreon under Patreon’s
              Privacy Policy. {siteConfig.brandName} never collects or sees raw card numbers or CVVs on this website.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">Google Forms (India Order Collection):</strong> Domestic India enrollment
              entries and payment instructions submitted inside our Google Form are governed by Google’s Workspace and
              Privacy terms alongside {siteConfig.brandName}’s studio confidentiality practices.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">Postal & Courier Carriers:</strong> National postal services (such as
              India Post and destination postal operators) receive only the recipient name and mailing address needed to
              physically deliver each monthly envelope.
            </li>
          </ul>
        </section>

        <section className="space-y-2 pt-6 border-t border-[#C4D7E8]/80">
          <h2 className="font-display text-2xl sm:text-3xl text-[#0F1E2E]">4. Data Retention & Permanent Art Archives</h2>
          <p>
            Subscriber names, contact records, and shipping addresses are retained only for as long as your membership
            remains active, for resolving open postal dispatches, or as mandated by statutory tax and accounting laws.
            Upon verified deletion request or prolonged membership inactivity, personal fulfillment records are securely
            erased or irreversibly anonymized.
          </p>
          <p>
            Seasonal artwork photography, item dimensions, and studio edition notes stored indefinitely in our website’s
            database and public Archive represent studio creative records only and never include personal subscriber names,
            mailing addresses, gift messages, or contact information.
          </p>
        </section>

        <section className="space-y-2 pt-6 border-t border-[#C4D7E8]/80">
          <h2 className="font-display text-2xl sm:text-3xl text-[#0F1E2E]">5. Your Global Privacy Rights</h2>
          <p>
            Depending on your country or state of residence, you hold enforceable statutory rights regarding your
            personal information:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="text-[#0F1E2E]">Right to Access & Data Portability:</strong> Request confirmation of
              whether we hold your personal fulfillment data and receive a structured copy of that data.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">Right to Correction & Updating:</strong> Update your international shipping
              address through Patreon settings or submit an updated address for India dispatches at any time.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">Right to Erasure & Consent Withdrawal:</strong> Request permanent
              deletion of your fulfillment records or withdraw consent where processing relies on consent, subject to
              statutory recordkeeping exemptions.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">Right Against Discrimination & No Sale Notice:</strong> Under the CCPA
              and comparable privacy frameworks, we confirm that we do not sell or share personal information for
              cross-context behavioral advertising and will never discriminate against you for exercising privacy rights.
            </li>
            <li>
              <strong className="text-[#0F1E2E]">Supervisory Authority Complaints:</strong> Residents in jurisdictions
              with supervisory authorities (such as the EU/UK Data Protection Authorities or India’s Data Protection Board)
              retain the right to lodge a formal complaint regarding how personal data is handled.
            </li>
          </ul>
        </section>

        <section className="space-y-2 pt-6 border-t border-[#C4D7E8]/80">
          <h2 className="font-display text-2xl sm:text-3xl text-[#0F1E2E]">6. Data Security & International Transfers</h2>
          <p>
            All website traffic and connected services use HTTPS/TLS encryption in transit alongside strict administrative
            access controls. Because {siteConfig.brandName} operates from Nagpur, Maharashtra, India while serving
            international members, fulfillment data may cross international borders strictly for membership delivery and
            service operation under appropriate safeguards.
          </p>
        </section>

        <section className="space-y-2 pt-6 border-t border-[#C4D7E8]/80">
          <h2 className="font-display text-2xl sm:text-3xl text-[#0F1E2E]">7. Children’s Privacy</h2>
          <p>
            {siteConfig.brandName} does not knowingly collect personal information from children below the minimum age
            of digital consent required by applicable local law without verifiable parent or legal guardian authorization.
          </p>
        </section>

        <section className="space-y-2 pt-6 border-t border-[#C4D7E8]/80">
          <h2 className="font-display text-2xl sm:text-3xl text-[#0F1E2E]">8. Policy Updates & Amendments</h2>
          <p>
            This Privacy Policy is final and in effect as of the date stated above. It is subject to change over time in
            accordance with amendments to applicable data protection laws, regulatory guidance, and operational updates
            to {siteConfig.brandName}. Any revised version will be published directly on this page with an updated
            effective date.
          </p>
        </section>

        <section className="space-y-3 pt-6 border-t border-[#C4D7E8]/80">
          <h2 className="font-display text-2xl sm:text-3xl text-[#0F1E2E]">9. Privacy Inquiries & Data Requests</h2>
          <p>
            Questions, correction notices, or statutory data access and deletion requests relating to this Privacy Policy
            may be directed to {siteConfig.privacyContactEmail} or via Patreon’s direct member messaging controls
            associated with your membership pledge.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onJoinClub}
              className="btn-spring px-5 py-2.5 text-xs sm:text-sm font-semibold bg-[#6E2236] hover:bg-[#591A2B] text-white rounded-xl cursor-pointer"
            >
              View Membership Options
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="btn-spring px-4 py-2.5 text-xs sm:text-sm font-semibold bg-white/80 hover:bg-white border border-[#A8C2DA] text-[#0F1E2E] rounded-xl cursor-pointer"
            >
              Return to Home
            </button>
          </div>
        </section>
      </div>
    </div>
  </article>
);
