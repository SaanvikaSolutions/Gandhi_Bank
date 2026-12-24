import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ServiceArticle, ServicePage } from '../../components/common/ServiceSections';
import unclimed from "../../../assets/Services/unclimed.jpg";
import { bankDownloadsUrl, deaFundSectionId, unclaimedDepositsListUrl, unclaimedDepositsPath } from '../../data/publicDocumentLinks';

export function Unclimed() {
  return (
    <ServicePage path={unclaimedDepositsPath}>
      <ServiceArticle
        image={unclimed}
        imageAlt="Unclaimed deposits"
        title="Unclaimed Depositors List"
        lead="Check the bank’s published list of unclaimed deposits and contact your nearest branch for help with a claim."
      >
        <a
          href={unclaimedDepositsListUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-3 bg-brand-navy text-white px-7 py-3.5 rounded-sm text-xs font-semibold uppercase tracking-[0.16em] hover:bg-brand-gold hover:text-brand-navy transition-colors"
        >
          Unclaimed deposits as of 30 November 2026 (PDF) <ArrowRight aria-hidden="true" className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </a>
        <p><a className="underline" href={bankDownloadsUrl}>Find other published lists in the bank’s downloads archive</a>.</p>
        <section id={deaFundSectionId} className="scroll-mt-28 space-y-3">
          <h3 className="text-xl font-semibold text-brand-navy">Depositor Education and Awareness (DEA) Fund</h3>
          <p>Deposits that remain unclaimed for ten years are transferred to the Reserve Bank of India’s DEA Fund. Contact <Link className="underline" to="/branches">your branch</Link> for help claiming a deposit.</p>
          <a className="underline" href="https://rbi.org.in/commonman/english/Scripts/FAQs.aspx?Id=3579">Read RBI’s guide to finding and claiming unclaimed deposits</a>
        </section>
      </ServiceArticle>
    </ServicePage>
  );
}
