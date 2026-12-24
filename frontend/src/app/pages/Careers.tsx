import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Briefcase,
  MapPin,
  Users,
  X,
  Upload,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getCareers } from "../../services/careerService";
import { createApplication } from "../../services/applicationService";
import bannerbg from "../../assets/hero-banner-bg.jpg";
import { PageHero, SectionHeading, serif } from "../components/common/PageHero";

interface Career {
  _id: string;
  position: string;
  location: string;
  experience: string;
  status: string;
}

export function Careers() {
  const [openings, setOpenings] = useState<Career[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedJob, setSelectedJob] =
    useState<Career | null>(null);

  const [fullName, setFullName] =
    useState("");
  const [email, setEmail] =
    useState("");
  const [phone, setPhone] =
    useState("");

  const [resume, setResume] =
    useState<File | null>(null);

  const [documents, setDocuments] =
    useState<FileList | null>(null);

  useEffect(() => {
    fetchCareers();
  }, []);

  const fetchCareers = async () => {
    try {
     const res = await getCareers();

      setOpenings(
        (res.data.data || []).filter(
          (career: Career) =>
            career.status === "Active"
        )
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setResume(null);
    setDocuments(null);
  };

  const handleApply = async () => {
    try {
      if (!selectedJob) {
        alert("Please select a job");
        return;
      }

      if (
        !fullName ||
        !email ||
        !phone
      ) {
        alert(
          "Please fill all required fields"
        );
        return;
      }

      if (!resume) {
        alert("Please upload resume");
        return;
      }

      const formData = new FormData();

      formData.append(
        "careerId",
        selectedJob._id
      );

      formData.append(
        "fullName",
        fullName
      );

      formData.append(
        "email",
        email
      );

      formData.append(
        "phone",
        phone
      );

      formData.append(
        "resume",
        resume
      );

      if (documents) {
        Array.from(documents).forEach(
          (file) => {
            formData.append(
              "documents",
              file
            );
          }
        );
      }

      await createApplication(formData);

      alert(
        "Application submitted successfully"
      );

      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error(error);
      alert(
        "Failed to submit application"
      );
    }
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const fieldClass = "w-full px-4 py-3 bg-brand-cream-50 border border-brand-navy/15 rounded-sm text-brand-navy placeholder:text-slate-400 outline-none transition-colors focus:border-brand-gold focus:bg-white";
  const fileClass = "w-full bg-brand-cream-50 border border-brand-navy/15 rounded-sm p-2.5 text-sm text-slate-600 file:mr-3 file:rounded-sm file:border-0 file:bg-brand-navy file:px-3.5 file:py-2 file:font-semibold file:uppercase file:tracking-wider file:text-white file:cursor-pointer";
  const labelClass = "block text-sm font-semibold uppercase tracking-[0.12em] text-brand-navy mb-2";

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      {/* Hero Section */}
      <PageHero image={bannerbg} title="Careers" tagline="Join our team and grow with us" />

      {/* Jobs */}
      <section className="py-14 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">

          <SectionHeading eyebrow="Work With Us" title="Current Openings" className="mb-10 md:mb-14" />

          {loading ? (
            <div className="text-center py-16 md:py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-gold mx-auto mb-4"></div>
              <p className="text-slate-500">Loading Careers...</p>
            </div>
          ) : openings.length === 0 ? (
            <div className="text-center py-16 md:py-20 bg-white rounded-sm border border-brand-navy/10">
              <Briefcase strokeWidth={1.2} className="w-10 h-10 text-brand-gold mx-auto mb-4" />
              <p className="text-slate-500">No Open Positions Available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
              {openings.map((job) => (
                <motion.div
                  key={job._id}
                  initial={{
                    opacity: 0,
                    y: 20,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{
                    once: true,
                  }}
                  className="group relative flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6 bg-white p-6 md:p-8 rounded-sm border border-brand-navy/10 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
                >
                  <span className="absolute left-0 top-0 h-[2px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
                  <div className="w-12 h-12 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-navy group-hover:border-brand-navy">
                    <Briefcase strokeWidth={1.4} className="w-5 h-5 text-brand-gold-dark transition-colors duration-300 group-hover:text-brand-gold" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className={`${serif} text-xl md:text-2xl font-medium text-brand-navy mb-3 leading-snug`}>
                      {job.position}
                    </h3>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">

                      <div className="flex items-center gap-2">
                        <MapPin strokeWidth={1.5} className="w-4 h-4 text-brand-gold-dark" />
                        <span>
                          {job.location}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Users strokeWidth={1.5} className="w-4 h-4 text-brand-gold-dark" />
                        <span>
                          {job.experience}
                        </span>
                      </div>

                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedJob(job);
                      setShowModal(true);
                    }}
                    className="flex-shrink-0 px-7 py-3.5 bg-brand-navy text-white rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-brand-gold hover:text-brand-navy transition-colors cursor-pointer"
                  >
                    Apply Now
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-heading"
          className="fixed inset-0 z-[100] bg-brand-navy-deep/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={closeModal}
          onKeyDown={(e) => {
            if (e.key === "Escape") closeModal();
          }}
        >

          <div
            className="relative bg-white rounded-sm w-full max-w-2xl p-6 md:p-10 max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />

            <button
              onClick={closeModal}
              aria-label="Close"
              className="absolute right-4 top-5 w-10 h-10 flex items-center justify-center rounded-full text-slate-500 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors cursor-pointer"
            >
              <X strokeWidth={1.5} className="w-5 h-5" />
            </button>

            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-dark mb-2">
              Apply for Position
            </p>

            <h2 id="apply-heading" className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy mb-7 pr-10`}>
              {selectedJob?.position}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label htmlFor="apply-name" className={labelClass}>Full Name *</label>
                <input
                  id="apply-name"
                  type="text"
                  autoFocus
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) =>
                    setFullName(
                      e.target.value
                    )
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="apply-email" className={labelClass}>Email *</label>
                <input
                  id="apply-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(
                      e.target.value
                    )
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="apply-phone" className={labelClass}>Phone Number *</label>
                <input
                  id="apply-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) =>
                    setPhone(
                      e.target.value
                    )
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="apply-resume" className={labelClass}>
                  Resume *
                </label>

                <input
                  id="apply-resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) =>
                    setResume(
                      e.target
                        .files?.[0] || null
                    )
                  }
                  className={fileClass}
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="apply-documents" className={labelClass}>
                  Additional Documents
                </label>

                <input
                  id="apply-documents"
                  type="file"
                  multiple
                  onChange={(e) =>
                    setDocuments(
                      e.target.files
                    )
                  }
                  className={fileClass}
                />
              </div>

            </div>

            <p className="mt-6 text-sm leading-relaxed text-slate-600">
              We use your details and documents only to assess your application for this job.
              See our <Link to="/privacy" className="font-semibold text-brand-navy underline underline-offset-2">Privacy Policy</Link> for how we handle personal data.
            </p>

            <button
              onClick={handleApply}
              className="mt-4 w-full bg-brand-navy text-white py-4 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-brand-gold hover:text-brand-navy transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-center gap-2.5">
                <Upload size={16} />
                Submit Application
              </div>
            </button>

          </div>
        </div>
      )}
    </div>
  );
}
