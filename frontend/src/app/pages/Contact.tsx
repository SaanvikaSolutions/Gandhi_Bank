import { motion, useScroll, useTransform } from 'framer-motion'; // Use framer-motion for consistency
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { useState } from 'react';
import axios from 'axios';
import { NavLink } from "react-router-dom";
import bannerbg from "../../assets/hero-banner-bg.jpg";
import { Home, ChevronRight } from 'lucide-react'; // Icons for the breadcrumb

export function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  // 1. IMPROVED PARALLAX LOGIC
  // This tracks the scroll of the page. 
  // As you scroll from 0 to 800px, the image will move 150px downward.
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (value) => value * 0.9);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/contact", formData);
      if (response.data.success) {
        alert("Message sent successfully!");
        setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
      }
    } catch (error: any) {
      alert(error?.response?.data?.message || "Failed to send message.");
    }
  };

  return (
    <div className="min-h-screen  bg-white">
      {/* BANNER SECTION */}
      <section className="relative h-[400px] overflow-hidden">
        {/* Image Layer */}
        <motion.img
          src={bannerbg}
          alt="Contact Banner"
          style={{
            y,
            top: "-50%",
          }}
          className="absolute inset-0 w-full h-[200%] object-cover"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-[#002e5b]/10" />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-white">
          <h1 className="text-5xl font-bold mb-4">
            Contact Us
          </h1>

          <div className="flex items-center gap-2">
            <NavLink
              to="/"
              className="hover:text-yellow-400 transition"
            >
              Home
            </NavLink>

            <ChevronRight size={18} />

            <span className="text-yellow-400">
              Contact Us
            </span>
          </div>
        </div>
      </section>

      {/* REST OF THE CONTENT */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Get in Touch</h2>
              {/* Info Cards */}
              {[
                { icon: MapPin, title: "Head Office", text: "Museum Road, Governorpet, Vijayawada-520002" },
                { icon: Phone, title: "Phone", text: "0866-2433379 / 0866-2436365" },
                { icon: Mail, title: "Email", text: "info@gandhibank.com" },
                { icon: Clock, title: "Working Hours", text: "Mon-Fri: 10AM-4PM, Sat: 10AM-1PM" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <item.icon className="w-6 h-6 text-[#0066cc] flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                    <p className="text-gray-600 whitespace-pre-line">{item.text}</p>
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white p-8 rounded-xl shadow-xl border border-gray-100"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Send us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Name" type="text" value={formData.name} onChange={(v) => setFormData({ ...formData, name: v })} />
                  <Input label="Email" type="email" value={formData.email} onChange={(v) => setFormData({ ...formData, email: v })} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Phone" type="tel" value={formData.phone} onChange={(v) => setFormData({ ...formData, phone: v })} />
                  <Input label="Subject" type="text" value={formData.subject} onChange={(v) => setFormData({ ...formData, subject: v })} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0066cc] outline-none transition-all"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full px-8 py-4 bg-[#0066cc] text-white rounded-lg font-semibold hover:bg-[#004d99] transform active:scale-[0.98] transition-all shadow-lg"
                >
                  Send Message
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Helper component for cleaner code
function Input({ label, type, value, onChange }: { label: string, type: string, value: string, onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0066cc] outline-none transition-all"
        required
      />
    </div>
  );
}