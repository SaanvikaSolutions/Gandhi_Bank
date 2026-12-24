import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const BANK = 'The Gandhi Co-operative Urban Bank Ltd.';
const SHORT = 'Gandhi Bank';
const DEFAULT_DESCRIPTION =
  'The Gandhi Co-operative Urban Bank Ltd., Vijayawada: savings and current accounts, fixed and recurring deposits, loans, interest rates and branch details.';

type Meta = { title: string; description?: string };

// One entry per public page. Pages that set their own title (dynamic loan and service pages) override this.
const PAGE_META: Record<string, Meta> = {
  '/': { title: `${BANK} | Vijayawada`, description: DEFAULT_DESCRIPTION },
  '/about': { title: 'About Us', description: `History, vision and management of ${BANK}.` },
  '/history': { title: 'Our History', description: `How ${BANK} grew from its founding to today.` },
  '/vision-mission': { title: 'Vision and Mission', description: `The vision and mission of ${BANK}.` },
  '/management': { title: 'Management', description: `Board of directors and management of ${BANK}.` },
  '/branches': { title: 'Branches', description: `Addresses, phone numbers, timings and IFSC codes of all ${SHORT} branches.` },
  '/auditors-report': { title: "Auditor's Report", description: `Statutory auditor's reports of ${BANK}.` },
  '/mobile-app-privacy-policy': { title: 'Mobile App Privacy Policy', description: `How the ${SHORT} mobile app handles your data.` },
  '/chairmans-report': { title: "Chairman's Report", description: `The chairman's report of ${BANK}.` },
  '/financial-statements': { title: 'Financial Statements', description: `Financial statements of ${BANK}.` },
  '/banking-ombudsman': { title: 'Banking Ombudsman and Grievances', description: `How to raise a complaint with ${SHORT} and the RBI Banking Ombudsman.` },
  '/investor-info/grievances': { title: 'Investor Grievances', description: `Contact ${SHORT} about membership, shares, or share certificates.` },
  '/deposits/savings-account': { title: 'Savings Account', description: `Open a savings account with ${SHORT}: features, interest and documents needed.` },
  '/deposits/current-account': { title: 'Current Account', description: `Current accounts for businesses and traders at ${SHORT}.` },
  '/deposits/fixed-deposit': { title: 'Fixed Deposit', description: `Fixed deposit rates, tenures and senior citizen benefits at ${SHORT}.` },
  '/deposits/recurring-deposit': { title: 'Recurring Deposit', description: `Save every month with a ${SHORT} recurring deposit.` },
  '/deposits/compare': { title: 'Compare Deposits', description: `Compare savings accounts, fixed deposits and recurring deposits at ${SHORT}.` },
  '/deposits/interest-rates': { title: 'Interest Rates', description: `Current deposit and loan interest rates at ${SHORT}, with the date they take effect.` },
  '/loans': { title: 'Loans', description: `Agricultural, business, consumer and secured loans from ${SHORT}.` },
  '/loans/personal-loan': { title: 'Personal Loan', description: `Personal loans from ${SHORT}.` },
  '/loans/home-loan': { title: 'Home Loan', description: `Home loans from ${SHORT}.` },
  '/loans/gold-loan': { title: 'Gold Loan', description: `Loans against gold ornaments from ${SHORT}.` },
  '/loans/education-loan': { title: 'Education Loan', description: `Education loans from ${SHORT}.` },
  '/loans/vehicle-loan': { title: 'Vehicle Loan', description: `Two-wheeler and car loans from ${SHORT}.` },
  '/loans/loan-calculator': { title: 'Loan EMI Calculator', description: 'Work out your monthly EMI, total interest and total amount payable.' },
  '/loans/sma-npa-loan': { title: 'SMA and NPA Classification', description: 'How loan accounts are classified as SMA and NPA, as per RBI rules.' },
  '/loans/cattle-sheds-loan': { title: 'Cattle Sheds Loan', description: `Loans for building cattle sheds from ${SHORT}.` },
  '/loans/mechanical-sheds-loan': { title: 'Mechanical Sheds Loan', description: `Loans for mechanical sheds from ${SHORT}.` },
  '/loans/milch-cattle-loan': { title: 'Milch Cattle Loan', description: `Loans for buying milch cattle from ${SHORT}.` },
  '/loans/poultry-pisciculture-loan': { title: 'Poultry and Pisciculture Loan', description: `Loans for poultry farms and fish farming from ${SHORT}.` },
  '/loans/vegetables-floriculture-loan': { title: 'Vegetables and Floriculture Loan', description: `Loans for vegetable and flower growers from ${SHORT}.` },
  '/loans/against-deposits-loan': { title: 'Loan Against Deposits', description: `Borrow against your ${SHORT} deposits.` },
  '/loans/cash-credit-loan': { title: 'Cash Credit Loan', description: `Cash credit facilities for businesses from ${SHORT}.` },
  '/loans/small-traders-loan': { title: 'Small Traders Loan', description: `Loans for small traders from ${SHORT}.` },
  '/loans/petty-traders-loan': { title: 'Petty Traders Loan', description: `Loans for petty traders from ${SHORT}.` },
  '/services': { title: 'Services', description: `Banking services offered by ${SHORT}.` },
  '/services/current-account': { title: 'Current Account', description: `Current account services from ${SHORT}.` },
  '/services/savings-account': { title: 'Savings Account', description: `Savings account services from ${SHORT}.` },
  '/services/internet-banking': { title: 'Internet Banking', description: `${SHORT} internet banking.` },
  '/services/mobile-banking': { title: 'Mobile Banking', description: `${SHORT} mobile banking app.` },
  '/services/money-transfers': { title: 'Money Transfers', description: 'NEFT, RTGS, IMPS and UPI transfers.' },
  '/services/debit-cards': { title: 'Debit Cards', description: `RuPay debit cards from ${SHORT}.` },
  '/services/fixed-deposits': { title: 'Fixed Deposits', description: `Fixed deposits at ${SHORT}.` },
  '/services/recurring-deposits': { title: 'Recurring Deposits', description: `Recurring deposits at ${SHORT}.` },
  '/services/locker-closure-process': { title: 'Locker Closure Process', description: 'How to close a safe deposit locker.' },
  '/services/safe-deposit-lockers': { title: 'Safe Deposit Lockers', description: `Safe deposit lockers at ${SHORT} branches.` },
  '/services/service-charges': { title: 'Service Charges', description: `Service charges at ${SHORT}.` },
  '/services/unclaimed-depositors-list': { title: 'Unclaimed Deposits', description: 'List of unclaimed deposits and how to claim them.' },
  '/careers': { title: 'Careers', description: `Job openings at ${SHORT}.` },
  '/contact': { title: 'Contact Us', description: `Phone, email and address of ${BANK}.` },
  '/investor-info/annual-reports': { title: 'Annual Reports', description: `Annual reports of ${BANK}.` },
  '/investor-info/downloads': { title: 'Downloads', description: `Forms and documents from ${SHORT}.` },
  '/auctions': { title: 'Auction Notices', description: `Gold and property auction notices from ${SHORT}.` },
  '/media/gallery': { title: 'Photo Gallery', description: `Photos from ${SHORT} events.` },
  '/media/videos': { title: 'Videos', description: `Videos from ${SHORT}.` },
  '/terms': { title: 'Terms and Conditions', description: `Terms of use of the ${SHORT} website.` },
  '/privacy': { title: 'Privacy Policy', description: `How ${SHORT} collects and uses your information.` },
  '/disclaimer': { title: 'Disclaimer', description: `Disclaimer for the ${SHORT} website.` },
};

const NOT_FOUND: Meta = { title: 'Page not found' };

function setMetaDescription(content: string) {
  let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!tag) {
    tag = document.createElement('meta');
    tag.name = 'description';
    document.head.appendChild(tag);
  }
  tag.content = content;
}

/** Sets a unique title and description for each public page. Renders nothing. */
export default function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const key = pathname.length > 1 ? pathname.replace(/\/+$/, '').toLowerCase() : '/';
    // Dynamic CMS pages (/loans/:category/:slug, /services/:category/:slug) set their own title.
    const isDynamic = /^\/(loans|services)\/[^/]+\/[^/]+$/.test(key);
    const meta = PAGE_META[key] ?? (isDynamic ? null : NOT_FOUND);
    if (!meta) {
      setMetaDescription(DEFAULT_DESCRIPTION);
      return;
    }
    document.title = key === '/' ? meta.title : `${meta.title} | ${BANK}`;
    setMetaDescription(meta.description ?? DEFAULT_DESCRIPTION);
  }, [pathname]);

  return null;
}
