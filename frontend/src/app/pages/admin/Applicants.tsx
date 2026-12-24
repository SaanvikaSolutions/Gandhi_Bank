import { useEffect, useState } from "react";
import {
  getApplications,
  updateApplicationStatus,
  deleteApplication,
} from "../../../services/applicationService";
import {
  Search,
  Eye,
  Trash2,
  Download,
} from "lucide-react";

export function Applicants() {
  const [applicants, setApplicants] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const [selectedApplicant, setSelectedApplicant] =
    useState<any>(null);

  const fetchApplicants = async () => {
    try {
      const res = await getApplications();

      setApplicants(
        res.data.data || []
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, []);

  const updateStatus = async (
    id: string,
    status: string
  ) => {
    try {
      await updateApplicationStatus(id, status);

      fetchApplicants();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteApplicant = async (
    id: string
  ) => {
    if (
      !window.confirm(
        "Delete this applicant?"
      )
    )
      return;

    try {
     await deleteApplication(id);

      fetchApplicants();
    } catch (error) {
      console.error(error);
    }
  };

  const filteredApplicants =
    applicants.filter(
      (item) =>
        item.fullName
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          ) ||
        item.email
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          )
    );

  return (
    <div className="p-6">

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">
          Applicants Management
        </h2>

        <div className="relative">
          <Search
            className="absolute left-3 top-3 text-gray-400"
            size={18}
          />

          <input
            type="text"
            placeholder="Search applicant..."
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            className="pl-10 pr-4 py-2 border rounded-lg"
          />
        </div>
      </div>

      {loading ? (
        <p>Loading applicants...</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow">

          <table className="w-full">

            <thead className="bg-slate-100">
              <tr>
                <th className="p-3 text-left">
                  Name
                </th>

                <th className="p-3 text-left">
                  Email
                </th>

                <th className="p-3 text-left">
                  Phone
                </th>

                <th className="p-3 text-left">
                  Position
                </th>

                <th className="p-3 text-left">
                  Status
                </th>
                <th className="p-3 text-left">
                  Documents
                </th>

                <th className="p-3 text-left">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredApplicants.map(
                (applicant) => (
                  <tr
                    key={
                      applicant._id
                    }
                    className="border-b"
                  >
                    <td className="p-3">
                      {
                        applicant.fullName
                      }
                    </td>

                    <td className="p-3">
                      {
                        applicant.email
                      }
                    </td>

                    <td className="p-3">
                      {
                        applicant.phone
                      }
                    </td>

                    <td className="p-3">
                      {
                        applicant
                          .careerId
                          ?.position
                      }
                    </td>

                    <td className="p-3">

                      <select
                        value={
                          applicant.status
                        }
                        onChange={(e) =>
                          updateStatus(
                            applicant._id,
                            e.target.value
                          )
                        }
                        className="border rounded px-2 py-1"
                      >
                        <option>
                          Applied
                        </option>

                        <option>
                          Shortlisted
                        </option>

                        <option>
                          Interview
                        </option>

                        <option>
                          Selected
                        </option>

                        <option>
                          Rejected
                        </option>
                      </select>

                    </td>

                    <td className="p-3">

                      <div className="flex gap-2">

                        <button
                          onClick={() =>
                            setSelectedApplicant(
                              applicant
                            )
                          }
                          className="p-2 bg-blue-100 rounded"
                        >
                          <Eye
                            size={18}
                          />
                        </button>

                        {applicant.resume && (
                          <a
                            href={`/uploads/applications/${applicant.resume}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 bg-green-100 rounded"
                          >
                            <Download
                              size={18}
                            />
                          </a>
                        )}



                      </div>

                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            deleteApplicant(
                              applicant._id
                            )
                          }
                          className="p-2 bg-red-100 rounded"
                        >
                          <Trash2
                            size={18}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>

          </table>
        </div>
      )}

      {/* View Modal */}
      {selectedApplicant && (
        <div className="fixed inset-0 bg-brand-navy/50 flex items-center justify-center z-50">

          <div className="bg-white p-6 rounded-xl w-full max-w-lg">

            <h3 className="text-xl font-bold mb-4">
              Applicant Details
            </h3>

            <div className="space-y-3">

              <p>
                <strong>Name:</strong>{" "}
                {
                  selectedApplicant.fullName
                }
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {
                  selectedApplicant.email
                }
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {
                  selectedApplicant.phone
                }
              </p>

              <p>
                <strong>Position:</strong>{" "}
                {
                  selectedApplicant
                    .careerId
                    ?.position
                }
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {
                  selectedApplicant.status
                }
              </p>
              <p>
                <strong>Applied On:</strong>{" "}
                {new Date(
                  selectedApplicant.createdAt
                ).toLocaleDateString("en-IN")}
              </p>

              <div>
                <strong>Resume:</strong>

                <div className="mt-2">
                  <a
                    href={`/uploads/applications/${selectedApplicant.resume}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block px-3 py-2 bg-green-100 text-green-700 rounded-lg"
                  >
                    Download Resume
                  </a>
                </div>
              </div>

              <div>
                <strong>Additional Documents:</strong>

                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedApplicant.documents?.length > 0 ? (
                    selectedApplicant.documents.map(
                      (
                        doc: string,
                        index: number
                      ) => (
                        <a
                          key={index}
                          href={`/uploads/applications/${doc}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm"
                        >
                          Document {index + 1}
                        </a>
                      )
                    )
                  ) : (
                    <span className="text-gray-500">
                      No Documents
                    </span>
                  )}
                </div>
              </div>

            </div>

            <button
              onClick={() =>
                setSelectedApplicant(
                  null
                )
              }
              className="mt-6 w-full bg-brand-navy text-white py-2 rounded-lg"
            >
              Close
            </button>

          </div>
        </div>
      )}
    </div>
  );
}