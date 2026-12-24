import { DocumentVerification } from "../../components/common/DocumentVerification";
import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import { UserCircle } from "lucide-react";
import chaimenimg from "../../../assets/Management/mouli.png"
import { PageHero, serif } from '../../components/common/PageHero';

const chairmanData = {
  title: "Chairman's Report",
  description:
    "Access the Chairman's Report to learn about the bank's performance, achievements, strategic initiatives, and future vision for growth and customer service excellence.",

  chairman: {
    name: "MR. Chandra mouli ",
    designation: "Chairman",
    organization: "The Gandhi Co-operative Urban Bank Ltd.",
    city: "Vijayawada",
    state: "Andhra Pradesh - 520002",
    country: "India",
    image:chaimenimg,
  },

  message: [
    "We remain committed to delivering trusted banking services while maintaining financial strength and customer confidence. Our focus continues to be on sustainable growth, innovation, and creating long-term value for our customers and stakeholders.",

    "The bank continues to strengthen its position through prudent financial management, customer-centric services, technological advancements, and adherence to the highest standards of governance and compliance.",
  ],
};

export function ChairmenReport() {
  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={galleryBanner}
        title={chairmanData.title}
        description={chairmanData.description}
        parent={{ label: 'About Us', path: '/about' }}
      />

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="grid lg:grid-cols-3 gap-10 lg:gap-14 items-start">
          {/* Chairman Profile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative lg:sticky lg:top-32 max-w-sm mx-auto lg:max-w-none w-full md:ml-4 lg:ml-4 md:mt-4"
          >
            <div className="absolute -top-4 -left-4 w-full h-full border border-brand-gold/70 rounded-sm hidden md:block" />
            <div className="relative bg-white rounded-sm border border-brand-navy/10 overflow-hidden shadow-[0_30px_60px_-30px_rgba(10,35,66,0.5)]">
              <div className="relative aspect-[4/5] bg-gradient-to-br from-brand-navy to-brand-navy-light">
                {chairmanData.chairman.image ? (
                  <img src={chaimenimg} alt={chairmanData.chairman.name} className="absolute inset-0 w-full h-full object-cover object-top" />
                ) : (
                  <UserCircle strokeWidth={1} size={110} className="absolute inset-0 m-auto text-brand-gold" />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-navy-deep via-brand-navy-deep/80 to-transparent pt-16 pb-5 px-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-light">
                    {chairmanData.chairman.designation}
                  </p>
                  <h3 className={`${serif} text-white text-2xl font-medium mt-1.5`}>
                    {chairmanData.chairman.name}
                  </h3>
                </div>
              </div>

              <div className="p-6 text-sm text-slate-600 space-y-1.5">
                <p className="font-semibold text-brand-navy">{chairmanData.chairman.organization}</p>
                <p>{chairmanData.chairman.city}</p>
                <p>{chairmanData.chairman.state}</p>
                <p>{chairmanData.chairman.country}</p>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-2">
            {/* Chairman Message */}
            <div>
              <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm mb-5">
                <span className="w-10 h-px bg-brand-gold" />
                From the Chairman
              </span>
              <h3 className={`${serif} text-3xl md:text-[2.6rem] font-medium text-brand-navy leading-[1.2] mb-8`}>
                Chairman's Message
              </h3>

              {chairmanData.message.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? `${serif} text-lg md:text-xl text-brand-navy/85 leading-relaxed mb-6 border-l-2 border-brand-gold pl-5`
                      : "text-slate-600 leading-relaxed mb-5"
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <DocumentVerification category="chairman-reports" title="Chairman's reports" />
          </div>
        </div>
      </section>
    </div>
  );
}
