import Link from 'next/link'
import { ChevronLeft, ShieldCheck } from 'lucide-react'

export const metadata = {
  title: 'Terms of Use — Pasar',
  description: 'The agreement between you and Pasar.',
}

function Section({ n, title, children }) {
  return (
    <section className="mb-6">
      <h2 className="font-display font-semibold text-lg mb-2">{n}. {title}</h2>
      <div className="text-text leading-relaxed space-y-2">{children}</div>
    </section>
  )
}

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <Link href="/" className="btn-ghost mb-5"><ChevronLeft size={16} /> Back</Link>

      <h1 className="font-display font-bold text-3xl mb-1">Terms of Use</h1>
      <p className="text-muted mb-6">
        Please read these terms carefully. By creating an account or using Pasar, you agree to them.
      </p>

      <div className="p-4 rounded-xl bg-white border border-line mb-8 flex gap-3 items-start">
        <ShieldCheck size={20} className="text-ink shrink-0 mt-0.5" />
        <p className="text-[15px] text-text">
          <span className="font-semibold">In short:</span> Pasar is a place to list items and connect with buyers and
          sellers. We are not a party to any sale. The site administrator may decline, suspend, or disable accounts and
          remove any listing at their discretion.
        </p>
      </div>

      <Section n="1" title="What Pasar is">
        <p>
          Pasar is a marketplace that lets people list items for sale or offer and connect with interested buyers. Pasar
          only provides the platform — we are not the buyer or seller, we do not handle payment, delivery, or the item
          itself, and we are not a party to any transaction between users.
        </p>
      </Section>

      <Section n="2" title="Your account">
        <p>
          To list items you must create an account, using email or a supported sign-in provider. You agree to provide
          accurate information, to keep your login secure, and to be responsible for activity on your account. You must be
          old enough to form a binding agreement under the laws of your country to use Pasar.
        </p>
      </Section>

      <Section n="3" title="Administrator rights">
        <p>You acknowledge and agree that the site administrator may, at their sole discretion and where reasonable:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>decline or refuse the creation of any account;</li>
          <li>suspend, disable, or remove any account, at any time, with or without prior notice;</li>
          <li>remove, hide, or delete any listing or content;</li>
          <li>take these actions to protect users, comply with the law, or enforce these terms — for example in cases of
              prohibited items, suspected fraud, abuse, or misuse of the platform.</li>
        </ul>
        <p>
          Where practical we aim to act fairly and give notice, but you accept that immediate action may be necessary to
          protect the community.
        </p>
      </Section>

      <Section n="4" title="Acceptable use">
        <p>You agree not to use Pasar to list, offer, or trade anything that is:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>illegal, stolen, counterfeit, or that you do not have the right to sell;</li>
          <li>dangerous or restricted (e.g. weapons, drugs, or other controlled goods);</li>
          <li>fraudulent, misleading, or a scam;</li>
          <li>offensive, or harmful to others.</li>
        </ul>
        <p>You also agree not to spam, harass other users, or misuse the contact features.</p>
      </Section>

      <Section n="5" title="Your listings and content">
        <p>
          You are responsible for the listings, photos, and messages you post, and you confirm you have the right to
          share them. By posting, you give Pasar permission to display that content on the platform so that others can see
          your listing.
        </p>
      </Section>

      <Section n="6" title="Dealing with other users">
        <p>
          Any transaction is strictly between the buyer and the seller. Pasar does not verify items, users, or the outcome
          of any deal. For your safety, meet in a public place, inspect items before paying, and be cautious with personal
          information. Pasar is not responsible for any loss, damage, or dispute arising from dealings between users.
        </p>
      </Section>

      <Section n="7" title="Privacy">
        <p>
          We collect only what is needed to run the marketplace, such as your name, email, and listings. Personal data is
          handled in line with Singapore&apos;s Personal Data Protection Act (PDPA). When a buyer contacts you, their
          message is relayed to you; a seller&apos;s email is not shown publicly.
        </p>
      </Section>

      <Section n="8" title="No warranty and limitation of liability">
        <p>
          Pasar is provided &quot;as is&quot;, without warranties of any kind. To the extent permitted by law, Pasar and
          its administrator are not liable for any loss or damage arising from your use of the platform or from dealings
          with other users.
        </p>
      </Section>

      <Section n="9" title="Changes to these terms">
        <p>
          We may update these terms from time to time. Continued use of Pasar after changes take effect means you accept
          the updated terms.
        </p>
      </Section>

      <Section n="10" title="Contact">
        <p>Questions about these terms can be sent to the site administrator via the contact details on the site.</p>
      </Section>

      <p className="text-[13px] text-muted mt-8 pt-4 border-t border-line">
        This is a plain-language draft to get you started and is not legal advice. Have it reviewed by a qualified lawyer
        before you rely on it for a live business.
      </p>
    </main>
  )
}
