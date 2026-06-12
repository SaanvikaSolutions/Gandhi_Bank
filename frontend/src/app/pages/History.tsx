import { motion } from 'motion/react';
import { Clock } from 'lucide-react';

export function History() {
  const timeline = [
    { year: '1928', event: 'Gandhi Co-operative Urban Bank was established with a vision to serve the community' },
    { year: '1950', event: 'Expanded operations with the opening of 5 new branches across the region' },
    { year: '1975', event: 'Introduced modern banking facilities and mechanized operations' },
    { year: '1990', event: 'Computerization of banking operations for enhanced efficiency' },
    { year: '2000', event: 'Launch of Internet Banking and ATM services' },
    { year: '2010', event: 'Introduction of Mobile Banking and SMS Banking services' },
    { year: '2020', event: 'Digital transformation with UPI and enhanced online services' },
    { year: '2023', event: 'Celebrating 95 years of excellence in banking services' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[400px] flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-r from-[#003366] to-[#0066cc]"></div>
        <div className="relative z-10 text-center text-white px-4">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-bold mb-4"
          >
            Our History
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl"
          >
            95+ Years of Banking Excellence
          </motion.p>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4">
          <div className="space-y-8">
            {timeline.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-6 items-start"
              >
                <div className="flex-shrink-0 w-32 text-right">
                  <div className="inline-block bg-[#0066cc] text-white px-4 py-2 rounded-full font-bold">
                    {item.year}
                  </div>
                </div>
                <div className="flex-shrink-0 w-4 h-4 bg-[#0066cc] rounded-full mt-2 relative">
                  <div className="absolute top-4 left-1/2 w-px h-20 bg-gray-300 -translate-x-1/2"></div>
                </div>
                <div className="flex-1 bg-white p-6 rounded-xl shadow-md">
                  <p className="text-gray-700">{item.event}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
