import { useEffect, useState } from "react";
import {
    MapPin,
    Phone,
    Mail,
    Clock,
    Map,
    Save,
    Facebook,
    Instagram,
    Twitter,
    Linkedin,
    Youtube,
} from "lucide-react";
import {
    getContactSettings,
    updateContactSettings,
} from "../../../services/contactSettingsService";

export function ContactSettings() {
    const [loading, setLoading] = useState(false);
    const [settingsId, setSettingsId] = useState("");

    const [formData, setFormData] = useState({
        officeAddress: "",
        phone1: "",
        phone2: "",
        email: "",
        workingHours: "",
        googleMapEmbed: "",
        facebookLink: "",
        facebookEnabled: true,
        instagramLink: "",
        instagramEnabled: true,
        twitterLink: "",
        twitterEnabled: true,
        linkedinLink: "",
        linkedinEnabled: true,
        youtubeLink: "",
        youtubeEnabled: true,
    });

    const fetchContactSettings = async () => {
        try {
            const res = await getContactSettings();

            if (res.data.success) {
                const data = res.data.data;

                setSettingsId(data._id);

                setFormData({
                    officeAddress: data.officeAddress || "",
                    phone1: data.phone1 || "",
                    phone2: data.phone2 || "",
                    email: data.email || "",
                    workingHours: data.workingHours || "",
                    googleMapEmbed: data.googleMapEmbed || "",
                    facebookLink: data.facebookLink || "",
                    facebookEnabled: data.facebookEnabled !== undefined ? data.facebookEnabled : true,
                    instagramLink: data.instagramLink || "",
                    instagramEnabled: data.instagramEnabled !== undefined ? data.instagramEnabled : true,
                    twitterLink: data.twitterLink || "",
                    twitterEnabled: data.twitterEnabled !== undefined ? data.twitterEnabled : true,
                    linkedinLink: data.linkedinLink || "",
                    linkedinEnabled: data.linkedinEnabled !== undefined ? data.linkedinEnabled : true,
                    youtubeLink: data.youtubeLink || "",
                    youtubeEnabled: data.youtubeEnabled !== undefined ? data.youtubeEnabled : true,
                });
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchContactSettings();
    }, []);

    const handleSave = async () => {
  try {
    setLoading(true);

    await updateContactSettings(formData);

    alert("Contact settings updated successfully.");

    fetchContactSettings();
  } catch (err) {
    console.error(err);
    alert("Failed to update contact settings.");
  } finally {
    setLoading(false);
  }
};

    return (
        <div className="p-6">

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">
                    Contact Settings
                </h1>

                <p className="text-slate-500 mt-1">
                    Manage contact information displayed on the website.
                </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">

                {/* Left Column Stack */}
                <div className="space-y-8">

                    {/* Contact Information Card */}
                    <div className="bg-white rounded-2xl shadow-sm border">

                        <div className="border-b p-5">
                            <h2 className="text-xl font-semibold">
                                Contact Information
                            </h2>
                        </div>

                        <div className="p-6 space-y-5">

                            {/* Address */}
                            <div>
                                <label className="flex items-center gap-2 mb-2 text-sm font-semibold">
                                    <MapPin size={16} />
                                    Office Address
                                </label>

                                <textarea
                                    rows={3}
                                    value={formData.officeAddress}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            officeAddress: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Phone1 */}
                            <div>
                                <label className="flex items-center gap-2 mb-2 text-sm font-semibold">
                                    <Phone size={16} />
                                    Phone Number 1
                                </label>

                                <input
                                    type="text"
                                    value={formData.phone1}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            phone1: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Phone2 */}
                            <div>
                                <label className="flex items-center gap-2 mb-2 text-sm font-semibold">
                                    <Phone size={16} />
                                    Phone Number 2
                                </label>

                                <input
                                    type="text"
                                    value={formData.phone2}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            phone2: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="flex items-center gap-2 mb-2 text-sm font-semibold">
                                    <Mail size={16} />
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            email: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Working Hours */}
                            <div>
                                <label className="flex items-center gap-2 mb-2 text-sm font-semibold">
                                    <Clock size={16} />
                                    Working Hours
                                </label>

                                <input
                                    type="text"
                                    value={formData.workingHours}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            workingHours: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Map */}
                            <div>
                                <label className="flex items-center gap-2 mb-2 text-sm font-semibold">
                                    <Map size={16} />
                                    Google Map Embed URL
                                </label>

                                <textarea
                                    rows={4}
                                    value={formData.googleMapEmbed}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            googleMapEmbed: e.target.value,
                                        })
                                    }
                                    placeholder="Paste Google Maps Embed URL"
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 transition"
                            >
                                <Save size={18} />
                                {loading ? "Saving..." : "Save Changes"}
                            </button>

                        </div>

                    </div>

                    {/* Social Media Links Card */}
                    <div className="bg-white rounded-2xl shadow-sm border">
                        
                        <div className="border-b p-5">
                            <h2 className="text-xl font-semibold">
                                Social Media Links
                            </h2>
                        </div>

                        <div className="p-6 space-y-5">
                            
                            {/* Facebook */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <Facebook size={16} className="text-blue-600" />
                                        Facebook Link
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, facebookEnabled: !formData.facebookEnabled })}
                                        className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                            formData.facebookEnabled ? 'bg-blue-600' : 'bg-slate-200'
                                        }`}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                formData.facebookEnabled ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    placeholder="https://facebook.com/..."
                                    value={formData.facebookLink}
                                    onChange={(e) => setFormData({ ...formData, facebookLink: e.target.value })}
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
                                    disabled={!formData.facebookEnabled}
                                />
                            </div>

                            {/* Instagram */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <Instagram size={16} className="text-pink-600" />
                                        Instagram Link
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, instagramEnabled: !formData.instagramEnabled })}
                                        className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                            formData.instagramEnabled ? 'bg-blue-600' : 'bg-slate-200'
                                        }`}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                formData.instagramEnabled ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    placeholder="https://instagram.com/..."
                                    value={formData.instagramLink}
                                    onChange={(e) => setFormData({ ...formData, instagramLink: e.target.value })}
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
                                    disabled={!formData.instagramEnabled}
                                />
                            </div>

                            {/* Twitter */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <Twitter size={16} className="text-slate-800" />
                                        Twitter Link
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, twitterEnabled: !formData.twitterEnabled })}
                                        className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                            formData.twitterEnabled ? 'bg-blue-600' : 'bg-slate-200'
                                        }`}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                formData.twitterEnabled ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    placeholder="https://twitter.com/..."
                                    value={formData.twitterLink}
                                    onChange={(e) => setFormData({ ...formData, twitterLink: e.target.value })}
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
                                    disabled={!formData.twitterEnabled}
                                />
                            </div>

                            {/* LinkedIn */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <Linkedin size={16} className="text-blue-700" />
                                        LinkedIn Link
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, linkedinEnabled: !formData.linkedinEnabled })}
                                        className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                            formData.linkedinEnabled ? 'bg-blue-600' : 'bg-slate-200'
                                        }`}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                formData.linkedinEnabled ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    placeholder="https://linkedin.com/in/..."
                                    value={formData.linkedinLink}
                                    onChange={(e) => setFormData({ ...formData, linkedinLink: e.target.value })}
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
                                    disabled={!formData.linkedinEnabled}
                                />
                            </div>

                            {/* YouTube */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <Youtube size={16} className="text-red-600" />
                                        YouTube Link
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, youtubeEnabled: !formData.youtubeEnabled })}
                                        className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                            formData.youtubeEnabled ? 'bg-blue-600' : 'bg-slate-200'
                                        }`}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                formData.youtubeEnabled ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    placeholder="https://youtube.com/..."
                                    value={formData.youtubeLink}
                                    onChange={(e) => setFormData({ ...formData, youtubeLink: e.target.value })}
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
                                    disabled={!formData.youtubeEnabled}
                                />
                            </div>

                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 transition mt-4"
                            >
                                <Save size={18} />
                                {loading ? "Saving..." : "Save Social Links"}
                            </button>

                        </div>

                    </div>

                </div>

                {/* Right Card */}

                <div className="bg-white rounded-2xl shadow-sm border">

                    <div className="border-b p-5">
                        <h2 className="text-xl font-semibold">
                            Live Preview
                        </h2>
                    </div>

                    <div className="p-6">

                        <div className="space-y-6 mb-8">

                            <div className="flex gap-3">
                                <MapPin className="text-blue-600 mt-1" />
                                <div>
                                    <h4 className="font-semibold">
                                        Head Office
                                    </h4>

                                    <p className="text-slate-600 whitespace-pre-line">
                                        {formData.officeAddress || "No Address"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Phone className="text-blue-600 mt-1" />
                                <div>
                                    <h4 className="font-semibold">
                                        Phone
                                    </h4>

                                    <p className="text-slate-600">
                                        {formData.phone1}

                                        {formData.phone2 &&
                                            ` / ${formData.phone2}`}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Mail className="text-blue-600 mt-1" />
                                <div>
                                    <h4 className="font-semibold">
                                        Email
                                    </h4>

                                    <p className="text-slate-600">
                                        {formData.email}
                                    </p>
                                </div>
                            </div>

                            {/* Social Media Links Preview */}
                            <div className="flex gap-4 border-t pt-6">
                                {formData.facebookEnabled && formData.facebookLink && (
                                    <a href={formData.facebookLink} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 hover:bg-blue-100 hover:text-blue-600 rounded-full transition" title="Facebook">
                                        <Facebook size={18} />
                                    </a>
                                )}
                                {formData.instagramEnabled && formData.instagramLink && (
                                    <a href={formData.instagramLink} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 hover:bg-pink-100 hover:text-pink-600 rounded-full transition" title="Instagram">
                                        <Instagram size={18} />
                                    </a>
                                )}
                                {formData.twitterEnabled && formData.twitterLink && (
                                    <a href={formData.twitterLink} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 hover:bg-slate-200 hover:text-black rounded-full transition" title="Twitter/X">
                                        <Twitter size={18} />
                                    </a>
                                )}
                                {formData.linkedinEnabled && formData.linkedinLink && (
                                    <a href={formData.linkedinLink} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 hover:bg-blue-100 hover:text-blue-700 rounded-full transition" title="LinkedIn">
                                        <Linkedin size={18} />
                                    </a>
                                )}
                                {formData.youtubeEnabled && formData.youtubeLink && (
                                    <a href={formData.youtubeLink} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 hover:bg-red-100 hover:text-red-600 rounded-full transition" title="YouTube">
                                        <Youtube size={18} />
                                    </a>
                                )}
                            </div>

                        </div>

                        {formData.googleMapEmbed ? (
                            <iframe
                                src={formData.googleMapEmbed}
                                width="100%"
                                height="350"
                                style={{ border: 0 }}
                                loading="lazy"
                                allowFullScreen
                                className="rounded-xl border"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        ) : (
                            <div className="h-[350px] border rounded-xl flex items-center justify-center text-slate-400">
                                Google Map Preview
                            </div>
                        )}

                    </div>

                </div>

            </div>
        </div>
    );
}