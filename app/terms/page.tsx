import Link from 'next/link'

export default function TermsPage() {
  return (
    <main className="studio-shell">
      <nav className="studio-nav">
        <Link href="/" className="studio-brand"><span>V</span> valoric</Link>
        <Link href="/" className="studio-exit">← Back to home</Link>
      </nav>

      <section className="legal-content">
        <p className="studio-eyebrow">Legal</p>
        <h1>Terms of<br /><em>Service.</em></h1>

        <div className="legal-body">
          <h2>1. Acceptance of Terms</h2>
          <p>By accessing or using Valoric (&quot;the Service&quot;), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service.</p>

          <h2>2. Description of Service</h2>
          <p>Valoric provides AI-powered landing page generation. Users describe a product or service; Valoric generates multiple landing page variations.</p>

          <h2>3. Accounts</h2>
          <p>You must register for an account to access certain features. You are responsible for maintaining the security of your account credentials and for all activities under your account.</p>

          <h2>4. Usage Limits</h2>
          <p>Free accounts are limited to 3 generations per month. Pro accounts are limited to 50 generations per month. We reserve the right to enforce these limits and to modify them with notice.</p>

          <h2>5. Payment &amp; Subscriptions</h2>
          <p>Pro subscriptions are billed monthly at the rate shown at checkout. You may cancel at any time; access continues through the end of the billing period. Refunds are handled on a case-by-case basis.</p>

          <h2>6. Content Ownership</h2>
          <p>You retain all rights to the content you generate using Valoric. We claim no ownership over your generated landing pages.</p>

          <h2>7. Acceptable Use</h2>
          <p>You may not use the Service to generate content that is unlawful, infringing, or harmful. We reserve the right to suspend or terminate accounts that violate this policy.</p>

          <h2>8. Limitation of Liability</h2>
          <p>The Service is provided &quot;as is&quot; without warranties of any kind. To the maximum extent permitted by law, Valoric shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service.</p>

          <h2>9. Changes to Terms</h2>
          <p>We may update these terms from time to time. Continued use of the Service after changes constitutes acceptance of the revised terms.</p>

          <h2>10. Contact</h2>
          <p>For questions about these terms, contact us at legal@valoric.app.</p>
        </div>
      </section>
    </main>
  )
}
