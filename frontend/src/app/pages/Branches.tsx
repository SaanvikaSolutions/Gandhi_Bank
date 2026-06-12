import { motion } from 'motion/react';
import { MapPin, Phone, Clock } from 'lucide-react';

export function Branches() {
  const branches = [
    {
      name: 'Head Office',
      address: 'Museum Road, Governorpet, Vijayawada-520002',
      phone: '0866-2433379',
      timings: '10:00 AM - 4:00 PM',
      city: 'Vijayawada',
    },
    {
      name: 'MG Road Branch',
      address: 'MG Road, Near City Center, Vijayawada-520001',
      phone: '0866-2436365',
      timings: '10:00 AM - 4:00 PM',
      city: 'Vijayawada',
    },
    {
      name: 'Benz Circle Branch',
      address: 'Benz Circle, Main Road, Vijayawada-520010',
      phone: '0866-2445678',
      timings: '10:00 AM - 4:00 PM',
      city: 'Vijayawada',
    },
    {
      name: 'Gunadala Branch',
      address: 'Gunadala, Krishna Lanka, Vijayawada-520004',
      phone: '0866-2456789',
      timings: '10:00 AM - 4:00 PM',
      city: 'Vijayawada',
    },
    {
      name: 'Auto Nagar Branch',
      address: 'Auto Nagar Industrial Area, Vijayawada-520007',
      phone: '0866-2467890',
      timings: '10:00 AM - 4:00 PM',
      city: 'Vijayawada',
    },
    {
      name: 'Machilipatnam Branch',
      address: 'Main Road, Machilipatnam-521001',
      phone: '08672-234567',
      timings: '10:00 AM - 4:00 PM',
      city: 'Machilipatnam',
    },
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
            Our Branches
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl"
          >
            Find a branch near you
          </motion.p>
        </div>
      </section>

      {/* Branches Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {branches.map((branch, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <h3 className="text-xl font-bold text-[#0066cc] mb-4">{branch.name}</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
                    <span className="text-gray-700 text-sm">{branch.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700 text-sm">{branch.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700 text-sm">{branch.timings}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
