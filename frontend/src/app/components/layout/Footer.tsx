import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Facebook, Twitter, Linkedin, Youtube } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#003366] text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-xl font-bold mb-4">About Us</h3>
            <p className="text-gray-300 text-sm mb-4">
              The Gandhi Co-operative Urban Bank Ltd. has been serving the community since 1928 with commitment to excellence and customer satisfaction.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/about" className="text-gray-300 hover:text-white transition-colors text-sm">About Us</Link></li>
              <li><Link to="/branches" className="text-gray-300 hover:text-white transition-colors text-sm">Branches</Link></li>
              <li><Link to="/careers" className="text-gray-300 hover:text-white transition-colors text-sm">Careers</Link></li>
              <li><Link to="/downloads" className="text-gray-300 hover:text-white transition-colors text-sm">Downloads</Link></li>
              <li><Link to="/contact" className="text-gray-300 hover:text-white transition-colors text-sm">Contact Us</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-xl font-bold mb-4">Services</h3>
            <ul className="space-y-2">
              <li><Link to="/deposits/savings-account" className="text-gray-300 hover:text-white transition-colors text-sm">Savings Account</Link></li>
              <li><Link to="/deposits/fixed-deposit" className="text-gray-300 hover:text-white transition-colors text-sm">Fixed Deposit</Link></li>
              <li><Link to="/loans/personal-loan" className="text-gray-300 hover:text-white transition-colors text-sm">Personal Loan</Link></li>
              <li><Link to="/loans/home-loan" className="text-gray-300 hover:text-white transition-colors text-sm">Home Loan</Link></li>
              <li><Link to="/services/internet-banking" className="text-gray-300 hover:text-white transition-colors text-sm">Internet Banking</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xl font-bold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-1" />
                <span className="text-gray-300 text-sm">Museum Road, Governorpet, Vijayawada-520002</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-5 h-5 flex-shrink-0" />
                <span className="text-gray-300 text-sm">0866-2433379 / 0866-2436365</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-5 h-5 flex-shrink-0" />
                <span className="text-gray-300 text-sm">info@gandhibank.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-8 pt-8 text-center">
          <p className="text-gray-300 text-sm">
            © {new Date().getFullYear()} The Gandhi Co-operative Urban Bank Ltd. All rights reserved.
          </p>
          <div className="flex justify-center gap-4 mt-2">
            <Link to="/terms" className="text-gray-400 hover:text-white text-xs">Terms & Conditions</Link>
            <span className="text-gray-600">|</span>
            <Link to="/privacy" className="text-gray-400 hover:text-white text-xs">Privacy Policy</Link>
            <span className="text-gray-600">|</span>
            <Link to="/disclaimer" className="text-gray-400 hover:text-white text-xs">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
