import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Phone } from 'lucide-react';
import logo from "../../../assets/banklogo.jpeg";
import gandhi from "../../../assets/gandhilogo.png"
export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setActiveDropdown(null);
  }, [location]);

  const menuItems = [
    { title: 'HOME', path: '/' },
    {
      title: 'ABOUT US',
      submenu: [
        { title: 'About Bank', path: '/about' },
        { title: 'History', path: '/history' },
        { title: 'Vision & Mission', path: '/vision-mission' },
        { title: 'Management', path: '/management' },
        { title: 'Branches', path: '/branches' },
      ]
    },
    {
      title: 'DEPOSITS',
      submenu: [
        { title: 'Savings Account', path: '/deposits/savings-account' },
        { title: 'Current Account', path: '/deposits/current-account' },
        { title: 'Fixed Deposit', path: '/deposits/fixed-deposit' },
        { title: 'Recurring Deposit', path: '/deposits/recurring-deposit' },
        { title: 'Interest Rates', path: '/deposits/interest-rates' },
      ]
    },
    {
      title: 'LOANS',
      submenu: [
        { title: 'Personal Loan', path: '/loans/personal-loan' },
        { title: 'Home Loan', path: '/loans/home-loan' },
        { title: 'Gold Loan', path: '/loans/gold-loan' },
        { title: 'Education Loan', path: '/loans/education-loan' },
        { title: 'Vehicle Loan', path: '/loans/vehicle-loan' },
        { title: 'Loan Calculator', path: '/loans/loan-calculator' },
      ]
    },
    {
      title: 'SERVICES',
      submenu: [
        { title: 'Internet Banking', path: '/services/internet-banking' },
        { title: 'Mobile Banking', path: '/services/mobile-banking' },
        { title: 'Debit Cards', path: '/services/debit-cards' },
      ]
    },
    { title: 'DOWNLOADS', path: '/downloads' },
    { title: 'CAREERS', path: '/careers' },
    { title: 'AUCTIONS', path: '/auctions' },
    { title: 'CONTACT', path: '/contact' },
  ];

  return (
    <>
      {/* Top Bar */}
      <div className="bg-[#003366] text-white py-2 px-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-sm">
          <div className="flex gap-4">
            <span>Savings | Possessions List | DEA Fund</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4" />
            <span>Call us now: 0866-2433379 / 0866-2436365</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-lg' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-2 lg:px-3">
          <div className="flex justify-between items-center h-20 lg:h-24">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 flex-shrink-0">
              <img
                src={logo}
                alt="Bank Logo"
                className="w-14 h-14 md:w-16 md:h-16 object-contain flex-shrink-0"
              />

              <div className="flex flex-col leading-tight max-w-[260px]">
                <span className="text-sm md:text-base font-bold text-[#003366]">
                  THE GANDHI CO-OPERATIVE
                </span>
                <span className="text-sm md:text-lg font-bold text-[#0066cc]">
                  URBAN BANK LTD.
                </span>
                <span className="text-xs text-gray-600">
                  Since 1928
                </span>
              </div>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-1">
              {menuItems.map((item, index) => (
                <div
                  key={index}
                  className="relative"
                  onMouseEnter={() => item.submenu && setActiveDropdown(item.title)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  {item.submenu ? (
                    <>
                      <button className="px-3 py-2 text-sm font-semibold text-gray-700 hover:text-[#0066cc] transition-colors flex items-center gap-1">
                        {item.title}
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      {activeDropdown === item.title && (
                        <div className="absolute top-full left-0 w-56 bg-white shadow-xl border border-gray-100 rounded-lg overflow-hidden">
                          {item.submenu.map((subItem, subIndex) => (
                            <Link
                              key={subIndex}
                              to={subItem.path}
                              className="block px-4 py-3 text-sm text-gray-700 hover:bg-[#0066cc] hover:text-white transition-colors"
                            >
                              {subItem.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      to={item.path!}
                      className="px-3 py-2 text-sm font-semibold text-gray-700 hover:text-[#0066cc] transition-colors"
                    >
                      {item.title}
                    </Link>
                  )}
                </div>
              ))}
            </div>
            {/* Gandhi Image - Desktop Only */}
            {/* Gandhi Image */}
            <div className="flex-shrink-0 mr-2">
              <img
                src={gandhi}
                alt="Mahatma Gandhi"
                className="w-14 h-14 xl:w-18 xl:h-18 object-contain"
              />
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 ml-auto text-gray-700"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden bg-white border-t">
            <div className="max-w-7xl mx-auto px-4 py-4">
              {menuItems.map((item, index) => (
                <div key={index} className="border-b border-gray-200 last:border-0">
                  {item.submenu ? (
                    <div>
                      <button
                        className="w-full text-left py-3 text-sm font-semibold text-gray-700 flex items-center justify-between"
                        onClick={() => setActiveDropdown(activeDropdown === item.title ? null : item.title)}
                      >
                        {item.title}
                        <ChevronDown className={`w-4 h-4 transition-transform ${activeDropdown === item.title ? 'rotate-180' : ''}`} />
                      </button>
                      {activeDropdown === item.title && (
                        <div className="pl-4 pb-2">
                          {item.submenu.map((subItem, subIndex) => (
                            <Link
                              key={subIndex}
                              to={subItem.path}
                              className="block py-2 text-sm text-gray-600 hover:text-[#0066cc]"
                            >
                              {subItem.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path!}
                      className="block py-3 text-sm font-semibold text-gray-700"
                    >
                      {item.title}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
