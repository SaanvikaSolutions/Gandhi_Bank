import { motion } from 'motion/react';
import { User, Briefcase } from 'lucide-react';
import { PageHero, SectionHeading, serif } from '../../components/common/PageHero';
import { useEffect, useState } from 'react';
import managementbg from "../../../assets/about/management.jpeg";
import { getMembers } from '../../../services/managementService';

interface TeamMember {
  name: string;
  position: string;
  experience: string;
  img?: string;
}

export function Management() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const res = await getMembers();
        if (!Array.isArray(res.data?.data)) throw new Error("Invalid management response");
        setTeam(res.data.data);
      } catch {
        setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, []);

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={managementbg}
        title="Management Team"
        tagline="Leadership that drives excellence"
        parent={{ label: 'About Us', path: '/about' }}
      />

      {/* Team */}
      <section className="py-16 md:py-28">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading
            align="center"
            eyebrow="Our Leadership"
            title="The People Behind the Bank"
            className="mb-12 md:mb-16"
          />

          {team.length === 0 && (
            <p className="text-center text-slate-600" role="status">
              {loading ? 'Loading management details…' : loadFailed ? 'Management details are temporarily unavailable.' : 'No management profiles have been published yet.'}
            </p>
          )}
          <div className={team.length === 1 ? "max-w-sm mx-auto" : "grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8"}>
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.1, 0.5) }}
                className="group relative bg-white rounded-sm border border-brand-navy/10 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
              >
                {member.img ? (
                  <div className="relative aspect-[4/3] md:aspect-[5/4] bg-gradient-to-br from-brand-navy to-brand-navy-light overflow-hidden">
                    <img
                      src={member.img}
                      alt={member.name}
                      className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-0 bottom-0 h-[3px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
                  </div>
                ) : (
                  /* No photo: a simple text card with a gold top line and a small emblem */
                  <>
                    <div className="h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
                    <div className="px-4 pt-6 md:px-7 md:pt-8">
                      <div className="w-12 h-12 md:w-14 md:h-14 rounded-full border border-brand-gold/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-navy group-hover:border-brand-navy">
                        <User strokeWidth={1.4} className="w-5 h-5 md:w-6 md:h-6 text-brand-gold-dark transition-colors duration-300 group-hover:text-brand-gold" />
                      </div>
                    </div>
                  </>
                )}
                <div className="p-4 md:p-7">
                  <div className="flex items-center gap-2 text-brand-gold-dark mb-2.5">
                    <Briefcase strokeWidth={1.6} className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" />
                    <span className="text-sm font-semibold uppercase tracking-[0.12em]">{member.position}</span>
                  </div>
                  <h3 className={`${serif} text-lg md:text-2xl font-medium text-brand-navy leading-snug mb-2`}>{member.name}</h3>
                  <p className="text-slate-600 text-sm">{member.experience}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
