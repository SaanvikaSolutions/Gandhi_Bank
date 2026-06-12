import { motion } from 'motion/react';
import { User, Briefcase } from 'lucide-react';

export function Management() {
  const team = [
    {
      name: 'Mr. Rajesh Kumar',
      position: 'Chairman',
      experience: '25+ years in banking',
    },
    {
      name: 'Mrs. Sunita Sharma',
      position: 'Managing Director',
      experience: '20+ years in cooperative banking',
    },
    {
      name: 'Mr. Arun Patel',
      position: 'General Manager',
      experience: '18+ years in financial services',
    },
    {
      name: 'Ms. Priya Reddy',
      position: 'Chief Financial Officer',
      experience: '15+ years in finance',
    },
    {
      name: 'Mr. Vikram Singh',
      position: 'Head of Operations',
      experience: '12+ years in banking operations',
    },
    {
      name: 'Mrs. Meena Iyer',
      position: 'Head of Compliance',
      experience: '10+ years in regulatory compliance',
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
            Management Team
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl"
          >
            Leadership that drives excellence
          </motion.p>
        </div>
      </section>

      {/* Team */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div className="bg-gradient-to-r from-[#003366] to-[#0066cc] p-6 text-white text-center">
                  <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-12 h-12" />
                  </div>
                  <h3 className="text-xl font-bold">{member.name}</h3>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-[#0066cc] mb-2">
                    <Briefcase className="w-5 h-5" />
                    <span className="font-semibold">{member.position}</span>
                  </div>
                  <p className="text-gray-600 text-sm">{member.experience}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
