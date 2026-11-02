import { ServiceArticle, ServicePage } from '../../components/common/ServiceSections';
import Moneyimg from "../../../assets/Services/Money.jpg";

export function MoneyTransfer() {
  return (
    <ServicePage path="/services/money-transfers">
      <ServiceArticle
        image={Moneyimg}
        imageAlt="Money Transfers"
        title="Money Transfers"
        lead="You can now send money safely and easily with guaranteed."
      >
        <p>
          GandhiCUB brings you the convenience of transferring money from your account held in the branch of the Bank to any other bank account across the country through NEFT/RTGS and IMPS inward.
        </p>
      </ServiceArticle>
    </ServicePage>
  );
}
