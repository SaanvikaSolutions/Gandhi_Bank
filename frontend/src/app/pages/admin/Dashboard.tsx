import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Users,
  AlertCircle,
  Download,
  Plus,
  ArrowRight,
  UserCheck,
  Settings as SettingsIcon,
} from "lucide-react";

// Importing your services
import { getAuctions } from "../../../services/auctionService";
import { getContacts } from "../../../services/contactService";
import { getDownloads } from "../../../services/downloadService";

export function Dashboard() {
  const [counts, setCounts] = useState({
    auctions: 0,
    contacts: 0,
    applicants: 0,
    downloads: 0,
  });
  const [recentContacts, setRecentContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // We use .catch on individual calls so if one fails, the others still load
        const [auctionRes, contactRes, downloadRes] = await Promise.all([
          getAuctions().catch(() => ({ data: { data: [] } })),
          getContacts().catch(() => ({ data: { data: [] } })),
          getDownloads().catch(() => ({ data: { data: [] } })),
        ]);

        // Standardizing data access (handling both res.data.data and res.data)
        const auctionList = auctionRes.data.data || auctionRes.data || [];
        const contactList = contactRes.data.data || contactRes.data || [];
        const downloadList = downloadRes.data.data || downloadRes.data || [];

        setCounts({
          auctions: Array.isArray(auctionList) ? auctionList.length : 0,
          contacts: Array.isArray(contactList) ? contactList.length : 0,
          downloads: Array.isArray(downloadList) ? downloadList.length : 0,
          applicants: 0, // Set to 0 since service doesn't exist yet
        });

        if (Array.isArray(contactList)) {
          setRecentContacts(contactList.slice(0, 5));
        }

      } catch (err) {
        console.error("Dashboard Load Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    { title: "Total Auctions", value: counts.auctions, icon: FileText, bg: "bg-blue-50 text-blue-600" },
    { title: "Contact Enquiries", value: counts.contacts, icon: Users, bg: "bg-emerald-50 text-emerald-600" },
    { title: "Applicants", value: counts.applicants, icon: UserCheck, bg: "bg-rose-50 text-rose-600" },
    { title: "Public Downloads", value: counts.downloads, icon: Download, bg: "bg-amber-50 text-amber-600" },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 space-y-8 p-6 lg:p-10">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-navy tracking-tight">Dashboard</h1>
          <p className="text-slate-500 font-medium mt-1">Welcome back to Gandhi Bank Admin Panel</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 transition-all hover:shadow-md group">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 font-bold text-xs uppercase tracking-wider">{item.title}</p>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-800 mt-2">{loading ? "..." : item.value}</h2>
                </div>
                <div className={`${item.bg} p-4 rounded-2xl`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Contacts */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-blue-500" /> Recent Applicants
            </h3>
            <Link to="/admin/applicants " className="text-blue-600 text-sm font-bold hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-50">
            {recentContacts.length > 0 ? (
              recentContacts.map((contact) => (
                <div key={contact._id} className="p-5 flex justify-between items-center hover:bg-slate-50 transition-colors">
                  <div>
                    <p className="font-bold text-brand-navy">{contact.name}</p>
                    <p className="text-xs text-slate-400 font-medium">{contact.subject}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-500">{new Date(contact.createdAt).toLocaleDateString()}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      contact.status === 'Completed' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'
                    }`}>
                      {contact.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-10 text-center text-slate-400">No recent messages</div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-500" /> Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <Link to="/auctions" className="group flex items-center justify-between bg-blue-600 hover:bg-blue-700 text-white rounded-2xl p-4 transition-all shadow-lg active:scale-95">
              <span className="font-bold">Add New Auction</span>
              <FileText className="w-5 h-5 opacity-50" />
            </Link>
            <Link to="/contacts" className="group flex items-center justify-between bg-white border-2 border-slate-100 hover:border-emerald-200 hover:bg-emerald-50 text-slate-700 rounded-2xl p-4 transition-all active:scale-95">
              <span className="font-bold">Check Enquiries</span>
              <Users className="w-5 h-5 text-emerald-500" />
            </Link>
            <Link to="/downloads" className="group flex items-center justify-between bg-white border-2 border-slate-100 hover:border-amber-200 hover:bg-amber-50 text-slate-700 rounded-2xl p-4 transition-all active:scale-95">
              <span className="font-bold">Upload Forms</span>
              <Download className="w-5 h-5 text-amber-500" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}