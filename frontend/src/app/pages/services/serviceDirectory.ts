// Built-in directory of the bank's service pages: header text, image and
// category of each. Service pages read their header from here, the catalog
// uses it when no service categories are published from the admin panel, and
// each page lists its siblings from it.
import currentAccountImage from '../../../assets/deposit/current_account.png';
import savingsImage from '../../../assets/deposit/savings.png';
import internetImage from '../../../assets/top/internet.png';
import mobileImage from '../../../assets/top/mobile_banking.png';
import moneyImage from '../../../assets/Services/Money.jpg';
import debitCardsImage from '../../../assets/top/debit_cards.png';
import fixedImage from '../../../assets/deposit/fixed.png';
import recurringImage from '../../../assets/deposit/recurring.png';
import lockerImage from '../../../assets/Services/locker.jpg';
import chargesImage from '../../../assets/Services/servicecharges.png';
import unclaimedImage from '../../../assets/Services/unclimed.jpg';
import ratesImage from '../../../assets/hero-banner-bg.jpg';
import headerBanner from '../../../assets/headerbanner.jpg';

export interface ServiceEntry {
  title: string;
  path: string;
  /** Picture used on cards and, unless heroImage is set, in the page header */
  image: string;
  /** Header background when the picture itself is shown inside the page */
  heroImage?: string;
  summary: string;
}

export interface ServiceGroup {
  name: string;
  slug: string;
  services: ServiceEntry[];
}

export const serviceDirectory: ServiceGroup[] = [
  {
    name: 'Accounts',
    slug: 'accounts',
    services: [
      {
        title: 'Current Account',
        path: '/services/current-account',
        image: currentAccountImage,
        summary: 'Perfect for your business banking needs',
      },
      {
        title: 'Savings Account',
        path: '/services/savings-account',
        image: savingsImage,
        summary: 'Secure your savings with attractive interest rates',
      },
    ],
  },
  {
    name: 'Banking Channels',
    slug: 'banking-channels',
    services: [
      {
        title: 'Internet Banking',
        path: '/services/internet-banking',
        image: internetImage,
        summary: 'Bank anytime, anywhere with our secure online banking',
      },
      {
        title: 'Mobile Banking',
        path: '/services/mobile-banking',
        image: mobileImage,
        summary: 'Banking at your fingertips',
      },
      {
        title: 'Money Transfers',
        path: '/services/money-transfers',
        image: moneyImage,
        heroImage: headerBanner,
        summary: 'Our Money Transfer services provide a fast, secure, and reliable way to send and receive funds through NEFT, RTGS, IMPS, and digital banking channels.',
      },
    ],
  },
  {
    name: 'Cards',
    slug: 'cards',
    services: [
      {
        title: 'Debit Cards',
        path: '/services/debit-cards',
        image: debitCardsImage,
        summary: 'Convenient and secure payments',
      },
    ],
  },
  {
    name: 'Deposits',
    slug: 'deposits',
    services: [
      {
        title: 'Fixed Deposit',
        path: '/services/fixed-deposits',
        image: fixedImage,
        summary: 'Guaranteed returns with competitive interest rates',
      },
      {
        title: 'Recurring Deposit',
        path: '/services/recurring-deposits',
        image: recurringImage,
        summary: 'Build wealth systematically with monthly deposits',
      },
    ],
  },
  {
    name: 'Locker Services',
    slug: 'locker-services',
    services: [
      {
        title: 'Locker Closure Process',
        path: '/services/locker-closure-process',
        image: lockerImage,
        heroImage: headerBanner,
        summary: 'Our Locker Closure Process ensures a smooth and secure closure of your locker account upon completion of the required formalities and dues clearance.',
      },
      {
        title: 'Safe Deposit Lockers',
        path: '/services/safe-deposit-lockers',
        image: lockerImage,
        heroImage: headerBanner,
        summary: 'Protect your valuables with our Safe Deposit Locker facility, designed to provide security, convenience, and peace of mind.',
      },
    ],
  },
  {
    name: 'Charges & Information',
    slug: 'charges-information',
    services: [
      {
        title: 'Service Charges',
        path: '/services/service-charges',
        image: chargesImage,
        heroImage: headerBanner,
        summary: 'View detailed information on charges applicable to various banking services, ensuring complete transparency and convenience for our customers.',
      },
      {
        title: 'Unclaimed Depositors List',
        path: '/services/unclaimed-depositors-list',
        image: unclaimedImage,
        heroImage: headerBanner,
        summary: 'Access the Unclaimed Depositors List to view details of dormant or unclaimed deposits and take the necessary steps to claim funds that remain inactive or unpaid with the bank.',
      },
    ],
  },
  {
    name: 'Rates',
    slug: 'rates',
    services: [
      {
        title: 'Interest Rates',
        path: '/deposits/interest-rates',
        image: ratesImage,
        summary: 'We offer competitive interest rates on all our deposit and loan products. Grow your wealth and fund your dreams with Gandhi Bank.',
      },
    ],
  },
];

export function findService(path: string) {
  for (const group of serviceDirectory) {
    const service = group.services.find((entry) => entry.path === path);
    if (service) return { group, service };
  }
  throw new Error(`No service registered in serviceDirectory for path "${path}"`);
}
