// Shown on the homepage when no hero banners exist in the database (or the API fails).
// Same content as backend/seedHeroBanners.js.
import savingsHero from '../../assets/home/savings.png';
import homeHero from '../../assets/home/home.png';
import goldHero from '../../assets/loans/gold.png';

export const defaultHeroSlides: any[] = [
  {
    badge: "SAVINGS & DEPOSITS",
    title: "Secure Your Future with High-Interest Savings",
    subtitle: "Grow your wealth systematically with competitive interest rates on deposits and seamless banking experience.",
    desktopImage: savingsHero,
    overlayColor: "Blue",
    overlayOpacity: 50,
    textAlignment: "Left",
    displayOrder: 1,
    autoSlideEnabled: true,
    autoSlideDuration: 5000,
    isActive: true,
    buttons: [
      {
        text: "Open Savings Account",
        link: "/deposits/savings-account",
        style: "Primary",
        openInNewTab: false
      },
      {
        text: "View Interest Rates",
        link: "/deposits/interest-rates",
        style: "Outline",
        openInNewTab: false
      }
    ]
  },
  {
    badge: "HOME LOANS",
    title: "Your Dream Home is Now Within Reach",
    subtitle: "Avail Home Construction and Renovation loans at attractive interest rates starting from 8.5% p.a. with minimal documentation.",
    desktopImage: homeHero,
    overlayColor: "Black",
    overlayOpacity: 60,
    textAlignment: "Center",
    displayOrder: 2,
    autoSlideEnabled: true,
    autoSlideDuration: 6000,
    isActive: true,
    buttons: [
      {
        text: "Calculate EMI",
        link: "/loans/loan-calculator",
        style: "Primary",
        openInNewTab: false
      },
      {
        text: "Apply Now",
        link: "/loans/home-loan",
        style: "Secondary",
        openInNewTab: false
      }
    ]
  },
  {
    badge: "GOLD & PERSONAL LOANS",
    title: "Instant Liquidity Against Your Valuables",
    subtitle: "Get immediate funding with low-interest gold loans. Quick disbursement and flexible repayment options.",
    desktopImage: goldHero,
    overlayColor: "Gold",
    overlayOpacity: 45,
    textAlignment: "Right",
    displayOrder: 3,
    autoSlideEnabled: true,
    autoSlideDuration: 7000,
    isActive: true,
    buttons: [
      {
        text: "Check Eligibility",
        link: "/loans/gold-loan",
        style: "Primary",
        openInNewTab: false
      }
    ]
  }
];
