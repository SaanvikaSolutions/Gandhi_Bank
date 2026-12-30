import { createBrowserRouter, redirect } from "react-router-dom";
import ProtectedRoute from "./pages/services/ProtectedRoute";

// Public Layout
import { Layout } from "./components/layout/Layout";

// Public Pages
import { Home } from "./pages/Home";

import { History } from "./pages/Aboutus/History";
import { VisionMission } from "./pages/Aboutus/VisionMission";
import { Management } from "./pages/Aboutus/Management";
import { Branches } from "./pages/Aboutus/Branches";

// About US
import { About } from "./pages/Aboutus/About";
import AuditorsReport from "./pages/Aboutus/AuditorsReport";
import MobileApplication from "./pages/Aboutus/MobileApplication";
import { ChairmenReport } from "./pages/Aboutus/ChairmenReport";
import { FinancialStatement } from "./pages/Aboutus/FinancialStatement";

import AnnualReports from "./pages/AnnuvalReport";

import Ombudsman from "./pages/Aboutus/Ombudsman";
import { InvestorGrievances } from "./pages/InvestorGrievances";

import { Gallery } from "./pages/Gallery";
import { Videos } from "./pages/Videos";

import { SavingsAccount } from "./pages/deposits/SavingsAccount";
import { CurrentAccount } from "./pages/deposits/CurrentAccount";
import { FixedDeposit } from "./pages/deposits/FixedDeposit";
import { RecurringDeposit } from "./pages/deposits/RecurringDeposit";
import { CompareDeposits } from "./pages/deposits/CompareDeposits";
import InterestRates from "./pages/deposits/InterestRates";

// Consumers Loan
import { PersonalLoan } from "./pages/loans/ConsumerLoans/PersonalLoan";
import { HomeLoan } from "./pages/loans/ConsumerLoans/HomeLoan";
import { GoldLoan } from "./pages/loans/ConsumerLoans/GoldLoan";
import { EducationLoan } from "./pages/loans/ConsumerLoans/EducationLoan";
import { VehicleLoan } from "./pages/loans/ConsumerLoans/VehicleLoan";
// LonTools
import LoanCalculator from "./pages/loans/Tools/LoanCalculator";

// Monitoring Loans
import { SMALoan } from "./pages/loans/MonitoringRecovery/SMALoan";

// Agricultural Loans
import { CattleShedsLoan } from "./pages/loans/AgriculturalLoans/CattleShedsLoan";
import { Mechanicalshedsloan } from "./pages/loans/AgriculturalLoans/Mechanicalshedsloan";
import { MilchCattleLoan } from "./pages/loans/AgriculturalLoans/MilchCattleLoan";
import { PoultryLoan } from "./pages/loans/AgriculturalLoans/PoultryLoan";
import { VegetablesLoans } from "./pages/loans/AgriculturalLoans/VegetablesLoan";

// Security Loans

import { AgainstLoan } from "./pages/loans/SecurityLoans/AgainstLoan";

// Business Loans

import { SmalltradersLoan } from "./pages/loans/BusinessLoans/SmalltradersLoan";
import { PettytradesLoan } from "./pages/loans/BusinessLoans/PettytradesLoan";
import { CashcreditLoan } from "./pages/loans/BusinessLoans/CashcreditLoan";


// Services

// import { CurrentAcc } from "./pages/services/CurrentAcc";
// import { SavingAcc } from "./pages/services/SavingAcc";

// banking channels
import { InternetBanking } from "./pages/services/InternetBanking";
import { MobileBanking } from "./pages/services/MobileBanking";
import { MoneyTransfer } from "./pages/services/MoneyTransfer";
import { DebitCards } from "./pages/services/DebitCards";

// import { FixedDeposits } from "./pages/services/FixedDeposits";
// import { RecurringDeposits } from "./pages/services/RecurringDeposits";
import { Lockerclosure } from "./pages/services/Lockerclosure";
import { SafeDeposit } from "./pages/services/SafeDeposit";
import { Service } from "./pages/services/Service";
import { Unclimed } from "./pages/services/Unclimed";


import { Careers } from "./pages/Careers";
import { Contact } from "./pages/Contact";
import { Downloads } from "./pages/Downloads";
import { Auctions } from "./pages/Auctions";
import { NotFound } from "./pages/NotFound";
import { TermsConditions } from "./pages/TermsConditions";
import { PrivacyPolicy } from "./pages/PrivacyPolicy";
import { Disclaimer } from "./pages/Disclaimer";

// Login
import Login from "./pages/Login";

// Admin Layout
import { AdminLayout } from "./components/admin/AdminLayout";

// Admin Pages
import { AdminAuctions } from "./pages/admin/Auctions";
import { Contacts } from "./pages/admin/Contacts";
import { AdminCareers } from "./pages/admin/Careers";
import { Applicants } from "./pages/admin/Applicants";
import { AdminDownloads } from "./pages/admin/Downloads";
import { AdminAuditorsReports } from "./pages/admin/AuditorsReports";
import { AdminAnnualReports } from "./pages/admin/AnnualReports";
import { AdminDocumentProofs } from "./pages/admin/DocumentProofs";
import { Settings } from "./pages/admin/Settings";

import { ContactSettings } from "./pages/admin/ContactSettings";
import { AdminBranches } from "./pages/admin/about/Branches";
import { AdminHistory } from "./pages/admin/History";
import { AdminManagement } from "./pages/admin/Management";
import { AdminMedia } from "./pages/admin/MediaManagement";
import { LoanCategories } from "./pages/admin/LoanCategories";
import { Loans } from "./pages/admin/Loans";
import { LoansCatalog } from "./pages/loans/LoansCatalog";
import { CompareLoans } from "./pages/loans/CompareLoans";
import { DynamicLoanPage } from "./pages/loans/DynamicLoanPage";
import { ServiceCategories } from "./pages/admin/ServiceCategories";
import { Services } from "./pages/admin/Services";
import { ServicesCatalog } from "./pages/services/ServicesCatalog";
import { DynamicServicePage } from "./pages/services/DynamicServicePage";
import { HeroBanners } from "./pages/admin/HeroBanners";
import { AdminInterestRates } from "./pages/admin/InterestRates";

export const router = createBrowserRouter([
  // ==========================
  // ADMIN LOGIN
  // ==========================
  {
    path: "/admin",
    Component: Login,
  },

  // ==========================
  // ADMIN PANEL
  // ==========================
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "dashboard",
        lazy: async () => ({ Component: (await import("./pages/admin/Dashboard")).Dashboard }),
      },
      {
        path: "activity-log",
        lazy: async () => ({ Component: (await import("./pages/admin/ActivityLog")).ActivityLog }),
      },
      {
        path: "auctions",
        Component: AdminAuctions,
      },
      {
        path: "contacts",
        Component: Contacts,
      },
      {
        path: "careers",
        Component: AdminCareers,
      },
      {
        path: "applicants",
        Component: Applicants,
      },
      {
        path: "downloads",
        Component: AdminDownloads,
      },
      {
        path: "contact-settings",
        Component: ContactSettings,
      },
      {
        path: "settings",
        Component: Settings,
      },

      // ==========================
      // ABOUT MANAGEMENT
      // ==========================
      {
        path: "branches",
        Component: AdminBranches,
      },
      {
        path: "history",
        Component: AdminHistory,
      },
      {
        path: "management",
        Component: AdminManagement,
      },
      {
        path: "media",
        Component: AdminMedia,
      },
      {
        path: "auditors-reports",
        Component: AdminAuditorsReports,
      },
      {
        path: "annual-reports",
        Component: AdminAnnualReports,
      },
      {
        path: "document-verification",
        Component: AdminDocumentProofs,
      },
      // ==========================
      // LOANS MANAGEMENT
      // ==========================
      {
        path: "loan-categories",
        Component: LoanCategories,
      },
      {
        path: "loans",
        Component: Loans,
      },
      // ==========================
      // SERVICES MANAGEMENT
      // ==========================
      {
        path: "service-categories",
        Component: ServiceCategories,
      },
      {
        path: "service-pages",
        Component: Services,
      },
      // ==========================
      // HERO BANNER MANAGEMENT
      // ==========================
      {
        path: "hero-banners",
        Component: HeroBanners,
      },
      {
        path: "interest-rates",
        Component: AdminInterestRates,
      },
    ],
  },
  // ==========================
  // PUBLIC WEBSITE
  // ==========================
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },

      // About
      { path: "about", Component: About },
      { path: "history", Component: History },
      { path: "vision-mission", Component: VisionMission },
      { path: "management", Component: Management },
      { path: "branches", Component: Branches },
      { path: "auditors-report", Component: AuditorsReport },
      { path: "mobile-app-privacy-policy", Component: MobileApplication },
      { path: "chairmans-report", Component: ChairmenReport },
      { path: "financial-statements", Component: FinancialStatement },
      { path: "banking-ombudsman", Component: Ombudsman },


      // Deposits
      {
        path: "deposits/savings-account",
        Component: SavingsAccount,
      },
      {
        path: "deposits/current-account",
        Component: CurrentAccount,
      },
      {
        path: "deposits/fixed-deposit",
        Component: FixedDeposit,
      },
      {
        path: "deposits/recurring-deposit",
        Component: RecurringDeposit,
      },
      { path: "deposits/compare", Component: CompareDeposits },
      { path: "loans/compare", Component: CompareLoans },
      {
        path: "deposits/interest-rates",
        Component: InterestRates,
      },

      //Consumer Loans
      {
        path: "loans/personal-loan",
        Component: PersonalLoan,
      },
      {
        path: "loans/home-loan",
        Component: HomeLoan,
      },
      {
        path: "loans/gold-loan",
        Component: GoldLoan,
      },
      {
        path: "loans/education-loan",
        Component: EducationLoan,
      },
      {
        path: "loans/vehicle-loan",
        Component: VehicleLoan,
      },
      {
        path: "loans/loan-calculator",
        Component: LoanCalculator,
      },

      // Monitoring Loans
      {
        path: "loans/sma-npa-loan",
        Component: SMALoan,
      },
      // Agricultural Loans
      {
        path: "loans/cattle-sheds-loan",
        Component: CattleShedsLoan,
      },
      {
        path: "/loans/mechanical-sheds-loan",
        Component: Mechanicalshedsloan,
      },
      {
        path: "loans/milch-cattle-loan",
        Component: MilchCattleLoan,
      },
      {
        path: "loans/poultry-pisciculture-loan",
        Component: PoultryLoan,
      },
      {
        path: "loans/vegetables-floriculture-loan",
        Component: VegetablesLoans,
      },
      // Security Loans
      {
        path: "loans/against-deposits-loan",
        Component: AgainstLoan,
      },
      // Business Loans
      {
        path: "loans/cash-credit-loan",
        Component: CashcreditLoan,
      },
      {
        path: "loans/small-traders-loan",
        Component: SmalltradersLoan,
      },
      {
        path: "loans/petty-traders-loan",
        Component: PettytradesLoan
      },
      // Dynamic Loans Catalog and pages
      {
        path: "loans",
        Component: LoansCatalog,
      },
      {
        path: "loans/:categorySlug/:loanSlug",
        Component: DynamicLoanPage,
      },
      // Dynamic Services Catalog and pages
      {
        path: "services",
        Component: ServicesCatalog,
      },
      {
        path: "services/:categorySlug/:serviceSlug",
        Component: DynamicServicePage,
      },
      // Services
      {
        path: "services/current-account",
        Component: CurrentAccount
      },
      {
        path: "services/savings-account",
        Component: SavingsAccount
      },
      {
        path: "services/internet-banking",
        Component: InternetBanking,
      },
      {
        path: "services/mobile-banking",
        Component: MobileBanking,
      },
      {
        path: "services/money-transfers",
        Component: MoneyTransfer,
      },
      {
        path: "services/debit-cards",
        Component: DebitCards,
      },
      {
        path: "services/fixed-deposits",
        Component: FixedDeposit,
      },

      {
        path: "services/recurring-deposits",
        Component: RecurringDeposit,
      },
      {
        path: "services/locker-closure-process",
        Component: Lockerclosure,
      },
      {
        path: "services/safe-deposit-lockers",
        Component: SafeDeposit,
      },
      {
        path: "services/service-charges",
        Component: Service
      },
      {
        path: "services/unclaimed-depositors-list",
        Component: Unclimed
      },
      // Other Pages
      {
        path: "careers",
        Component: Careers,
      },
      {
        path: "contact",
        Component: Contact,
      },
      // Investor info
      {
        path: "investor-info/banking-ombudsman",
        loader: () => redirect("/investor-info/grievances"),
      },
      {
        path: "investor-info/grievances",
        Component: InvestorGrievances,
      },
      {
        path: "investor-info/annual-reports",
        Component: AnnualReports
      },
      {
        path: "investor-info/downloads",
        Component: Downloads,
      },
      {
        path: "auctions",
        Component: Auctions,
      },

      {
        path: "Media/gallery",
        Component: Gallery,
      },
      {
        path: "Media/Videos",
        Component: Videos
      },
      // Legal Policies
      {
        path: "terms",
        Component: TermsConditions,
      },
      {
        path: "privacy",
        Component: PrivacyPolicy,
      },
      {
        path: "disclaimer",
        Component: Disclaimer,
      },
      // 404
      {
        path: "*",
        Component: NotFound,
      },
    ],
  },
]);
