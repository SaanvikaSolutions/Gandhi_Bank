import { LoanBulletList, LoanDetailLayout, LoanDetailList, LoanPage } from '../../../components/common/LoanSections';

const path = '/loans/milch-cattle-loan';

// Terms as published by the bank
const features = [
  { label: 'Purpose', text: 'Purchase of milch cattle.' },
  { label: 'Security', text: 'Title deeds of the applicant’s residential property and cultivable land.' },
  { label: 'Rate of Interest', text: '13.00%.' },
  { label: 'Period of Repayment', text: '24 months.' },
];

const documents = [
  'Title deeds relating to the applicant’s residential property and cultivable land.',
  'Latest house tax receipt for the residence / land revenue receipt for the cultivable land.',
  'Encumbrance Certificate for the last thirteen years.',
  'Photo identity card.',
  'Latest 6 passport size photos.',
];

const projectDetails = [
  'Sources of feed and fodder supply for the milch cattle.',
  'Arrangements for the sale of milk.',
  'The places where the applicant wants to purchase the animals, and whether they are Murrah or country breed.',
];

export function MilchCattleLoan() {
  return (
    <LoanPage path={path}>
      <LoanDetailLayout
        path={path}
        applyNote="Visit your nearest branch with your property documents and purchase plan, or write to us and our team will guide you."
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
