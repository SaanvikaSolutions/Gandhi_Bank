import { motion } from 'motion/react';
import { CheckCircle } from 'lucide-react';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import Against from '../../../../assets/loans/Against.webp';
export function AgainstLoan()
{
    return(
        <>
        <div className="min-h-screen">
            <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
                    <div className="absolute inset-0">
                      <ImageWithFallback
                        src={Against}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/10 to-[#C9A24B]/20"></div>
                    </div>
                    <div className="relative z-10 text-center text-white px-4">
                        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 uppercase">
                        Against Deposits Loans
                      </motion.h1>
                        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl capitalize">
                        Avail quick financial assistance against your Fixed Deposits and Cash Certificates without breaking your investments.
                      </motion.p>
                      
                    </div>
            </section>
            <section className="pb-20">
                <section className="bg-[#0A2342] py-12">
                    <div className="max-w-7xl mx-auto px-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white rounded-2xl shadow-md border p-6">
                            <CheckCircle className="w-10 h-10 text-green-600 mb-4" />
                            <h3 className="font-semibold text-xl text-[#0A2342] mb-2">
                            Attractive Interest Rate
                            </h3>
                            <p className="text-gray-600">
                            Interest on the loan is charged at only 2% above the applicable
                            deposit interest rate.
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-md border p-6">
                            <CheckCircle className="w-10 h-10 text-green-600 mb-4" />
                            <h3 className="font-semibold text-xl text-[#0A2342] mb-2">
                            Up to 85% Loan
                            </h3>
                            <p className="text-gray-600">
                            Loans can be availed up to 85% of the face value of the Fixed Deposit
                            or Cash Certificate.
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-md border p-6">
                            <CheckCircle className="w-10 h-10 text-green-600 mb-4" />
                            <h3 className="font-semibold text-xl text-[#0A2342] mb-2">
                            Automatic Adjustment
                            </h3>
                            <p className="text-gray-600">
                            Loan principal and interest are automatically adjusted against the
                            maturity proceeds of the deposit.
                            </p>
                        </div>
                    </div>
                    </div>            
                </section>
                
            </section>
            <section className="relative max-w-7xl mx-auto px-4 flex items-center justify-center mb-[20px]">
                <div className="bg-white rounded-3xl shadow-lg border overflow-hidden">
                    <div className="bg-[#0A2342] text-white px-8 py-5">
                        <h3 className="text-2xl font-semibold">
                        Loan Details
                        </h3>
                    </div>
                    <div className="p-8 space-y-8">

                        <div>
                        <h4 className="text-lg font-semibold text-[#0A2342] mb-2">
                            Loan Eligibility
                        </h4>
                        <p className="text-gray-700 leading-relaxed">
                            The Bank offers loans against Fixed Deposits and Cash Certificates.
                            Customers can avail loans up to 85% of the face value of the
                            deposit. While sanctioning loans against Cash Certificates, the
                            accrued interest from the date of deposit is also considered.
                        </p>
                        </div>

                        <div className="border-t pt-6">
                        <h4 className="text-lg font-semibold text-[#0A2342] mb-2">
                            Rate of Interest
                        </h4>
                        <p className="text-gray-700 leading-relaxed">
                            Interest on the loan shall be charged at 2% above the applicable
                            deposit interest rate.
                        </p>
                        </div>

                        <div className="border-t pt-6">
                        <h4 className="text-lg font-semibold text-[#0A2342] mb-2">
                            Repayment & Settlement
                        </h4>
                        <p className="text-gray-700 leading-relaxed">
                            Upon maturity of the deposit, the outstanding loan amount together
                            with accrued interest will be adjusted against the maturity
                            proceeds. Any remaining surplus amount will be credited to the
                            depositor's Savings Account.
                        </p>
                        </div>

                        <div className="border-t pt-6">
                        <h4 className="text-lg font-semibold text-[#0A2342] mb-2">
                            If No Savings Account Exists
                        </h4>
                        <p className="text-gray-700 leading-relaxed">
                            In case the depositor does not maintain a Savings Account with the
                            Bank, the surplus amount will be kept under suspense and paid
                            through a Banker's Cheque.
                        </p>
                        </div>

                    </div>
                </div>
            </section>
        </div>
        </>
    )

}