import Link from 'next/link'

export default function PrivacyPage() {
  return (
    <main className="studio-shell">
      <nav className="studio-nav">
        <Link href="/" className="studio-brand"><span>V</span> valoric</Link>
        <Link href="/" className="studio-exit">← Back to home</Link>
      </nav>

      <section className="legal-content">
        <p className="studio-eyebrow">Legal</p>
        <h1>Privacy<br /><em>Policy.</em></h1>

        <div className="legal-body">
          <h2>1. Information We Collect</h2>
          <p>We collect information you provide directly: name, email address, and password (hashed). We also collect usage data including generation history and deployment records.</p>

          <h2>2. How We Use Information</h2>
          <p>We use your information to provide and improve the Service, process subscriptions, send transactional emails (welcome, receipts), and enforce usage limits.</p>

          <h2>3. Data Storage</h2>
          <p>Your data is stored in a secure database. Passwords are hashed using bcrypt. We do not store full payment card details — payment processing is handled by Stripe.</p>

          <h2>4. Cookies</h2>
          <p>We use essential cookies for authentication (session cookies from NextAuth). We do not use tracking cookies or third-party analytics.</p>

          <h2>5. Data Sharing</h2>
          <p>We do not sell your personal data. We share data with service providers only as necessary to operate the Service: Stripe (payments), Resend (transactional email).</p>

          <h2>6. Data Retention</h2>
          <p>We retain your data as long as your account is active. You may request deletion of your account and associated data at any time by contacting support.</p>

          <h2>7. Your Rights</h2>
          <p>You have the right to access, correct, or delete your personal data. You may export your generated content at any time from your dashboard.</p>

          <h2>8. Security</h2>
          <p>We implement reasonable security measures including encrypted connections (HTTPS), hashed passwords, and access controls. No system is 100% secure; we encourage you to use a strong, unique password.</p>

          <h2>9. Changes to This Policy</h2>
          <p>We may update this policy from time to time. We will notify you of significant changes via email or through the Service.</p>

          <h2>10. Contact</h2>
          <p>For privacy questions or data requests, contact us at privacy@valoric.app.</p>
        </div>
      </section>
    </main>
  )
}
