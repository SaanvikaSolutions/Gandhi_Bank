import { LoanBulletList, LoanDetailLayout, LoanDetailList, LoanPage } from '../../../components/common/LoanSections';

const path = '/loans/vegetables-floriculture-loan';

// Terms as published by the bank
const features = [
  { label: 'Purpose', text: 'Cultivation of vegetables and flowers.' },
  { label: 'Security', text: 'Title deeds of the land proposed for cultivation.' },
  { label: 'Rate of Interest', text: '13.00% p.a.' },
  { label: 'Period of Repayment', text: '1 year.' },
];

const documents = [
  'Title deeds relating to the land proposed for cultivation of vegetables / flowers.',
  'Latest land revenue receipt from the Village Officer / Tahsildar.',
  'Encumbrance Certificate for 13 years.',
  'Photo identity card of the borrower.',
  'Latest 6 passport size photos.',
];

const projectDetails = [
  'The type of vegetables / flowers the borrower wants to raise.',
  'The amount of loan required.',
  'The cultivation facilities the borrower has as on the date of application.',
];

export function VegetablesLoans() {
  return (
    <LoanPage path={path}>
      <LoanDetailLayout
        path={path}
        applyNote="Visit your nearest branch with your land documents and cultivation plan, or write to us and our team will guide you."
      >
        <LoanDetailList title="Features & Benefits" rows={features} />
        <LoanBulletList
          title="Documents Required"
          intro="Please bring the following with your application."
          items={documents}
        />
        <LoanBulletList
          title="Project Details to Furnish"
          items={projectDetails}
        />
      </LoanDetailLayout>
    </LoanPage>
  );
}
