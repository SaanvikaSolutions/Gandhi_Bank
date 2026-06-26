import { motion } from 'motion/react';
import { User, Briefcase } from 'lucide-react';
import { useEffect, useState } from 'react';
import managementbg from "../../../assets/about/management.jpeg";
import mouli from "../../../assets/Management/mouli.png";
import { getMembers } from '../../../services/managementService';

interface TeamMember {
  name: string;
  position: string;
  experience: string;
  img?: string;
}

const fallbackTeam: TeamMember[] = [
  {
    name: 'Mr.Chandra Mouli',
    position: 'Chairman',
    experience: '25+ years in banking',
    img: mouli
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
    img: mouli
  },
  {
    name: 'Mrs. Meena Iyer',
    position: 'Head of Compliance',
    experience: '10+ years in regulatory compliance',
  },
];

export function Management() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const res = await getMembers();
        setTeam(res.data.data || []);
      } catch (error) {
        console.error("Error fetching management team:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, []);

  const displayTeam = team.length > 0 ? team : fallbackTeam;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      {/* Hero */}
      <section className="relative h-[260px] md:h-[400px] overflow-hidden">

        {/* Background Image */}
        <img
          src={managementbg}
          alt="Management Banner"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-[#0A2342]/30"></div>

        {/* Content */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-xl px-8 md:px-16 text-white">

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
            >
              Management Team
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-white/90"
            >
              Leadership that drives excellence
            </motion.p>

            <div className="w-20 h-1 bg-[#C9A24B] mt-5 rounded-full"></div>

          </div>
        </div>

      </section>

      {/* Team */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayTeam.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div className="bg-gradient-to-r from-[#0A2342] to-[#C9A24B] p-6 text-white text-center">
                  <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4"> 
                      {
                        member.img ? 
                        (
                          <img src={member.img} alt="manager-img"  className="w-full h-24 rounded-full object-cover"/>
                        ):
                        (
                          <User className="w-12 h-12" /> 
                        )
                      }
                  </div>
                  <h3 className="text-xl font-bold">{member.name}</h3>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-[#C9A24B] mb-2">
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
