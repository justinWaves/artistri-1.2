import Link from 'next/link';

import { LegalPageShell } from '@/components/legal/legal-page-shell';
import { LegalSection } from '@/components/legal/legal-section';
import {
  LEGAL_EFFECTIVE_DATE_LABEL,
  PRIVACY_VERSION,
} from '@/lib/legal/versions';

/**
 * `/privacy` — Artistrí Privacy Policy.
 *
 * # Sourcing
 *
 * Copy is hand-authored MVP language, not lawyer-reviewed (yet).
 * It is production-safe for private beta. When we engage outside
 * counsel, the structure here should make it easy for them to
 * tighten the wording without re-architecting the layout.
 *
 * # Anchors
 *
 * Each `<LegalSection id>` is a stable anchor; the SMS-consent
 * disclaimer in the invite intake links to `/privacy#email-sms`,
 * and the data-rights section uses `/privacy#rights` so the row-
 * action menu in admin can link to them later.
 *
 * # Versioning
 *
 * `PRIVACY_VERSION` is the source of truth — bump it when the doc
 * meaningfully changes. The visible "Effective Date" line below
 * should always match.
 */

export const metadata = {
  title: 'Privacy Policy — Artistrí',
  description:
    'How Artistrí collects, uses, and shares information from the invite list, beta users, and the people we build for.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <LegalPageShell
      surface="Privacy"
      title="Artistrí Privacy Policy"
      effectiveDate={LEGAL_EFFECTIVE_DATE_LABEL}
      effectiveDateMachine={PRIVACY_VERSION}
      intro={
        <>
          <p>
            Artistrí is a platform for human-made culture. We are currently
            operating in private beta and collecting early-access requests
            from creators, collectors, curators, venues, and people
            interested in the Artistrí community.
          </p>
          <p>
            This Privacy Policy explains what information we collect, how we
            use it, and the choices you have.
          </p>
        </>
      }
    >
      <LegalSection
        id="information-we-collect"
        number="1"
        heading="Information We Collect"
      >
        <p>
          We may collect the following information when you use Artistrí or
          submit an early-access request:
        </p>
        <ul>
          <li>Name</li>
          <li>Email address</li>
          <li>Phone number, if you choose to provide it</li>
          <li>
            Account type or role interest, such as Collector, Creator,
            Curator, or Venue
          </li>
          <li>
            Consent preferences, including whether you agreed to receive
            product updates or text messages
          </li>
          <li>
            Basic technical information, such as browser type, device type,
            pages visited, timestamps, and IP address
          </li>
          <li>
            Any information you voluntarily submit through forms,
            applications, messages, or future creator/venue onboarding flows
          </li>
        </ul>
        <p>
          As Artistrí develops, we may also collect information related to
          profiles, uploaded works, collections, applications, events,
          payments, and account activity. If we materially expand what we
          collect, we will update this Privacy Policy.
        </p>
      </LegalSection>

      <LegalSection
        id="how-we-use"
        number="2"
        heading="How We Use Information"
      >
        <p>We use the information we collect to:</p>
        <ul>
          <li>Manage the early-access invite list</li>
          <li>
            Contact you about beta access, product updates, and onboarding
          </li>
          <li>
            Understand what types of accounts people are interested in
            creating
          </li>
          <li>Operate, test, improve, and secure Artistrí</li>
          <li>Prevent fraud, abuse, spam, or unauthorized access</li>
          <li>Respond to support, legal, or product inquiries</li>
          <li>Comply with applicable legal obligations</li>
        </ul>
      </LegalSection>

      <LegalSection
        id="email-sms"
        number="3"
        heading="Email and Text Communications"
      >
        <p>
          If you submit your email address, we may contact you about early
          access, product updates, onboarding, and related Artistrí
          announcements.
        </p>
        <p>
          If you provide your phone number and separately agree to receive
          text messages, we may send you text messages about early access or
          onboarding. Message and data rates may apply. You can opt out of
          text messages by replying STOP, or by contacting us at the email
          address below.
        </p>
        <p>Phone number submission is optional unless clearly stated otherwise.</p>
      </LegalSection>

      <LegalSection
        id="consent"
        number="4"
        heading="Consent and Opt-Out Choices"
      >
        <p>
          You may opt out of marketing or product-update emails by using the
          unsubscribe link in an email, if available, or by contacting us.
        </p>
        <p>You may opt out of text messages by replying STOP or contacting us.</p>
        <p>
          We may still send transactional or administrative messages when
          necessary, such as security, account, legal, or service-related
          notices.
        </p>
      </LegalSection>

      <LegalSection
        id="sharing"
        number="5"
        heading="How We Share Information"
      >
        <p>
          <strong>We do not sell your personal information.</strong>
        </p>
        <p>
          We may share information with trusted service providers that help
          us operate Artistrí, such as hosting providers, database
          providers, analytics tools, email providers, SMS providers,
          authentication providers, and other infrastructure services.
        </p>
        <p>
          These providers may process information only as needed to provide
          services to Artistrí.
        </p>
        <p>We may also disclose information if required to:</p>
        <ul>
          <li>Comply with law, regulation, legal process, or government request</li>
          <li>Enforce our <Link href="/terms">Terms of Service</Link></li>
          <li>
            Protect the rights, safety, security, or property of Artistrí,
            our users, or others
          </li>
          <li>Investigate fraud, abuse, or security issues</li>
          <li>
            Support a merger, acquisition, financing, reorganization, or
            sale of assets, subject to appropriate protections
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="retention" number="6" heading="Data Retention">
        <p>
          We keep personal information for as long as reasonably necessary
          to operate Artistrí, manage the invite list, comply with legal
          obligations, resolve disputes, enforce agreements, and improve the
          product.
        </p>
        <p>
          If you ask us to delete your information, we will make reasonable
          efforts to do so, unless we need to keep certain information for
          legal, security, fraud-prevention, or legitimate business reasons.
        </p>
      </LegalSection>

      <LegalSection id="security" number="7" heading="Security">
        <p>
          We use reasonable administrative, technical, and organizational
          measures to protect personal information. However, no internet
          service, database, or transmission method is completely secure,
          and we cannot guarantee absolute security.
        </p>
      </LegalSection>

      <LegalSection
        id="rights"
        number="8"
        heading="Your Rights and Choices"
      >
        <p>Depending on where you live, you may have rights to:</p>
        <ul>
          <li>Request access to the personal information we have about you</li>
          <li>Request correction of inaccurate information</li>
          <li>Request deletion of your information</li>
          <li>Opt out of certain communications</li>
          <li>Ask questions about how your information is used</li>
        </ul>
        <p>To make a request, contact us at the email address below.</p>
        <p>
          If you are a California resident, you may have additional rights
          under California privacy law, including the right to know, delete,
          correct, and opt out of certain uses of personal information.
          Artistrí does not sell personal information.
        </p>
      </LegalSection>

      <LegalSection id="children" number="9" heading="Children">
        <p>
          Artistrí is not intended for children under 13. We do not
          knowingly collect personal information from children under 13. If
          you believe a child under 13 has provided us personal information,
          contact us and we will take reasonable steps to delete it.
        </p>
      </LegalSection>

      <LegalSection id="international" number="10" heading="International Users">
        <p>
          Artistrí is based in the United States. If you access Artistrí
          from outside the United States, your information may be processed
          in the United States or other countries where our service
          providers operate.
        </p>
      </LegalSection>

      <LegalSection
        id="changes"
        number="11"
        heading="Changes to This Policy"
      >
        <p>
          We may update this Privacy Policy from time to time. If we make
          material changes, we will update the effective date and may
          provide additional notice where appropriate.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="12" heading="Contact">
        <p>For privacy questions or requests, contact:</p>
        <p>
          Artistrí
          <br />
          Email:{' '}
          <a href="mailto:legal@artistriapp.com">legal@artistriapp.com</a>
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
