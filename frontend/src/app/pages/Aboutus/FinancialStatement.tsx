import { DocumentVerification } from "../../components/common/DocumentVerification";
import galleryBanner from "../../../assets/headerbanner.jpg";
import { PageHero } from '../../components/common/PageHero';

export function FinancialStatement() {
  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={galleryBanner}
        title="Financial Statements"
        description="Access our annual financial statements and reports to gain insights into the bank's financial performance, transparency, growth, and regulatory compliance."
        parent={{ label: 'About Us', path: '/about' }}
      />

      <DocumentVerification category="financial-statements" title="Audited financial statements" />
    </div>
  );
}
