import { Link } from 'react-router-dom';
import { DocumentChecklist } from './DocumentChecklist';
import { ProductEnquiryForm } from './ProductEnquiryForm';

export const depositVisitDocuments = [
  'An officially valid document showing your identity and address, such as a passport, driving licence or voter ID.',
  'PAN or Form 60, as applicable.',
  'Any additional documents requested by the branch. If you already bank here, ask whether your KYC is up to date.',
];

export function DepositApplication({ product, amountLabel }: { product: string; amountLabel?: string }) {
  return <div className="mx-auto grid max-w-7xl gap-5 px-4 pb-14 md:gap-7 md:px-8 md:pb-24">
    <DocumentChecklist product={product} documents={depositVisitDocuments} />
    <ProductEnquiryForm product={product} amountLabel={amountLabel} />
    <Link to="/deposits/compare" className="justify-self-start font-semibold text-brand-navy underline">Compare deposits</Link>
  </div>;
}
