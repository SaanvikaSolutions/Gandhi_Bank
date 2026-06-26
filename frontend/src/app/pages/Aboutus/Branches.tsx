import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Clock, File, Mail, Loader2 } from 'lucide-react';
import branchHero from "../../../assets/about/branches.jpeg";
import { getBranches } from '../../../services/branchService'; // Import the service

// Define the interface to match your backend model
interface Branch {
  _id: string;
  name: string;
  address: string;
  phone: string;
  mail: string;
  workingDays: string;
  timings: string;
  city: string;
  ifsc: string; // Note: using 'ifsc' to match backend
  micr: string;
}

export function Branches() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch data from backend on component mount
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const response = await getBranches();
        setBranches(response.data);
      } catch (error) {
        console.error("Error fetching branches:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBranches();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section - Static content with dynamic counts */}
      <section className="relative min-h-[500px] md:min-h-[650px] flex items-center overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="lg:-mt-40">
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-block text-[#C9A24B] font-semibold uppercase tracking-[0.25em] text-sm mb-4"
              >
                Our Network
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-6xl font-bold text-[#0A2342] mb-6"
              >
                Our Branches
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-xl"
              >
                With branches across Vijayawada and surrounding regions,
                Gandhi Co-operative Urban Bank is committed to providing
                convenient, reliable and customer-focused banking services
                wherever you are.
              </motion.p>

              <div className="w-20 h-1 bg-[#C9A24B] mt-8 rounded-full"></div>

              <div className="mt-8 flex flex-wrap gap-4">
                <div className="bg-white shadow-md rounded-xl px-5 py-3">
                  <h4 className="text-2xl font-bold text-[#0A2342]">
                    {loading ? "..." : `${branches.length}+`}
                  </h4>
                  <p className="text-sm text-gray-500">Branches</p>
                </div>
                <div className="bg-white shadow-md rounded-xl px-5 py-3">
                  <h4 className="text-2xl font-bold text-[#0A2342]">95+</h4>
                  <p className="text-sm text-gray-500">Years of Trust</p>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="relative lg:-mt-40"
            >
              <img src={branchHero} alt="Our Branches" className="w-full h-[350px] md:h-[650px] object-contain" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Branches Grid Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-[#C9A24B]" />
              <p className="mt-4 text-slate-500">Locating branches...</p>
            </div>
          ) : branches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {branches.map((branch, index) => (
                <motion.div
                  key={branch._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all border-t-4 border-[#C9A24B]"
                >
                  <h3 className="text-xl font-bold text-[#0A2342] mb-4">{branch.name}</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-[#C9A24B] flex-shrink-0 mt-1" />
                      <span className="text-gray-700 text-sm">{branch.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-700 text-sm">{branch.phone}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-700 text-sm">{branch.mail}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      <div className="text-sm text-gray-700">
                        <p className="font-medium">{branch.workingDays}</p>
                        <p>{branch.timings}</p>
                      </div>
                    </div>
                    <div className="pt-3 mt-3 border-t border-slate-100 space-y-2">
                        <div className="flex items-center gap-3">
                        <File className="w-4 h-4 text-[#C9A24B]" />
                        <span className="text-gray-600 text-xs uppercase tracking-wider">IFSC: <b className="text-slate-900 ml-1">{branch.ifsc}</b></span>
                        </div>
                        <div className="flex items-center gap-3">
                        <File className="w-4 h-4 text-[#C9A24B]" />
                        <span className="text-gray-600 text-xs uppercase tracking-wider">MICR: <b className="text-slate-900 ml-1">{branch.micr}</b></span>
                        </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-slate-500">No branches found at the moment.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}