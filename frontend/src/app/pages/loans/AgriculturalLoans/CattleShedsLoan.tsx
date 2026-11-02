import { LoanBulletList, LoanDetailLayout, LoanDetailList, LoanPage } from '../../../components/common/LoanSections';

const path = '/loans/cattle-sheds-loan';

// Terms as published by the bank
const features = [
  { label: 'Purpose', text: 'Formation of cattle sheds.' },
  { label: 'Security', text: 'Original title deeds of the site proposed for the cattle shed.' },
  { label: 'Rate of Interest', text: '11.00%.' },
  { label: 'Period of Repayment', text: '5 years.' },
];

const documents = [
  'Original title deeds for the proposed cattle shed.',
  'Link documents, if any.',
  'Latest house tax receipt / land revenue receipt for the proposed site, from the concerned authorities.',
  'Encumbrance Certificate for the last thirteen years.',
  'Photo identity card.',
  'Latest 6 passport size photos.',
];

const projectDetails = [
  'Estimates and structure of the shed, duly certified by the authorised engineer and valuer of the Bank.',
  'The number of animals the applicant wants to breed, and an estimate of their fodder.',
];

export function CattleShedsLoan() {
  return (
    <LoanPage path={path}>
      <LoanDetailLayout
        path={path}
        applyNote="Visit your nearest branch with your property documents and shed estimate, or write to us and our team will guide you."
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
