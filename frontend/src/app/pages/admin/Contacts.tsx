import { useEffect, useState } from "react";
import {
  getContacts,
  updateContactStatus,
} from "../../../services/contactService";

interface Contact {
  _id: string;
  name: string;
  email: string;
  phone: string;
  requestType?: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedDate, setSelectedDate] = useState("");

  const fetchContacts = async () => {
    try {
      const res = await getContacts();
      setContacts(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const updateStatus = async (
    id: string,
    status: string
  ) => {
    try {
      await updateContactStatus(id, status);
      fetchContacts();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredContacts = selectedDate
    ? contacts.filter(
      (contact) =>
        new Date(contact.createdAt).toISOString().split("T")[0] === selectedDate
    )
    : contacts;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Contact Enquiries</h2>
          <p className="text-gray-500 text-sm">Manage and respond to customer messages</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <label className="text-sm font-semibold text-gray-600 whitespace-nowrap">Filter by Date:</label>
          <input
            type="date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all text-sm"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          {selectedDate && (
            <button
              onClick={() => setSelectedDate("")}
              className="text-sm text-blue-600 hover:underline font-medium"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Sender</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Contact Info</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Subject & Message</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredContacts.length > 0 ? (
                filteredContacts.map((contact) => (
                  <tr key={contact._id} className="hover:bg-blue-50/20 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">
                      {new Date(contact.createdAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{contact.name}</div>
                    </td>

                    <td className="px-6 py-4 text-sm">
                      <div className="text-gray-800">{contact.email}</div>
                      <div className="text-gray-500 font-mono text-xs">{contact.phone}</div>
                    </td>

                    <td className="px-6 py-4">
                      {contact.requestType && (
                        <div className="text-[10px] font-bold uppercase tracking-wider text-brand-gold-dark mb-1">{contact.requestType}</div>
                      )}
                      <div className="text-sm font-bold text-gray-800 mb-1">{contact.subject}</div>
                      <p className="text-sm text-gray-600 max-w-xs line-clamp-2 leading-relaxed">
                        {contact.message}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {/* Completed Button (Tick) */}
                        <button
                          onClick={() => updateStatus(contact._id, "Completed")}
                          title="Mark as Completed"
                          className={`p-2 rounded-full border transition-all ${contact.status === "Completed"
                            ? "bg-green-500 border-green-500 text-white shadow-lg shadow-green-100"
                            : "bg-white border-gray-200 text-gray-400 hover:border-green-500 hover:text-green-500"
                            }`}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                          </svg>
                        </button>

                        {/* Pending Button (X) */}
                        <button
                          onClick={() => updateStatus(contact._id, "Pending")}
                          title="Mark as Pending"
                          className={`p-2 rounded-full border transition-all ${contact.status === "Pending"
                            ? "bg-red-500 border-red-500 text-white shadow-lg shadow-red-100"
                            : "bg-white border-gray-200 text-gray-400 hover:border-red-500 hover:text-red-500"
                            }`}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>

                        <span className={`text-[10px] font-bold uppercase ml-1 tracking-wider ${contact.status === 'Completed' ? 'text-green-600' : 'text-red-600'
                          }`}>
                          {contact.status}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 md:py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <svg className="w-12 h-12 mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                      <p className="text-lg font-medium">No enquiries found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}