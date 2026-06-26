import { motion } from 'motion/react';
import { Clock } from 'lucide-react';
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
    <div className="min-h-screen">
      {/* Hero */}

      <section className="relative h-[260px] md:h-[500px] overflow-hidden">
        {/* Background Image */}
        <img
          src={historyBg}
          alt="History Banner"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-[#0A2342]/10"></div>

        {/* Content */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-xl px-8 md:px-16 text-white">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
            >
              Our History
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-white/90"
            >
              95+ Years of Banking Excellence
            </motion.p>

            <div className="w-20 h-1 bg-[#C9A24B] mt-5 rounded-full"></div>
          </div>
        </div>
      </section>
      {/* Timeline */}
      <section className="py-12 md:py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="space-y-8">
            {displayTimeline.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-6 items-start"
              >
                <div className="flex-shrink-0 w-32 text-right">
                  <div className="inline-block bg-[#C9A24B] text-white px-4 py-2 rounded-full font-bold">
                    {item.year}
                  </div>
                </div>
                <div className="flex-shrink-0 w-4 h-4 bg-[#C9A24B] rounded-full mt-2 relative">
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
