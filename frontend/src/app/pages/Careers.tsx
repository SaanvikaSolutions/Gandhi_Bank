import { motion } from "framer-motion";
import {
  Briefcase,
  MapPin,
  Users,
  X,
  Upload,
} from "lucide-react";
import { useEffect, useState } from "react";
import API from "./services/api";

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
      const res = await API.get("/careers");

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

      await API.post(
        "/applications",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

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

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[250px] flex items-center justify-center bg-gradient-to-r from-[#003366] to-[#0066cc]">
        <div className="relative z-10 text-center text-white px-4">
          <Briefcase className="w-16 h-16 mx-auto mb-6" />

          <motion.h1
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="text-5xl font-bold mb-4"
          >
            Careers
          </motion.h1>

          <motion.p
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.2,
            }}
            className="text-xl"
          >
            Join our team and grow with us
          </motion.p>
        </div>
      </section>

      {/* Jobs */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">

          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            Current Openings
          </h2>

          {loading ? (
            <div className="text-center py-10">
              Loading Careers...
            </div>
          ) : openings.length === 0 ? (
            <div className="text-center py-10">
              No Open Positions Available
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                  className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    {job.position}
                  </h3>

                  <div className="space-y-3 text-gray-600">

                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#0066cc]" />
                      <span>
                        {job.location}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#0066cc]" />
                      <span>
                        {job.experience}
                      </span>
                    </div>

                  </div>

                  <button
                    onClick={() => {
                      setSelectedJob(job);
                      setShowModal(true);
                    }}
                    className="mt-6 w-full px-6 py-3 bg-[#0066cc] text-white rounded-lg font-semibold hover:bg-[#003366]"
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
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">

            <button
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
              className="absolute right-4 top-4"
            >
              <X />
            </button>

            <h2 className="text-2xl font-bold mb-1">
              Apply for Position
            </h2>

            <p className="text-[#0066cc] font-semibold mb-6">
              {selectedJob?.position}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <input
                type="text"
                placeholder="Full Name *"
                value={fullName}
                onChange={(e) =>
                  setFullName(
                    e.target.value
                  )
                }
                className="border rounded-lg p-3"
              />

              <input
                type="email"
                placeholder="Email *"
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
                className="border rounded-lg p-3"
              />

              <input
                type="text"
                placeholder="Phone Number *"
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value
                  )
                }
                className="border rounded-lg p-3"
              />

              <div>
                <label className="block text-sm mb-2">
                  Resume *
                </label>

                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) =>
                    setResume(
                      e.target
                        .files?.[0] || null
                    )
                  }
                  className="border rounded-lg p-3 w-full"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm mb-2">
                  Additional Documents
                </label>

                <input
                  type="file"
                  multiple
                  onChange={(e) =>
                    setDocuments(
                      e.target.files
                    )
                  }
                  className="border rounded-lg p-3 w-full"
                />
              </div>

            </div>

            <button
              onClick={handleApply}
              className="mt-6 w-full bg-[#0066cc] text-white py-3 rounded-lg font-semibold hover:bg-[#003366]"
            >
              <div className="flex items-center justify-center gap-2">
                <Upload size={18} />
                Submit Application
              </div>
            </button>

          </div>
        </div>
      )}
    </div>
  );
}