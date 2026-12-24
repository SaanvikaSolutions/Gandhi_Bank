import { LoanBulletList, LoanDetailLayout, LoanDetailList, LoanPage } from '../../../components/common/LoanSections';

const path = '/loans/poultry-pisciculture-loan';

// Terms as published by the bank
const features = [
  { label: 'Purpose', text: 'Rearing poultry or fish (poultry farms and pisciculture).' },
  { label: 'Security', text: 'Title deeds of the applicant’s landed or residential property.' },
  { label: 'Rate of Interest', text: '13.00% p.a., compounded quarterly.' },
  { label: 'Period of Repayment', text: '60 months.' },
  { label: 'Leased Farms', text: 'Accepted with a lease agreement from the owner of the land.' },
];

const documents = [
  'Title deeds relating to the landed property / residential property of the applicant.',
  'If the farm is on lease, the lease agreement from the owner of the land proposed for the poultry / fish farm.',
  'Latest land revenue receipt.',
  'Encumbrance Certificate for the last 13 years.',
  'Photo identity card.',
  'Latest 6 passport size photos.',
];

const projectDetails = [
  'Estimates for the poultry shed: its area in square yards / cents, and whether the site is owned or leased.',
  'Nature of the shed.',
  'Number of birds the applicant wants to rear.',
  'Source of supply of feed and water.',
  'Safety measures the applicant proposes to adopt.',
  'Marketing facility for the eggs / chicken / fish.',
];

export function PoultryLoan() {
  return (
    <LoanPage path={path} eligibility={features.filter(row => ["Purpose", "Security", "Leased Farms"].includes(row.label)).map(row => row.text)} documents={documents} terms={{ annualRate: features.find(row => row.label === "Rate of Interest")?.text }}>
      <LoanDetailLayout
        path={path}
        applyNote="Visit your nearest branch with your property documents and farm estimates, or write to us and our team will guide you."
      >
        <LoanDetailList title="Features & Benefits" rows={features} />
        <LoanBulletList
          title="Project Details to Furnish"
          items={projectDetails}
        />
      </LoanDetailLayout>
    </LoanPage>
  );
}
