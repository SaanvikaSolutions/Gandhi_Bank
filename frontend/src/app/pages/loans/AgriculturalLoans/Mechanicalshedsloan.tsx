import { LoanBulletList, LoanDetailLayout, LoanDetailList, LoanPage } from '../../../components/common/LoanSections';

const path = '/loans/mechanical-sheds-loan';

// Terms as published by the bank
const features = [
  { label: 'Purpose', text: 'Loans for mechanical sheds.' },
  { label: 'Security', text: 'Original title deeds of the applicant’s household properties in the Bank’s area of operation, or agricultural lands if any.' },
  { label: 'Rate of Interest', text: '13.00% p.a.' },
  { label: 'Period of Repayment', text: '5 years.' },
];

const documents = [
  'Original title deeds of the applicant’s household properties in the Bank’s area of operation, or agricultural lands if any.',
  'Link documents, if any.',
  'Encumbrance Certificate for the last thirteen years.',
  'Photo identity card.',
  'Latest 6 passport size photos.',
];

const projectDetails = [
  'If there is already a shed, its registration number and the licence from the authority to run the shed.',
  'The type of activities carried out in the shed.',
  'The amount of loan required and its purpose.',
];

export function Mechanicalshedsloan() {
  return (
    <LoanPage path={path}>
      <LoanDetailLayout
        path={path}
        applyNote="Visit your nearest branch with your property documents and shed details, or write to us and our team will guide you."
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
