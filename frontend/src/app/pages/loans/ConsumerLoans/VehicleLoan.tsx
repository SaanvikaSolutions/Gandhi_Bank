import { motion } from 'motion/react';
import { CheckCircle, Car } from 'lucide-react';
import vehicleloan from "../../../../assets/loans/vehicle.png"
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';

export function VehicleLoan() {
  return (
    <div className="min-h-screen">
      <section className="relative h-[260px] md:h-[400px] flex items-center justify-center bg-gradient-to-r from-[#0A2342] to-[#C9A24B]">
        <div className="absolute inset-0">
                  <ImageWithFallback
                    src={vehicleloan}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/10 to-[#C9A24B]/20"></div>
                </div>
        <div className="relative z-10 text-center text-white px-4">
          <Car className="w-16 h-16 mx-auto mb-6" />
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Vehicle Loan
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Drive your dream vehicle today
          </motion.p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['New & used vehicles', 'Up to 90% financing', 'Competitive rates', 'Quick approval', 'Flexible tenure', 'Low processing fees'].map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-start gap-3 bg-white p-6 rounded-xl shadow-md">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
