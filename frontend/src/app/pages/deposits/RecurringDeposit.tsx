import { LoanChecklist } from '../../components/common/LoanSections';
import { ServicePage } from '../../components/common/ServiceSections';
import { DepositApplication } from '../../components/common/DepositApplication';

export function RecurringDeposit() {
  const features = ['Deposit a fixed amount each month', 'Ask the branch about available tenures and minimum instalments', 'Earn interest at the rate applicable to Fixed Deposits for the term', 'Ask about a loan against your deposit'];

  return (
    <ServicePage path="/services/recurring-deposits" cta={false}>
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
      <DepositApplication product="Recurring Deposit" amountLabel="Monthly deposit amount (₹)" />
    </ServicePage>
  );
}
