import { ServiceArticle, ServicePage } from '../../components/common/ServiceSections';
import servicecharges from "../../../assets/Services/servicecharges.png";

export function Service() {
  return (
    <ServicePage path="/services/service-charges">
      <ServiceArticle
        image={servicecharges}
        imageAlt="Service charges"
        title="Service Charges"
        lead="Stay informed about the various service charges applicable to banking transactions and services."
      >
        <p>
          Our Service Charges section provides transparent details on fees associated with accounts, deposits, remittances, locker facilities, and other banking services.
        </p>
      </ServiceArticle>
    </ServicePage>
  );
}
