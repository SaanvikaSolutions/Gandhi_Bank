import { motion } from 'motion/react';
import { Building2, Users, Award, Target } from 'lucide-react';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import about from "../../../assets/about/about.png";
import about1 from "../../../assets/about/about1.jpg";

export function About() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section
        className="relative h-[260px] md:h-[500px] overflow-hidden"
        style={{
          backgroundImage: `url(${about})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-[#0A2342]/40"></div>

        {/* Content */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-xl px-8 md:px-16 text-white">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
            >
              About Us
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-white/90"
            >
              Serving the community since 1928
            </motion.p>

            {/* Optional line like image */}
            <div className="w-20 h-1 bg-[#C9A24B] mt-5 rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-6">The Gandhi Co-operative Urban Bank Ltd.</h2>
              <p className="text-gray-600 mb-4">
                Established in 1928, The Gandhi Co-operative Urban Bank Ltd. has been a pillar of financial strength and stability in the community for over 95 years. Our journey began with a simple mission: to provide accessible and reliable banking services to every individual and business.
              </p>
              <p className="text-gray-600 mb-4">
                Over the decades, we have grown from a small cooperative bank to a trusted financial institution serving thousands of customers across multiple branches. Our commitment to excellence, integrity, and customer satisfaction has remained unwavering throughout our journey.
              </p>
              <p className="text-gray-600">
                Today, we continue to uphold the values and principles that were laid down by our founders, while embracing modern banking technology and innovation to serve you better.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <ImageWithFallback
                src={about1}
                alt="About Gandhi Bank"
                className="w-full h-[260px] md:h-[400px] object-cover rounded-xl shadow-lg"
              />
            </motion.div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white p-8 rounded-xl shadow-lg text-center"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">25+ Branches</h3>
              <p className="text-gray-600">Serving across multiple locations</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white p-8 rounded-xl shadow-lg text-center"
            >
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">50,000+ Customers</h3>
              <p className="text-gray-600">Trusted by thousands</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-white p-8 rounded-xl shadow-lg text-center"
            >
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">95+ Years</h3>
              <p className="text-gray-600">Legacy of excellence</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="bg-white p-8 rounded-xl shadow-lg text-center"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Customer First</h3>
              <p className="text-gray-600">Your satisfaction is our priority</p>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
