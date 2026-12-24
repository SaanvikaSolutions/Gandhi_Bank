import { Link } from 'react-router-dom';
import { PageHero } from '../../components/common/PageHero';
import { DocumentChecklist } from '../../components/common/DocumentChecklist';
import { depositVisitDocuments } from '../../components/common/DepositApplication';
import { usePublicInterestRates } from '../../hooks/usePublicInterestRates';
import banner from '../../../assets/headerbanner.jpg';

export function CompareDeposits() {
  const rates = usePublicInterestRates();
  const savingsRate = rates?.savingsRate?.trim();
  const fdAvailable = Boolean(rates?.depositRates?.length);
  const rows = [
    { product: 'Savings Account', path: '/deposits/savings-account', funding: 'Deposit and withdraw as needed', term: 'No fixed maturity', rate: savingsRate ? `${savingsRate} p.a.` : null },
    { product: 'Fixed Deposit (FD)', path: '/deposits/fixed-deposit', funding: 'Deposit a lump sum', term: 'Choose a fixed term from the rate chart', rate: fdAvailable ? 'Varies by term' : null },
    { product: 'Recurring Deposit (RD)', path: '/deposits/recurring-deposit', funding: 'Deposit a fixed amount each month', term: 'Choose a fixed term with the branch', rate: fdAvailable ? 'Applicable FD rate for the term' : null },
  ];

  return <>
    <PageHero image={banner} title="Compare Deposits" description="Compare how Savings Accounts, Fixed Deposits and Recurring Deposits work." />
    <div className="mx-auto grid max-w-7xl gap-7 px-4 py-12 md:px-8 md:py-20">
      <div>
        <p className="mb-2 text-sm text-slate-600 sm:hidden" id="compare-deposits-hint">Swipe sideways to see the full comparison.</p>
        <div tabIndex={0} role="region" aria-label="Deposit comparison" aria-describedby="compare-deposits-hint" className="overflow-x-auto rounded-sm border border-brand-navy/15">
          <table className="w-full min-w-[35rem] border-collapse text-left text-sm md:text-base">
            <caption className="sr-only">Savings Account, Fixed Deposit and Recurring Deposit comparison</caption>
            <thead className="bg-brand-navy text-white"><tr>
              {['Product', 'How you deposit', 'Term', 'Interest'].map(label => <th key={label} scope="col" className="p-4">{label}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-brand-navy/15">
              {rows.map(row => <tr key={row.path} className="odd:bg-brand-cream-50">
                <th scope="row" className="p-4 align-top text-brand-navy">
                  <Link to={row.path} className="font-semibold underline">{row.product}</Link>
                  <Link to={`${row.path}#product-enquiry`} className="mt-2 block text-sm font-medium underline">Enquire about {row.product}</Link>
                </th>
                <td className="p-4 align-top text-slate-700">{row.funding}</td>
                <td className="p-4 align-top text-slate-700">{row.term}</td>
                <td className="p-4 align-top text-slate-700">{row.rate ?? (rates === undefined ? 'Loading rates…' : 'Rate unavailable')}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-slate-700">Confirm minimum amounts, available terms, and withdrawal conditions with your branch. <Link to="/deposits/interest-rates" className="font-semibold text-brand-navy underline">View the rate chart</Link>.</p>
      </div>
      <DocumentChecklist product="Savings and deposits" documents={depositVisitDocuments} />
    </div>
  </>;
}
