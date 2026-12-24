import { LoanPage } from '../../../components/common/LoanSections';

export function SmalltradersLoan() {
  const documents = [
    "Original title deeds relating to Residential Property / Agricultural Land offered as security.",
    "Link documents, if any.",
    "Latest land revenue receipt issued by the Village Revenue Officer (VRO) / Tahsildar.",
    "EC for the last 13 years.",
    "Valid government-issued identity card.",
    "6 recent passport-size photographs.",
    "In the case of house property, latest property tax receipt issued by the Village Secretary / Municipality.",
    "Valid trade licence / authorization issued by the Commercial Taxes Department.",
    "Income Tax Returns (IT Returns), if available.",
    "Details of business activities and turnover for the last 3 years.",
    "For new trading activities, projected turnover and expected gross and net returns for the next three years."
  ];

  return (
    <LoanPage path="/loans/small-traders-loan" eligibility={['Available to small traders. Ask your branch about the security required.']} documents={documents} />
  );
}
