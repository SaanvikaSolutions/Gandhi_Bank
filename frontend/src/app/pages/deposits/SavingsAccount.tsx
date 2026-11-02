import React, { useState, useEffect } from 'react';
import { LoanChecklist, LoanListCards, LoanStats } from '../../components/common/LoanSections';
import { ServicePage } from '../../components/common/ServiceSections';
import { getInterestRates } from '../../../services/interestRateService';

export function SavingsAccount() {
  const [savingsRate, setSavingsRate] = useState("3.00%");

  useEffect(() => {
    getInterestRates()
      .then((res) => {
        if (res.data.success && res.data.data) {
          setSavingsRate(res.data.data.savingsRate);
        }
      })
      .catch((err) => console.error("Error fetching savings rate:", err));
  }, []);
  const features = [
    'Attractive interest rates on your deposits',
    'No minimum balance requirement',
    'Free debit card with ATM access',
    'Internet and mobile banking facilities',
    'Quarterly interest credits',
    'Passbook and statement facilities',
  ];

  const benefits = [
    'Safe and secure savings',
    'Easy access to funds',
    'Competitive interest rates',
    'Nomination facility available',
  ];

  const documents = [
    'Identity Proof (Aadhaar, PAN Card, Passport, Voter ID)',
    'Address Proof (Utility Bill, Ration Card, Driving License)',
    'Recent passport-size photographs',
    'PAN Card (mandatory)',
  ];

  const eligibility = [
    'Individuals (18 years and above)',
    'Minors (through guardian)',
    'Joint accounts (up to 2 holders)',
    'Resident Indians',
  ];

  return (
    <ServicePage
      path="/services/savings-account"
      cta={{
        heading: 'Ready to Open Your Savings Account?',
        description: 'Visit your nearest branch or contact us for assistance',
        primary: { label: 'Find a Branch', to: '/branches' },
        secondary: { label: 'Contact Us', to: '/contact' },
      }}
    >
      {/* Interest Rate */}
      <LoanStats stats={[{ label: 'Interest Rate', value: `${savingsRate} p.a.` }]} note="*Terms and conditions apply" />

      {/* Features */}
      <LoanChecklist
        eyebrow="Why Choose It"
        title="Key Features"
        description="Everything you need in a savings account"
        items={features}
      />

      {/* Benefits, Eligibility & Documents Required */}
      <LoanListCards
        cards={[
          { title: 'Benefits', items: benefits },
          { title: 'Eligibility', items: eligibility },
          { title: 'Documents Required', items: documents },
        ]}
      />
    </ServicePage>
  );
}
