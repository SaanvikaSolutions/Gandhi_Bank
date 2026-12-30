// Built-in directory of the bank's loan pages: the hero text, key figures and
// category of each. Loan pages read their header from here, the catalog uses it
// when no loan categories are published from the admin panel, and each loan
// page lists its siblings from it.
import { goldLoanTerms } from '../../data/goldLoanTerms';
import cattleImage from '../../../assets/loans/cattleloan.jpg';
import mechanicalImage from '../../../assets/loans/Mechanical.jpg';
import milchImage from '../../../assets/loans/Milch.jpg';
import poultryImage from '../../../assets/loans/Poultry.jpg';
import vegetablesImage from '../../../assets/loans/Vegetables.jpg';
import cashImage from '../../../assets/loans/Cash.jpg';
import pettyImage from '../../../assets/loans/Petty.jpg';
import smallTradersImage from '../../../assets/loans/Smalltraders.jpg';
import educationImage from '../../../assets/loans/education.png';
import goldImage from '../../../assets/loans/gold.png';
import homeImage from '../../../assets/loans/home.jpg';
import personalImage from '../../../assets/loans/personal.jpg';
import vehicleImage from '../../../assets/loans/vehicle.png';
import againstImage from '../../../assets/loans/Against.webp';
import smaImage from '../../../assets/loans/SMA.jpg';
import headerBanner from '../../../assets/headerbanner.jpg';

export interface LoanStat {
  label: string;
  value: string;
}

export interface LoanEntry {
  title: string;
  path: string;
  image: string;
  summary: string;
  stats?: LoanStat[];
}

export interface LoanGroup {
  name: string;
  slug: string;
  loans: LoanEntry[];
}

export const loanDirectory: LoanGroup[] = [
  {
    name: 'Agricultural Loans',
    slug: 'agricultural-loans',
    loans: [
      {
        title: 'Cattle Sheds Loans',
        path: '/loans/cattle-sheds-loan',
        image: cattleImage,
        summary: 'Build safe and hygienic shelters for your livestock to support better animal care and improved farm productivity.',
        stats: [
          { label: 'Loan Amount', value: '₹25 Lakhs' },
          { label: 'Interest Rate', value: '11.00% p.a.' },
          { label: 'Repayment Period', value: '5 Years' },
        ],
      },
      {
        title: 'Mechanical Sheds Loans',
        path: '/loans/mechanical-sheds-loan',
        image: mechanicalImage,
        summary: 'Financial assistance for the construction and development of mechanical sheds to support efficient farming operations and equipment protection.',
        stats: [
          { label: 'Loan Purpose', value: 'Mechanical Sheds' },
          { label: 'Interest Rate', value: '13.00% p.a.' },
          { label: 'Repayment Period', value: '5 Years' },
        ],
      },
      {
        title: 'Milch Cattle Loans',
        path: '/loans/milch-cattle-loan',
        image: milchImage,
        summary: 'Empowering dairy farmers with reliable financing for milch cattle purchase.',
        stats: [
          { label: 'Loan Amount', value: '₹20 Lakhs' },
          { label: 'Interest Rate', value: '13.00% p.a.' },
          { label: 'Repayment Period', value: '24 Months' },
        ],
      },
      {
        title: 'Poultry Farms / Pisciculture Loans',
        path: '/loans/poultry-pisciculture-loan',
        image: poultryImage,
        summary: 'Financial assistance for establishing and expanding poultry farms and fish farming activities to support sustainable income generation.',
        stats: [
          { label: 'Loan Amount', value: '₹20 Lakhs' },
          { label: 'Interest Rate', value: '13.00% p.a.' },
          { label: 'Repayment Period', value: '60 Months' },
        ],
      },
      {
        title: 'Vegetables & Floriculture Loans',
        path: '/loans/vegetables-floriculture-loan',
        image: vegetablesImage,
        summary: 'Financial assistance for cultivating vegetables and flowers, helping farmers improve productivity and increase agricultural income.',
        stats: [
          { label: 'Loan Amount', value: '₹5 Lakhs' },
          { label: 'Interest Rate', value: '13.00% p.a.' },
          { label: 'Repayment Period', value: '12 Months' },
        ],
      },
    ],
  },
  {
    name: 'Business Loans',
    slug: 'business-loans',
    loans: [
      {
        title: 'Cash Credit Accommodation Loans',
        path: '/loans/cash-credit-loan',
        image: cashImage,
        summary: 'Flexible working capital finance to help business owners manage day-to-day operations and meet their trading requirements.',
        stats: [
          { label: 'Facility Type', value: 'Working Capital' },
          { label: 'Interest Rate', value: '13.00% p.a.' },
          { label: 'Renewal', value: 'Annual Review' },
        ],
      },
      {
        title: 'Petty Traders Loans',
        path: '/loans/petty-traders-loan',
        image: pettyImage,
        summary: 'Finance for petty traders to buy stock and run their daily business.',
        stats: [
          { label: 'Loan Amount', value: '₹20 Lakhs' },
          { label: 'Interest Rate', value: '13.00% p.a.' },
          { label: 'Repayment Period', value: '12 Months' },
        ],
      },
      {
        title: 'Small Traders Loans',
        path: '/loans/small-traders-loan',
        image: smallTradersImage,
        summary: 'Helping small traders expand their businesses with reliable and affordable financing.',
        stats: [
          { label: 'Loan Amount', value: '₹10 Lakhs' },
          { label: 'Interest Rate', value: '13.00% p.a.' },
          { label: 'Repayment Period', value: '3 Years' },
        ],
      },
    ],
  },
  {
    name: 'Consumer Loans',
    slug: 'consumer-loans',
    loans: [
      {
        title: 'Education Loan',
        path: '/loans/education-loan',
        image: educationImage,
        summary: 'Invest in your future with education financing',
        stats: [
          { label: 'Loan Amount', value: 'Ask the branch' },
          { label: 'Interest Rate', value: '13.00% p.a.' },
          { label: 'Tenure', value: 'Set by the bank' },
        ],
      },
      {
        title: 'Gold Loan',
        path: '/loans/gold-loan',
        image: goldImage,
        summary: 'Quick loans against your gold ornaments',
        stats: [
          { label: 'Loan Amount', value: `Up to ${goldLoanTerms.maxAmount}` },
          { label: 'Interest Rate', value: goldLoanTerms.annualRate },
          { label: 'Loan-to-Value', value: goldLoanTerms.loanToValue },
        ],
      },
      {
        title: 'Home Loan',
        path: '/loans/home-loan',
        image: homeImage,
        summary: 'Make your dream home a reality',
        stats: [
          { label: 'Loan Amount', value: '₹50 Lakhs' },
          { label: 'Interest Rate', value: '8.50% p.a.' },
          { label: 'Tenure', value: '20 Years' },
        ],
      },
      {
        title: 'Personal Loan',
        path: '/loans/personal-loan',
        image: personalImage,
        summary: 'Quick approval with competitive interest rates',
        stats: [
          { label: 'Loan Amount', value: '₹10 Lakhs' },
          { label: 'Interest Rate', value: '10.50% p.a.' },
          { label: 'Tenure', value: '5 Years' },
        ],
      },
      {
        title: 'Vehicle Loan',
        path: '/loans/vehicle-loan',
        image: vehicleImage,
        summary: 'Drive your dream vehicle today',
      },
    ],
  },
  {
    name: 'Deposit & Security Loans',
    slug: 'deposit-security-loans',
    loans: [
      {
        title: 'Against Deposits Loans',
        path: '/loans/against-deposits-loan',
        image: againstImage,
        summary: 'Avail quick financial assistance against your Fixed Deposits and Cash Certificates without breaking your investments.',
      },
    ],
  },
  {
    name: 'Monitoring & Recovery',
    slug: 'monitoring-recovery',
    loans: [
      {
        title: 'SMA/NPA Classification',
        path: '/loans/sma-npa-loan',
        image: smaImage,
        summary: 'Understand how loan accounts are classified as Special Mention Accounts (SMA) or Non-Performing Assets (NPA) based on repayment delays and RBI guidelines.',
      },
    ],
  },
  {
    name: 'Tools',
    slug: 'tools',
    loans: [
      {
        title: 'Loan EMI Calculator',
        path: '/loans/loan-calculator',
        image: headerBanner,
        summary: "Plan your finances with Gandhi Bank's smart calculator",
      },
    ],
  },
];

export function findLoan(path: string) {
  for (const group of loanDirectory) {
    const loan = group.loans.find((entry) => entry.path === path);
    if (loan) return { group, loan };
  }
  throw new Error(`No loan registered in loanDirectory for path "${path}"`);
}
