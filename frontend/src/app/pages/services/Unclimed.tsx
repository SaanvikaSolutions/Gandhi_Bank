import { ArrowRight } from 'lucide-react';
import { ServiceArticle, ServicePage } from '../../components/common/ServiceSections';
import unclimed from "../../../assets/Services/unclimed.jpg";

export function Unclimed() {
  return (
    <ServicePage path="/services/unclaimed-depositors-list">
      <ServiceArticle
        image={unclimed}
        imageAlt="Unclaimed deposits"
        title="Unclaimed Depositors List"
        lead="List of deposits unclaimed for more than 10 years are transferred to DEA Fund, RBI. For further information, please contact your nearest branch for claiming process."
      >
        <p>
          Please click on the link below for list of Unclaimed Deposits
        </p>
        <a
          href="/#"
          className="group inline-flex items-center gap-3 bg-brand-navy text-white px-7 py-3.5 rounded-sm text-xs font-semibold uppercase tracking-[0.16em] hover:bg-brand-gold hover:text-brand-navy transition-colors"
        >
          Unclaimed Deposits <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </a>
      </ServiceArticle>
    </ServicePage>
  );
}
