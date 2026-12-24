import { motion } from 'motion/react';
import { PageHero, SectionHeading, serif } from '../../components/common/PageHero';
import { useEffect, useState } from 'react';
import historyBg from "../../../assets/about/history.jpeg";
import { getHistories } from '../../../services/historyService';

interface TimelineItem {
  year: string;
  event: string;
}

const fallbackTimeline: TimelineItem[] = [
  { year: '1928', event: 'Gandhi Co-operative Urban Bank was established with a vision to serve the community' },
  { year: '1950', event: 'Expanded operations with the opening of 5 new branches across the region' },
  { year: '1975', event: 'Introduced modern banking facilities and mechanized operations' },
  { year: '1990', event: 'Computerization of banking operations for enhanced efficiency' },
  { year: '2000', event: 'Launch of Internet Banking and ATM services' },
  { year: '2010', event: 'Introduction of Mobile Banking and SMS Banking services' },
  { year: '2020', event: 'Digital transformation with UPI and enhanced online services' },
  { year: '2023', event: 'Celebrating 95 years of excellence in banking services' },
];

export function History() {
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTimeline = async () => {
      try {
        const res = await getHistories();
        const data = res.data.data || [];
        // Sort chronologically by year (ascending)
        data.sort((a: any, b: any) => {
          const yearA = parseInt(a.year) || 0;
          const yearB = parseInt(b.year) || 0;
          return yearA - yearB;
        });
        setTimeline(data);
      } catch (error) {
        console.error("Error fetching history timeline:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTimeline();
  }, []);

  const displayTimeline = timeline.length > 0 ? timeline : fallbackTimeline;

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={historyBg}
        title="Our History"
        tagline="95+ Years of Banking Excellence"
        parent={{ label: 'About Us', path: '/about' }}
      />

      {/* Timeline */}
      <section className="py-16 md:py-28">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading
            align="center"
            eyebrow="Our Journey"
            title="Milestones Through the Years"
            className="mb-14 md:mb-20"
          />

          <ol className="relative max-w-4xl mx-auto">
            <span className="absolute left-[7px] md:left-[151px] top-3 bottom-3 w-px bg-brand-gold/40" />
            {displayTimeline.map((item, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.08, 0.4) }}
                className="relative grid md:grid-cols-[120px_1fr] gap-x-16 gap-y-3 pl-10 md:pl-0 pb-10 md:pb-12 last:pb-0"
              >
                <span className="absolute left-0 md:left-[144px] top-2.5 w-[15px] h-[15px] rounded-full border-2 border-brand-gold bg-brand-cream-100" />
                <div className={`${serif} md:text-right text-3xl md:text-4xl font-medium text-brand-navy leading-none md:pt-0.5`}>
                  {item.year}
                </div>
                <div className="bg-white rounded-sm border border-brand-navy/10 border-l-2 border-l-brand-gold px-5 py-4 md:px-7 md:py-5 shadow-[0_18px_40px_-28px_rgba(10,35,66,0.45)]">
                  <p className="text-slate-700 text-base md:text-lg leading-relaxed">{item.event}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
