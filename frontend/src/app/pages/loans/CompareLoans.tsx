import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, serif } from '../../components/common/PageHero';
import banner from '../../../assets/headerbanner.jpg';
import { getCategoryTree } from '../../../services/loanCategoryService';
import { getPublicLoan } from '../../../services/loanService';
import { loanSlabRate, usePublicInterestRates } from '../../hooks/usePublicInterestRates';

interface Row { title: string; path: string; amount?: string; rate?: string; repayment?: string }
interface Group { name: string; slug: string; loans: Row[] }

// The same categories and published loans as the menu, with the figures typed in the admin panel
async function loadGroups(): Promise<Group[]> {
  const tree = (await getCategoryTree()).data.data || [];
  const groups = await Promise.all(tree.map(async (category: any) => ({
    name: category.name,
    slug: category.slug,
    loans: await Promise.all((category.loans || []).map(async (loan: any) => {
      const highlights = (await getPublicLoan(category.slug, loan.slug)).data.data?.highlights;
      return {
        title: loan.title,
        path: `/loans/${category.slug}/${loan.slug}`,
        amount: highlights?.loanAmount,
        rate: highlights?.interestRate,
        repayment: highlights?.repaymentPeriod,
      };
    })),
  })));
  return groups.filter((group) => group.loans.length > 0);
}

export function CompareLoans() {
  const [groups, setGroups] = useState<Group[] | null>();
  const rates = usePublicInterestRates();

  useEffect(() => {
    loadGroups().then(setGroups).catch(() => setGroups(null));
  }, []);

  return <>
    <PageHero image={banner} title="Compare Loans" description="See the amount, interest rate and repayment period of our loans side by side." parent={{ label: 'Loans', path: '/loans' }} />
    <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-12 md:px-8 md:py-20">
      {groups === undefined && <p role="status" className="text-slate-600">Loading loans…</p>}
      {groups === null && <p role="alert" className="text-slate-600">Loan details are temporarily unavailable. Please try again later.</p>}
      {groups?.length === 0 && <p className="text-slate-600">No loans are published yet.</p>}
      {!!groups?.length && <p className="text-sm text-slate-600 sm:hidden">Swipe sideways to see the full comparison.</p>}
      {groups?.map((group) => (
        <section key={group.slug} className="min-w-0">
          <h2 className={`${serif} mb-4 text-3xl md:text-4xl font-medium text-brand-navy`}>{group.name}</h2>
          <div tabIndex={0} role="region" aria-label={`${group.name} comparison`} className="overflow-x-auto rounded-sm border border-brand-navy/15 bg-white">
            <table className="w-full min-w-[40rem] table-fixed border-collapse text-left text-sm">
              <thead className="bg-brand-navy text-white"><tr>
                {['Loan', 'Loan amount', 'Interest rate', 'Repayment'].map((heading) => <th key={heading} scope="col" className="p-4">{heading}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-brand-navy/15">
                {group.loans.map((loan) => <tr key={loan.path} className="odd:bg-brand-cream-50">
                  <th scope="row" className="p-4 align-top text-brand-navy"><Link to={loan.path} className="font-semibold underline">{loan.title}</Link></th>
                  {[loan.amount, loanSlabRate(rates, loan.title) ?? loan.rate, loan.repayment].map((value, column) => <td key={column} className="p-4 align-top text-slate-700">{value || '—'}</td>)}
                </tr>)}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      {!!groups?.length && <p className="text-sm text-slate-600">Rates and limits can change. Confirm them with your branch before applying.</p>}
    </div>
  </>;
}
