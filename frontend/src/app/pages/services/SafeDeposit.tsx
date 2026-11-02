import { ServiceArticle, ServicePage } from '../../components/common/ServiceSections';
import locker from "../../../assets/Services/locker.jpg";

export function SafeDeposit() {
  return (
    <ServicePage path="/services/safe-deposit-lockers">
      <ServiceArticle
        image={locker}
        imageAlt="Safe deposit lockers"
        title="Safe Deposit Lockers"
        lead="Features & Benefits of Safe Deposit Locker. We offer Bank Lockers to ensure safety of your valuables & documents safe"
      >
        <p>
          Lockers are avalible in all Branches of the Bank with minimum Security Deposit.
          The Bank follows strict KYC NORMS as per Reserve Bank of India guide lines while opening of Safe Deposit Lockers.
          Rental charges are collected annually.
        </p>
      </ServiceArticle>
    </ServicePage>
  );
}
