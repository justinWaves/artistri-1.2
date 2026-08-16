import Link from 'next/link';

import { LegalPageShell } from '@/components/legal/legal-page-shell';
import { LegalSection } from '@/components/legal/legal-section';
import { LEGAL_EFFECTIVE_DATE_LABEL, TERMS_VERSION } from '@/lib/legal/versions';

/**
 * `/terms` — Artistrí Terms of Service.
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
 * Each `<LegalSection id>` is a stable anchor; existing customer
 * support replies can deep-link to e.g. `/terms#10` without us
 * worrying about heading text drift.
 *
 * # Versioning
 *
 * `TERMS_VERSION` is the source of truth — bump it when the doc
 * meaningfully changes. The visible "Effective Date" line below
 * should always match.
 */

export const metadata = {
  title: 'Terms of Service — Artistrí',
  description:
    'The Terms of Service that govern your use of Artistrí, including beta access, the invite list, user content, and acceptable use.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <LegalPageShell
      surface="Terms"
      title="Artistrí Terms of Service"
      effectiveDate={LEGAL_EFFECTIVE_DATE_LABEL}
      effectiveDateMachine={TERMS_VERSION}
      intro={
        <>
          <p>
            Welcome to Artistrí. These Terms of Service govern your access to
            and use of Artistrí, including our website, early-access pages,
            invite list, beta features, creator applications, venue
            applications, and any related services.
          </p>
          <p>
            By accessing or using Artistrí, submitting an early-access
            request, or creating an account, you agree to these Terms.
          </p>
        </>
      }
    >
      <LegalSection id="about" number="1" heading="About Artistrí">
        <p>
          Artistrí is a platform for human-made culture. We are building
          tools for creators, collectors, curators, venues, and cultural
          communities to share work, tell the story behind it, and build
          direct relationships around original creative output.
        </p>
        <p>
          Artistrí is currently in private beta. Features may change, break,
          be unavailable, or be discontinued as we develop the platform.
        </p>
      </LegalSection>

      <LegalSection id="eligibility" number="2" heading="Eligibility">
        <p>
          You must be at least 13 years old to use Artistrí. If you are
          under the age of majority where you live, you may use Artistrí
          only with permission from a parent or legal guardian.
        </p>
        <p>
          By using Artistrí, you represent that you are legally able to
          agree to these Terms.
        </p>
      </LegalSection>

      <LegalSection id="accounts" number="3" heading="Accounts and Access">
        <p>
          Some areas of Artistrí may require an account or invite approval.
          We may accept, reject, delay, remove, or limit access to any beta
          application, invite request, or account at our discretion.
        </p>
        <p>
          You are responsible for keeping your account credentials secure
          and for any activity under your account.
        </p>
        <p>
          You agree to provide accurate information and to update it if
          necessary.
        </p>
      </LegalSection>

      <LegalSection
        id="beta"
        number="4"
        heading="Early Access and Beta Features"
      >
        <p>
          Artistrí may offer early-access, private beta, experimental, or
          invite-only features. These features are provided for testing and
          feedback. They may contain errors, change without notice, or be
          removed.
        </p>
        <p>
          You understand that beta features are provided &ldquo;as is&rdquo;
          and may not be suitable for mission-critical use.
        </p>
      </LegalSection>

      <LegalSection id="acceptable-use" number="5" heading="Acceptable Use">
        <p>You agree not to:</p>
        <ul>
          <li>Violate any law or regulation.</li>
          <li>
            Infringe or misappropriate someone else&rsquo;s intellectual
            property, privacy, publicity, or other rights.
          </li>
          <li>Upload or share content you do not have the right to use.</li>
          <li>Harass, threaten, abuse, impersonate, or harm others.</li>
          <li>
            Submit false, misleading, fraudulent, or deceptive information.
          </li>
          <li>
            Attempt to access accounts, systems, or data without
            authorization.
          </li>
          <li>
            Interfere with the security, integrity, or operation of Artistrí.
          </li>
          <li>
            Scrape, crawl, harvest, or misuse data from Artistrí without
            permission.
          </li>
          <li>Use Artistrí to distribute spam, malware, or malicious content.</li>
          <li>
            Use Artistrí in a way that could damage the platform, our users,
            creators, venues, or community.
          </li>
        </ul>
        <p>
          We may remove content, restrict access, suspend accounts, or take
          other action if we believe these Terms have been violated.
        </p>
      </LegalSection>

      <LegalSection id="user-content" number="6" heading="User Content">
        <p>
          &ldquo;User Content&rdquo; means anything you submit, upload, post,
          display, or otherwise provide to Artistrí, including text, images,
          audio, video, artwork, profile information, event information,
          applications, comments, collections, or other materials.
        </p>
        <p>You retain ownership of your User Content.</p>
        <p>
          By submitting User Content to Artistrí, you grant Artistrí a
          worldwide, non-exclusive, royalty-free license to host, store,
          reproduce, display, perform, transmit, resize, reformat, create
          technical copies of, and otherwise use your User Content as needed
          to operate, improve, promote, and provide Artistrí.
        </p>
        <p>
          This license does not transfer ownership of your work to Artistrí.
        </p>
        <p>
          You represent that you have all rights necessary to submit your
          User Content and grant this license.
        </p>
      </LegalSection>

      <LegalSection
        id="creator-ip"
        number="7"
        heading="Creator Work and Intellectual Property"
      >
        <p>
          Artistrí is designed to respect human-made work and creative
          ownership.
        </p>
        <p>
          Creators remain responsible for ensuring that works, samples,
          images, music, recordings, names, likenesses, trademarks, and
          other materials they submit are properly owned, licensed, or
          authorized.
        </p>
        <p>
          Artistrí does not verify ownership of all submitted works during
          private beta and is not responsible for disputes between creators,
          collectors, curators, venues, collaborators, labels, publishers,
          licensors, or other third parties.
        </p>
      </LegalSection>

      <LegalSection id="feedback" number="8" heading="Feedback">
        <p>
          If you provide feedback, suggestions, ideas, or comments about
          Artistrí, you grant us the right to use them without restriction
          or compensation. This helps us improve the product.
        </p>
      </LegalSection>

      <LegalSection
        id="artistri-ip"
        number="9"
        heading="Artistrí Intellectual Property"
      >
        <p>
          Artistrí, including our name, logo, branding, design system,
          interface, software, code, copy, visual identity, and platform
          architecture, is owned by Artistrí or its licensors.
        </p>
        <p>
          You may not copy, modify, distribute, sell, lease, reverse
          engineer, or create derivative works from Artistrí except as
          allowed by law or with our written permission.
        </p>
      </LegalSection>

      <LegalSection
        id="payments"
        number="10"
        heading="Payments and Commerce"
      >
        <p>
          Artistrí may introduce paid features, subscriptions, digital
          goods, marketplace tools, event tools, creator monetization, or
          transaction features in the future.
        </p>
        <p>
          Any payment or commerce features may be subject to additional
          terms, fees, payment processor terms, refund rules, and tax
          obligations.
        </p>
      </LegalSection>

      <LegalSection
        id="third-parties"
        number="11"
        heading="Third-Party Services"
      >
        <p>
          Artistrí may rely on third-party services for hosting,
          authentication, analytics, email, SMS, payments, storage, media
          processing, or other functionality.
        </p>
        <p>
          Your use of third-party services may be subject to their own terms
          and policies.
        </p>
      </LegalSection>

      <LegalSection id="privacy" number="12" heading="Privacy">
        <p>
          Our <Link href="/privacy">Privacy Policy</Link> explains how we
          collect, use, and share information. By using Artistrí, you
          acknowledge our Privacy Policy.
        </p>
      </LegalSection>

      <LegalSection id="termination" number="13" heading="Termination">
        <p>You may stop using Artistrí at any time.</p>
        <p>
          We may suspend, limit, or terminate your access to Artistrí at any
          time if we believe you violated these Terms, created risk for
          Artistrí or others, or for any other reason permitted by law.
        </p>
        <p>
          Some provisions of these Terms will continue after termination,
          including intellectual property, user content licenses,
          disclaimers, limitation of liability, and dispute provisions.
        </p>
      </LegalSection>

      <LegalSection id="disclaimers" number="14" heading="Disclaimers">
        <p>
          Artistrí is provided &ldquo;as is&rdquo; and &ldquo;as
          available.&rdquo;
        </p>
        <p>
          We do not guarantee that Artistrí will be uninterrupted, secure,
          error-free, or available at all times. We do not guarantee that
          beta features will launch publicly or remain available.
        </p>
        <p>
          To the fullest extent permitted by law, we disclaim all
          warranties, express or implied, including warranties of
          merchantability, fitness for a particular purpose, title, and
          non-infringement.
        </p>
      </LegalSection>

      <LegalSection
        id="liability"
        number="15"
        heading="Limitation of Liability"
      >
        <p>
          To the fullest extent permitted by law, Artistrí and its founders,
          employees, contractors, affiliates, service providers, and
          partners will not be liable for indirect, incidental, special,
          consequential, exemplary, or punitive damages, or for lost
          profits, lost data, lost goodwill, or business interruption.
        </p>
        <p>
          To the fullest extent permitted by law, Artistrí&rsquo;s total
          liability for any claim related to the service will not exceed
          the greater of $100 or the amount you paid Artistrí in the 12
          months before the claim.
        </p>
      </LegalSection>

      <LegalSection
        id="indemnification"
        number="16"
        heading="Indemnification"
      >
        <p>
          You agree to defend, indemnify, and hold harmless Artistrí and its
          founders, employees, contractors, affiliates, service providers,
          and partners from claims, damages, losses, liabilities, and
          expenses arising from your use of Artistrí, your User Content,
          your violation of these Terms, or your violation of someone
          else&rsquo;s rights.
        </p>
      </LegalSection>

      <LegalSection
        id="changes"
        number="17"
        heading="Changes to the Service or Terms"
      >
        <p>
          We may change Artistrí or these Terms from time to time. If
          changes are material, we may provide notice where appropriate.
          Continued use of Artistrí after changes become effective means you
          accept the updated Terms.
        </p>
      </LegalSection>

      <LegalSection id="governing-law" number="18" heading="Governing Law">
        <p>
          These Terms are governed by the laws of the State of California,
          without regard to conflict-of-law principles, unless applicable
          law requires otherwise.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="19" heading="Contact">
        <p>For questions about these Terms, contact:</p>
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
