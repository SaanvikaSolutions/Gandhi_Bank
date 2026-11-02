import { LoanChecklist, LoanPage } from '../../../components/common/LoanSections';

export function PettytradesLoan() {
  const futures = [
    "Identity cards of the group members.",
    "Estimated turnover from the members of the group per month.",
    "Details of trading activity.",
    " Latest passport size photos 6.",
    "Details of the persons formed into the group along with their Bio-data and particulars of their daily business and income they are earning in the past.",
    "The group has to select their leader who in-turn should give guarantee for the members in the group to the Bank for the liability of the members in the group.",
    "Under this scheme each member is jointly and severally liable for the loans outstanding against the defaulted members in case of their default to the Bank."
  ];

  return (
    <LoanPage path="/loans/petty-traders-loan">
      <LoanChecklist eyebrow="What You Need" title="Documents & Requirements" items={futures} />
    </LoanPage>
  );
}
