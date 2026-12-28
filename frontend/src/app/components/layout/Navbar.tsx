import { BankBrand } from "../common/BankBrand";
import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, Phone, Search, MapPin, Home, Info, Landmark, Briefcase, Gavel, Mail, FileText, Globe, TrendingUp } from 'lucide-react';
import logo from "../../../assets/banklogo.jpeg";
import { getCategoryTree } from "../../../services/loanCategoryService";
import { getCategoryTree as getServicesTree } from "../../../services/serviceCategoryService";
import gandhi from "../../../assets/gandhilogo.png";
import { deaFundSectionId, possessionsListUrl, unclaimedDepositsPath } from '../../data/publicDocumentLinks';
import TextSizeControl from "../common/TextSizeControl";
import { DesktopNavigationMenu, MobileNavigationMenu, type NavigationItem } from './NavigationMenus';
import { usePublicBranches } from '../../hooks/usePublicBranches';
import { getDownloads } from '../../../services/downloadService';
import { publicLanguageChanged, usePublicTelugu } from '../../hooks/usePublicTelugu';

const teluguNavigation: Record<string, string> = {
  HOME: 'ముఖ్య పేజీ',
  DEPOSITS: 'డిపాజిట్లు',
  LOANS: 'రుణాలు',
  'INTEREST RATES': 'వడ్డీ రేట్లు',
  BRANCHES: 'శాఖలు',
  NOTICES: 'ప్రకటనలు',
  ABOUT: 'మా గురించి',
  CONTACT: 'సంప్రదించండి',
};

type NavbarProps = {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export function Navbar({ isOpen, setIsOpen }: NavbarProps) {
  const telugu = usePublicTelugu();
  const navigationLabel = (title: string) => telugu && teluguNavigation[title]
    ? <span lang="te" translate="no" className="notranslate">{teluguNavigation[title]}</span>
    : title;
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  const cancelDropdownClose = () => {
    if (dropdownCloseTimer.current) {
      clearTimeout(dropdownCloseTimer.current);
      dropdownCloseTimer.current = null;
    }
  };

  const closeDropdowns = () => {
    cancelDropdownClose();
    setActiveDropdown(null);
  };

  const closeMobileMenu = () => {
    setIsOpen(false);
    closeDropdowns();
    mobileMenuButtonRef.current?.focus();
  };

  // Short grace period so a desktop dropdown does not vanish when the pointer briefly slips off it
  const scheduleDropdownClose = () => {
    cancelDropdownClose();
    dropdownCloseTimer.current = setTimeout(closeDropdowns, 180);
  };
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const hasSearchQuery = searchQuery.trim().length > 0;
  const [searchDocuments, setSearchDocuments] = useState<{ title: string; category?: string }[]>([]);
  const publicBranches = usePublicBranches();
  useEffect(() => {
    if (!hasSearchQuery) return;
    const request = new AbortController();
    getDownloads(request.signal).then(({ data }) => {
      if (!request.signal.aborted && Array.isArray(data?.data)) setSearchDocuments(data.data);
    }).catch(() => {});
    return () => request.abort();
  }, [hasSearchQuery]);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [dynamicLoans, setDynamicLoans] = useState<any[]>([]);
  const [dynamicServices, setDynamicServices] = useState<any[]>([]);

  const [activeSearchIndex, setActiveSearchIndex] = useState<number>(-1);
  const [showSearchDropdown, setShowSearchDropdown] = useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const [showLanguageDropdown, setShowLanguageDropdown] = useState<boolean>(false);
  const languages = useMemo(() => [
    { name: 'English', code: 'en', label: 'English' },
    { name: 'Telugu', code: 'te', label: 'తెలుగు' },
    { name: 'Hindi', code: 'hi', label: 'हिन्दी' },
    { name: 'Tamil', code: 'ta', label: 'தமிழ்' },
    { name: 'Kannada', code: 'kn', label: 'ಕನ್ನಡ' },
  ], []);

  // Load Google Translate script dynamically
  useEffect(() => {
    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.type = 'text/javascript';
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      document.body.appendChild(script);

      (window as any).googleTranslateElementInit = () => {
        new (window as any).google.translate.TranslateElement({
          pageLanguage: 'en',
          autoDisplay: false,
          includedLanguages: 'en,te,hi,ta,kn',
        }, 'google_translate_element');
      };
    }

    const savedLangCode = localStorage.getItem('google_translate_lang') || 'en';
    const savedLang = languages.find(l => l.code === savedLangCode);
    if (savedLang) {
      setSelectedLanguage(savedLang.name);
    }
  }, [languages]);

  // Apply saved language when Widget loads
  useEffect(() => {
    const savedLangCode = localStorage.getItem('google_translate_lang') || 'en';
    const interval = setInterval(() => {
      const selectEl = document.querySelector('.goog-te-combo') as HTMLSelectElement;
      if (selectEl) {
        if (selectEl.value !== savedLangCode) {
          selectEl.value = savedLangCode;
          selectEl.dispatchEvent(new Event('change'));
        }
        clearInterval(interval);
      }
    }, 500);

    const timeout = setTimeout(() => {
      clearInterval(interval);
    }, 10000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  const changeLanguage = (langCode: string, langName: string) => {
    localStorage.setItem('google_translate_lang', langCode);
    window.dispatchEvent(new Event(publicLanguageChanged));
    setSelectedLanguage(langName);

    const selectEl = document.querySelector('.goog-te-combo') as HTMLSelectElement;
    if (selectEl) {
      selectEl.value = langCode;
      selectEl.dispatchEvent(new Event('change'));
    } else {
      document.cookie = `googtrans=/en/${langCode}; path=/;`;
      window.location.reload();
    }
  };

  useEffect(() => {
    const fetchServicesMenu = async () => {
      try {
        const res = await getServicesTree();
        const tree = res.data.data || [];
        if (tree.length > 0) {
          const formatted = [
            ...tree.map((cat: any) => ({
              title: cat.name,
              submenu: cat.loans.map((page: any) => ({
                title: page.title,
                path: `/services/${cat.slug}/${page.slug}`
              }))
            })),
            { title: 'Interest Rates', path: '/deposits/interest-rates' },
          ];
          setDynamicServices(formatted);
        }
      } catch (err) {
        console.error("Failed to load dynamic services menu in Navbar:", err);
      }
    };
    fetchServicesMenu();
  }, []);

  useEffect(() => {
    const fetchLoansMenu = async () => {
      try {
        const res = await getCategoryTree();
        const tree = res.data.data || [];
        if (tree.length > 0) {
          const formatted = [
            ...tree.map((cat: any) => ({
              title: cat.name,
              submenu: cat.loans.map((loan: any) => ({
                title: loan.title,
                path: `/loans/${cat.slug}/${loan.slug}`
              }))
            })),
            {
              title: 'Tools',
              submenu: [
                { title: 'Loan Calculator', path: '/loans/loan-calculator' }
              ]
            }
          ];
          setDynamicLoans(formatted);
        }
      } catch (err) {
        console.error("Failed to load dynamic loans menu in Navbar:", err);
      }
    };
    fetchLoansMenu();
  }, []);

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
  }, [location, setIsOpen]);

  useEffect(() => {
    const mobileNavigation = document.getElementById('mobile-navigation');
    if (!mobileNavigation) return;
    mobileNavigation.inert = !isOpen;
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mobileNavigation.querySelector<HTMLElement>('button')?.focus();
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeAtDesktop = () => { if (desktop.matches) setIsOpen(false); };
    desktop.addEventListener('change', closeAtDesktop);
    const handleMobileMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMobileMenu();
      } else if (event.key === 'Tab') {
        const items = Array.from(mobileNavigation.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]'));
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', handleMobileMenuKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleMobileMenuKeyDown);
      desktop.removeEventListener('change', closeAtDesktop);
    };
  }, [isOpen, setIsOpen]);

  const isPathActive = (path: string) =>
    location.pathname === path ||
    (path !== '/' && location.pathname.startsWith(`${path}/`));

  const isActive = (item: NavigationItem): boolean =>
    item.path ? isPathActive(item.path) : item.submenu?.some(isActive) ?? false;

  const staticServiceLinks = [
    { title: 'Current Account Services', path: '/services/current-account' },
    { title: 'Savings Account Services', path: '/services/savings-account' },
    { title: 'Internet Banking', path: '/services/internet-banking' },
    { title: 'Mobile Banking', path: '/services/mobile-banking' },
    { title: 'Money Transfers', path: '/services/money-transfers' },
    { title: 'Debit Cards', path: '/services/debit-cards' },
    { title: 'Fixed Deposits Service', path: '/services/fixed-deposits' },
    { title: 'Recurring Deposits Service', path: '/services/recurring-deposits' },
    { title: 'Locker Closure Process', path: '/services/locker-closure-process' },
    { title: 'Safe Deposit Lockers', path: '/services/safe-deposit-lockers' },
    { title: 'Service Charges', path: '/services/service-charges' },
    { title: 'Unclaimed Depositors List', path: '/services/unclaimed-depositors-list' },
  ];

  const dynamicServiceLinks = dynamicServices.flatMap((category: any) => {
    if (!category.submenu) {
      return category.path && category.path !== '/deposits/interest-rates' ? [category] : [];
    }

    return category.submenu.flatMap((service: any) => {
      if (service.submenu) {
        return service.submenu.map((innerItem: any) => ({
          title: `${category.title}: ${service.title}: ${innerItem.title}`,
          path: innerItem.path,
        }));
      }

      return service.path
        ? [{ title: `${category.title}: ${service.title}`, path: service.path }]
        : [];
    });
  });

  const bankingServiceLinks = [...staticServiceLinks, ...dynamicServiceLinks].filter(
    (service, index, services) => services.findIndex((candidate) => candidate.path === service.path) === index
  );

  const menuItems: NavigationItem[] = [
    {
      title: 'HOME',
      icon: <Home className="w-4 h-4" />,
      submenu: [
        { title: 'Home', path: '/' },
        { title: 'Privacy Policy', path: '/privacy' },
        { title: 'Terms & Conditions', path: '/terms' },
        { title: 'Disclaimer', path: '/disclaimer' },
        { title: 'Grievance Redressal', path: '/banking-ombudsman' },
      ],
    },
    {
      title: 'DEPOSITS',
      icon: <Landmark className="w-4 h-4" />,
      submenu: [
        {
          title: 'Deposit Products',
          submenu: [
            { title: 'Savings Account', path: '/deposits/savings-account' },
            { title: 'Current Account', path: '/deposits/current-account' },
            { title: 'Fixed Deposit', path: '/deposits/fixed-deposit' },
            { title: 'Recurring Deposit', path: '/deposits/recurring-deposit' },
            { title: 'Compare Deposits', path: '/deposits/compare' },
          ],
        },
        { title: 'Other Banking Services', submenu: bankingServiceLinks },
      ],
    },
    {
      title: 'LOANS',
      icon: <Briefcase className="w-4 h-4" />,
      submenu: dynamicLoans.length > 0 ? dynamicLoans : [
        {
          title: 'Agricultural Loans',
          submenu: [
            { title: 'Cattle-Sheds Loan', path: '/loans/cattle-sheds-loan' },
            { title: 'Mechanical Sheds Loan', path: '/loans/mechanical-sheds-loan' },
            { title: 'Milch Cattle Loan', path: '/loans/milch-cattle-loan' },
            { title: 'Poultry Farms / Pisciculture Loan', path: '/loans/poultry-pisciculture-loan' },
            { title: 'Vegetables & Floriculture Loan', path: '/loans/vegetables-floriculture-loan' }
          ]
        },
        {
          title: 'Business Loans',
          submenu: [
            { title: 'Cash Credit Application Loan', path: '/loans/cash-credit-loan' },
            { title: 'Petty Traders Loan', path: '/loans/petty-traders-loan' },
            { title: 'Small Traders Loan', path: '/loans/small-traders-loan' }
          ]
        },
        {
          title: 'Consumer Loans',
          submenu: [
            { title: 'Education Loan', path: '/loans/education-loan' },
            { title: 'Gold Loan', path: '/loans/gold-loan' },
            { title: 'Home Loan', path: '/loans/home-loan' },
            { title: 'Personal Loan', path: '/loans/personal-loan' },
            { title: 'Vehicle Loan', path: '/loans/vehicle-loan' }
          ]
        },
        {
          title: 'Deposit & Security Loans',
          submenu: [
            { title: 'Against Deposits Loan', path: '/loans/against-deposits-loan' }
          ]
        },
        {
          title: 'Monitoring & Recovery',
          submenu: [
            { title: 'SMA/NPA Classification', path: '/loans/sma-npa-loan' }
          ]
        },
        {
          title: 'Tools',
          submenu: [
            { title: 'Loan Calculator', path: '/loans/loan-calculator' }
          ]
        }
      ]
    },
    {
      title: 'INTEREST RATES',
      path: '/deposits/interest-rates',
      icon: <TrendingUp className="w-4 h-4" />,
    },
    {
      title: 'BRANCHES',
      path: '/branches',
      icon: <MapPin className="w-4 h-4" />,
    },
    {
      title: 'NOTICES',
      icon: <Gavel className="w-4 h-4" />,
      submenu: [
        { title: 'Auctions', path: '/auctions' },
        { title: 'Annual Reports', path: '/investor-info/annual-reports' },
        { title: 'Downloads', path: '/investor-info/downloads' },
      ],
    },
    {
      title: 'ABOUT',
      icon: <Info className="w-4 h-4" />,
      submenu: [
        { title: 'About Bank', path: '/about' },
        { title: 'Auditors Report', path: '/auditors-report' },
        { title: 'Banking Ombudsman', path: '/banking-ombudsman' },
        { title: 'Investor Grievances', path: '/investor-info/grievances' },
        { title: 'Chairmans Report', path: '/chairmans-report' },
        { title: 'Financial Statements', path: '/financial-statements' },
        { title: 'History', path: '/history' },
        { title: 'Management', path: '/management' },
        { title: 'Mobile Application Privacy Policy', path: '/mobile-app-privacy-policy' },
        { title: 'Vision & Mission', path: '/vision-mission' },
        { title: 'Careers', path: '/careers' },
        {
          title: 'Media',
          submenu: [
            { title: 'Gallery', path: '/Media/gallery' },
            { title: 'Videos', path: '/Media/Videos' },
          ],
        },
      ],
    },
    {
      title: 'CONTACT',
      path: '/contact',
      icon: <Mail className="w-4 h-4" />,
    },
  ];

  const searchableItems = useMemo(() => {
    const items: { title: string; path: string; category: string; subcategory?: string; keywords?: string }[] = [
      { title: 'Gold Loan Documents', path: '/loans/gold-loan#loan-documents', category: 'Forms', keywords: 'checklist required paperwork' },
      { title: 'Locker Rent and Sizes', path: '/services/safe-deposit-lockers', category: 'Products', keywords: 'locker rental rent charges deposit fees' },
      { title: 'Download Forms', path: '/investor-info/downloads', category: 'Forms', keywords: 'documents applications' },
      ...((publicBranches ?? []).map(branch => ({
        title: branch.name,
        path: `/branches?search=${encodeURIComponent(branch.ifsc || branch.name)}`,
        category: 'Branches',
        keywords: [branch.city, branch.address, branch.ifsc].filter(Boolean).join(' '),
      }))),
      ...searchDocuments.filter(document => typeof document.title === 'string' && document.title.trim()).map(document => ({
        title: document.title,
        path: `/investor-info/downloads?search=${encodeURIComponent(document.title)}`,
        category: 'Forms',
        keywords: document.category,
      })),
    ];
    
    const normalizePath = (path: string) => {
      let p = path.trim();
      if (!p.startsWith('/')) {
        p = '/' + p;
      }
      if (p.endsWith('/') && p.length > 1) {
        p = p.slice(0, -1);
      }
      return p;
    };

    const categoryNames: Record<string, string> = {
      DEPOSITS: 'Products',
      LOANS: 'Products',
      'INTEREST RATES': 'Interest Rates',
      BRANCHES: 'Branches',
      NOTICES: 'Notices',
      ABOUT: 'About',
      HOME: 'General',
      CONTACT: 'General',
    };

    const addItems = (entries: any[], category: string, parent?: string) => {
      entries.forEach((entry) => {
        if (entry.path) {
          items.push({
            title: entry.title,
            path: normalizePath(entry.path),
            category,
            ...(parent ? { subcategory: parent } : {}),
          });
        }
        if (entry.submenu) addItems(entry.submenu, category, entry.title);
      });
    };

    menuItems.forEach((menuItem) => {
      const category = categoryNames[menuItem.title] || 'General';
      if (menuItem.path) addItems([menuItem], category);
      if (menuItem.submenu) addItems(menuItem.submenu, category);
    });

    return items.filter((item, index) => index === items.findIndex(candidate => candidate.path === item.path));
  }, [dynamicLoans, dynamicServices, publicBranches, searchDocuments]);

  // Forgiving search: words can be typed in any order, punctuation and case are
  // ignored, common shorthand is understood and a single typo per word is tolerated.
  const filteredSearchItems = useMemo(() => {
    const normalize = (text: string) =>
      text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

    const query = normalize(searchQuery);
    if (!query) return [];

    const aliases: Record<string, string> = {
      fd: 'fixed deposit',
      rd: 'recurring deposit',
      emi: 'calculator',
    };

    const withinOneEdit = (a: string, b: string) => {
      if (Math.abs(a.length - b.length) > 1) return false;
      let i = 0;
      let j = 0;
      let edits = 0;
      while (i < a.length && j < b.length) {
        if (a[i] === b[j]) { i++; j++; continue; }
        if (++edits > 1) return false;
        if (a.length > b.length) i++;
        else if (a.length < b.length) j++;
        else { i++; j++; }
      }
      return edits + (a.length - i) + (b.length - j) <= 1;
    };

    const tokens = query.split(' ');

    const scored: { item: (typeof searchableItems)[number]; score: number }[] = [];
    searchableItems.forEach((item) => {
      const title = normalize(item.title);
      const haystack = `${title} ${normalize(item.subcategory || '')} ${normalize(item.category)} ${normalize(item.keywords || '')}`;
      const words = haystack.split(' ');

      let fuzzy = false;
      const matchesAll = tokens.every((token) => {
        if (haystack.includes(token)) return true;
        if (aliases[token] && haystack.includes(aliases[token])) return true;
        if (token.length >= 4 && words.some((word) => withinOneEdit(token, word))) {
          fuzzy = true;
          return true;
        }
        return false;
      });
      if (!matchesAll) return;

      // Best matches first: title starts with the query, then contains it, then the rest
      const score = fuzzy ? 4
        : title.startsWith(query) ? 0
        : title.includes(query) ? 1
        : tokens.every((token) => title.includes(token)) ? 2
        : 3;
      scored.push({ item, score });
    });

    scored.sort((a, b) => a.score - b.score);

    // Keep each category's results together so arrow-key order matches the grouped list
    const categories = Array.from(new Set(scored.map(({ item }) => item.category)));
    return categories.flatMap((category) =>
      scored.filter(({ item }) => item.category === category).map(({ item }) => item)
    );
  }, [searchQuery, searchableItems]);

  const groupedSearchItems = useMemo(() => {
    const groups: { [key: string]: typeof filteredSearchItems } = {};
    filteredSearchItems.forEach(item => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredSearchItems]);

  useEffect(() => {
    setActiveSearchIndex(filteredSearchItems.length > 0 ? 0 : -1);
  }, [filteredSearchItems]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const searchContainers = document.querySelectorAll('.search-container');
      let clickedInsideSearch = false;
      searchContainers.forEach(container => {
        if (container.contains(e.target as Node)) {
          clickedInsideSearch = true;
        }
      });
      if (!clickedInsideSearch) {
        setShowSearchDropdown(false);
      }

      const langContainers = document.querySelectorAll('.language-container');
      let clickedInsideLang = false;
      langContainers.forEach(container => {
        if (container.contains(e.target as Node)) {
          clickedInsideLang = true;
        }
      });
      if (!clickedInsideLang) {
        setShowLanguageDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredSearchItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSearchIndex((prev) => (prev + 1) % filteredSearchItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSearchIndex((prev) => (prev - 1 + filteredSearchItems.length) % filteredSearchItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeSearchIndex >= 0 && activeSearchIndex < filteredSearchItems.length) {
        const selected = filteredSearchItems[activeSearchIndex];
        navigate(selected.path);
        setSearchQuery('');
        setShowSearchDropdown(false);
        setShowMobileSearch(false);
      }
    } else if (e.key === 'Escape') {
      setShowSearchDropdown(false);
    }
  };

  return (
    <>
      {/* Top Bar */}
      <div className="hidden lg:block bg-brand-navy text-white py-2 px-4 relative z-[60] print:hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-sm">
          <div className="flex items-center gap-3 xl:gap-4 flex-shrink-0">
            <Link to="/deposits/savings-account" className="hover:underline">Savings</Link>
            <span aria-hidden="true">|</span>
            <a href={possessionsListUrl} className="hover:underline">Possessions List</a>
            <span aria-hidden="true">|</span>
            <Link to={`${unclaimedDepositsPath}#${deaFundSectionId}`} className="hover:underline">DEA Fund</Link>
          </div>
          {/* The address gives up room (truncates) when the search field expands */}
          <div className="hidden xl:flex items-center gap-2 text-white/90 min-w-0 mx-2">
            <MapPin className="w-4 h-4 text-brand-gold flex-shrink-0" />
            <span className="truncate">Museum Road, Governorpet, Vijayawada - 520002</span>
          </div>
          <div className="flex items-center gap-3 xl:gap-4 flex-shrink-0">
            <div className="relative search-container">
              <div className="flex items-center bg-white/10 rounded-full px-3 py-1 border border-transparent transition-colors duration-300 hover:bg-white/15 focus-within:bg-white/15 focus-within:border-brand-gold/70">
                <Search className="w-4 h-4 mr-2 text-white/70 flex-shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchDropdown(true);
                  }}
                  onFocus={() => setShowSearchDropdown(true)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search the site..."
                  aria-label="Search the site"
                  className={`bg-transparent outline-none text-white placeholder:text-white/60 text-sm focus:w-72 transition-all duration-300 ${searchQuery ? 'w-72' : 'w-36'}`}
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setShowSearchDropdown(false);
                  }}
                  aria-label="Clear search"
                  className={`ml-1 flex-shrink-0 rounded-full p-0.5 text-white/70 hover:text-white hover:bg-white/15 transition-opacity ${searchQuery ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              
              {showSearchDropdown && searchQuery.trim() && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white text-gray-800 rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-[70] animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="max-h-96 overflow-y-auto p-2 scrollbar-thin">
                    {filteredSearchItems.length === 0 ? (
                      <div className="py-6 px-4 text-center text-gray-500 text-sm">
                        No results found for <span className="font-semibold">"{searchQuery}"</span>
                      </div>
                    ) : (
                      Object.keys(groupedSearchItems).map((categoryName) => (
                        <div key={categoryName} className="mb-2">
                          <div className="px-3 py-1.5 text-sm font-bold text-gray-400 uppercase tracking-wider bg-gray-50/55 rounded-md">
                            {categoryName}
                          </div>
                          <div className="mt-1 space-y-0.5">
                            {groupedSearchItems[categoryName].map((item) => {
                              const globalIndex = filteredSearchItems.findIndex(f => f.path === item.path);
                              const isSelected = globalIndex === activeSearchIndex;
                              return (
                                <Link
                                  key={item.path}
                                  to={item.path}
                                  onClick={() => {
                                    setSearchQuery('');
                                    setShowSearchDropdown(false);
                                  }}
                                  onMouseEnter={() => setActiveSearchIndex(globalIndex)}
                                  className={`flex flex-col px-3 py-2 rounded-lg text-sm transition-all ${
                                    isSelected 
                                      ? 'bg-brand-navy/5 text-brand-navy font-medium border-l-4 border-brand-gold pl-2'
                                      : 'hover:bg-gray-50 text-gray-700 pl-3'
                                  }`}
                                >
                                  <span>{item.title}</span>
                                  {item.subcategory && (
                                    <span className="text-sm text-gray-400 mt-0.5">
                                      {item.subcategory}
                                    </span>
                                  )}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <TextSizeControl />

            {/* Language Selector */}
            <div className="relative language-container">
              <button 
                onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full text-sm font-medium text-white transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-brand-gold" />
                <span>{selectedLanguage}</span>
                <ChevronDown className={`w-3 h-3 text-white/70 transition-transform ${showLanguageDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {showLanguageDropdown && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white text-gray-800 rounded-lg shadow-xl border border-gray-100 overflow-hidden z-[70] animate-in fade-in slide-in-from-top-1 duration-150">
                  {languages.map((lang) => (
                    <button 
                      key={lang.code}
                      onClick={() => {
                        changeLanguage(lang.code, lang.name);
                        setShowLanguageDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${selectedLanguage === lang.name ? 'font-semibold text-brand-navy bg-brand-navy/5' : 'text-gray-700'}`}
                    >
                      <span>{lang.name}</span>
                      <span className="text-sm text-gray-400">{lang.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              <span>0866-2433379<span className="hidden xl:inline"> / 0866-2436365</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-lg' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 lg:px-3">
          <div className="relative flex min-h-[4.25rem] flex-wrap items-center justify-between py-1 md:min-h-20 2xl:min-h-24">

            {/* Logo */}
            <Link to="/" aria-current={location.pathname === '/' ? 'page' : undefined} className={`flex items-center gap-2 md:gap-3 min-w-0 md:order-1 md:flex-shrink-0 lg:order-none transition-opacity duration-200 ${showMobileSearch ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
              <BankBrand headings />
              <img src={gandhi} alt="Mahatma Gandhi" className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 object-contain md:hidden ml-1" />
            </Link>

            {/* ===================== DESKTOP MENU ===================== */}
            <div className="hidden min-w-0 lg:flex lg:flex-1 lg:flex-wrap lg:justify-center lg:self-stretch items-stretch gap-0 xl:gap-1">
              {menuItems.map((item, index) => {
                const isDropdownOpen = activeDropdown === item.title;

                return (
                  <div
                    key={index}
                    className="relative flex items-center"
                    onPointerEnter={event => {
                      if (event.pointerType !== 'mouse') return;
                      cancelDropdownClose();
                      setActiveDropdown(item.submenu ? item.title : null);
                    }}
                    onPointerLeave={event => {
                      if (event.pointerType === 'mouse' && !event.currentTarget.querySelector(':focus-visible')) scheduleDropdownClose();
                    }}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) closeDropdowns();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' && isDropdownOpen) {
                        closeDropdowns();
                        e.currentTarget.querySelector('button')?.focus();
                      }
                    }}
                  >
                    {item.submenu ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={isDropdownOpen}
                          aria-controls={isDropdownOpen ? `desktop-menu-${index}` : undefined}
                          onClick={event => {
                            cancelDropdownClose();
                            setActiveDropdown(isDropdownOpen && event.detail === 0 ? null : item.title);
                          }}
                          className={`relative px-1 xl:px-1.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-0.5 xl:gap-1 cursor-pointer after:absolute after:left-1.5 after:right-1.5 xl:after:left-2 xl:after:right-2 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-gold after:transition-transform after:duration-300 after:origin-left ${isActive(item) || isDropdownOpen ? 'text-brand-navy after:scale-x-100' : 'text-gray-700 hover:text-brand-navy after:scale-x-0 hover:after:scale-x-100'}`}
                        >
                          {navigationLabel(item.title)}
                          <ChevronDown className={`w-3.5 h-3.5 xl:w-4 xl:h-4 flex-shrink-0 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180 text-brand-gold' : ''}`} />
                        </button>

                        {isDropdownOpen && (
                          <DesktopNavigationMenu id={`desktop-menu-${index}`} items={item.submenu} pathname={location.pathname} isPathActive={isPathActive} close={closeDropdowns} />
                        )}
                      </>
                    ) : (
                      <Link to={item.path!} aria-current={location.pathname === item.path ? 'page' : undefined} className={`relative px-1 xl:px-1.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors flex items-center after:absolute after:left-1.5 after:right-1.5 xl:after:left-2 xl:after:right-2 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-gold after:transition-transform after:duration-300 after:origin-left ${isActive(item) ? 'text-brand-navy after:scale-x-100' : 'text-gray-700 hover:text-brand-navy after:scale-x-0 hover:after:scale-x-100'}`}>
                        {navigationLabel(item.title)}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Gandhi Image - Desktop */}
            <div className="hidden xl:block flex-shrink-0 mr-2">
              <img src={gandhi} alt="Mahatma Gandhi" className="w-12 h-12 xl:w-16 xl:h-16 object-contain" />
            </div>

            {/* Mobile Trigger Buttons */}
            <div className="flex md:order-2 lg:order-none items-center lg:hidden search-container">
              {showMobileSearch ? (
                <div className="absolute inset-0 flex flex-col bg-white px-4 z-20 h-20 justify-center">
                  <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-full">
                    <Search className="w-4 h-4 text-gray-500 mr-2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowSearchDropdown(true);
                      }}
                      onFocus={() => setShowSearchDropdown(true)}
                      onKeyDown={handleSearchKeyDown}
                      placeholder="Search..."
                      autoFocus
                      className="bg-transparent outline-none w-full text-sm text-gray-800"
                    />
                    <button
                      type="button"
                      aria-label="Close search"
                      onClick={() => {
                        setShowMobileSearch(false);
                        setSearchQuery('');
                      }} 
                      className="ml-2"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                  
                  {showSearchDropdown && searchQuery.trim() && (
                    <div className="absolute top-full left-0 right-0 bg-white border-t border-b border-gray-100 shadow-2xl overflow-y-auto max-h-[60dvh] z-30 animate-in fade-in slide-in-from-top-1 duration-200">
                      <div className="p-3 scrollbar-none">
                        {filteredSearchItems.length === 0 ? (
                          <div className="py-8 px-4 text-center text-gray-500 text-sm">
                            No results found for <span className="font-semibold">"{searchQuery}"</span>
                          </div>
                        ) : (
                          Object.keys(groupedSearchItems).map((categoryName) => (
                            <div key={categoryName} className="mb-3">
                              <div className="px-2 py-1 text-sm font-bold text-gray-400 uppercase tracking-wider bg-gray-50 rounded-md">
                                {categoryName}
                              </div>
                              <div className="mt-1 space-y-1">
                                {groupedSearchItems[categoryName].map((item) => {
                                  const globalIndex = filteredSearchItems.findIndex(f => f.path === item.path);
                                  const isSelected = globalIndex === activeSearchIndex;
                                  return (
                                    <Link
                                      key={item.path}
                                      to={item.path}
                                      onClick={() => {
                                        setSearchQuery('');
                                        setShowMobileSearch(false);
                                        setShowSearchDropdown(false);
                                      }}
                                      className={`flex flex-col px-3 py-2 rounded-lg text-sm transition-all ${
                                        isSelected 
                                          ? 'bg-brand-navy/5 text-brand-navy font-medium border-l-4 border-brand-gold'
                                          : 'active:bg-gray-100 text-gray-700'
                                      }`}
                                    >
                                      <span className="font-semibold">{item.title}</span>
                                      {item.subcategory && (
                                        <span className="text-sm text-gray-400 mt-0.5">
                                          {item.subcategory}
                                        </span>
                                      )}
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center sm:gap-1 flex-shrink-0">
                  {/* Mobile Language Selector */}
                  <div className="relative language-container">
                    <button
                      type="button"
                      aria-label="Choose language"
                      aria-expanded={showLanguageDropdown}
                      onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                      className="p-1.5 sm:p-2 md:p-1 text-gray-700 hover:text-brand-gold transition-colors cursor-pointer"
                    >
                      <Globe className="w-6 h-6" />
                    </button>
                    
                    {showLanguageDropdown && (
                      <div className="absolute right-0 top-full mt-2 w-48 bg-white text-gray-800 rounded-lg shadow-xl border border-gray-100 overflow-hidden z-[70] animate-in fade-in slide-in-from-top-1 duration-150">
                        {languages.map((lang) => (
                          <button 
                            key={lang.code}
                            onClick={() => {
                              changeLanguage(lang.code, lang.name);
                              setShowLanguageDropdown(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${selectedLanguage === lang.name ? 'font-semibold text-brand-navy bg-brand-navy/5' : 'text-gray-700'}`}
                          >
                            <span>{lang.name}</span>
                            <span className="text-sm text-gray-400">{lang.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button type="button" aria-label="Open search" className="p-1.5 sm:p-2 md:p-1 text-gray-700 cursor-pointer" onClick={() => setShowMobileSearch(true)}><Search className="w-6 h-6" /></button>
                  <button ref={mobileMenuButtonRef} type="button" aria-label="Open navigation menu" aria-expanded={isOpen} aria-controls="mobile-navigation" className="p-1.5 sm:p-2 min-h-11 min-w-11 text-gray-700 cursor-pointer" onClick={() => { closeDropdowns(); setIsOpen(true); }}><Menu className="w-7 h-7" /></button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ===================== MOBILE SIDEBAR ===================== */}
        {/* Backdrop */}
        <div
          className={`fixed inset-0 bg-brand-navy/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
          onClick={closeMobileMenu}
          style={{ zIndex: 100 }}
        />

        {/* Sidebar Panel */}
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal={isOpen || undefined}
          aria-label="Mobile navigation"
          aria-hidden={!isOpen}
          className="fixed right-0 top-0 h-dvh w-[90%] max-w-[360px] bg-white shadow-2xl transform transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] lg:hidden flex flex-col"
          style={{ zIndex: 101, transform: isOpen ? 'translateX(0)' : 'translateX(100%)' }}
        >
          {/* Sidebar Header */}
          <div className="shrink-0 p-6 bg-brand-navy text-white relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <img src={logo} alt="Logo" className="w-10 h-10 bg-white rounded-lg p-1" />
                <button type="button" onClick={closeMobileMenu} aria-label="Close navigation menu" className="grid min-h-11 min-w-11 place-items-center hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              <h3 className="font-bold text-base leading-tight">Gandhi Co-Operative</h3>
              <p className="text-brand-gold font-semibold text-sm">Urban Bank Ltd.</p>
            </div>
            <div className="absolute -right-10 -bottom-10 w-24 h-24 bg-brand-gold/10 rounded-full blur-2xl" />
          </div>

          {isOpen && <MobileNavigationMenu items={telugu ? menuItems.map(item => ({ ...item, label: navigationLabel(item.title) })) : menuItems} pathname={location.pathname} isActive={isActive} close={closeMobileMenu} shortcuts={
            <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 border-b border-brand-navy/10 px-3 pb-3 text-sm font-semibold text-brand-navy">
              <Link to="/deposits/savings-account" onClick={closeMobileMenu} className="inline-flex min-h-10 items-center underline">Savings</Link>
              <a href={possessionsListUrl} className="inline-flex min-h-10 items-center underline">Possessions List</a>
              <Link to={`${unclaimedDepositsPath}#${deaFundSectionId}`} onClick={closeMobileMenu} className="inline-flex min-h-10 items-center underline">DEA Fund</Link>
            </div>
          } footer={
            <div className="mt-4 p-6 border-t border-gray-100 bg-gray-50/50">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span className="text-sm font-semibold text-gray-600">Text size</span>
                <TextSizeControl tone="light" />
              </div>
              <div className="space-y-3">
                <a href="tel:08662433379" className="flex items-center gap-3 text-gray-600">
                  <Phone className="w-4 h-4 text-brand-gold" />
                  <span className="text-sm font-medium">0866-2433379</span>
                </a>
                <div className="flex items-center gap-3 text-gray-600">
                  <MapPin className="w-4 h-4 text-brand-gold" />
                  <span className="text-sm leading-tight">Museum Road, Governorpet, Vijayawada</span>
                </div>
              </div>
              <div className="mt-4 flex justify-center">
                <img src={gandhi} alt="Gandhi" className="h-10 opacity-170" />
              </div>
            </div>
          } />}
        </div>
      </nav>

      {/* Google Translate Target element (Hidden) */}
      <div id="google_translate_element" className="hidden" style={{ display: 'none' }}></div>

      <style>{`
        /* Hide Google Translate toolbar */
        iframe.goog-te-banner-frame,
        iframe.skiptranslate,
        body > .skiptranslate,
        .VIpgJd-ZVi9od-ORHb-OEVmcd {
          display: none !important;
        }
        body {
          top: 0px !important;
        }
        .goog-te-balloon-frame {
          display: none !important;
        }
        /* Hide text highlight on hover */
        .goog-text-highlight {
          background-color: transparent !important;
          box-shadow: none !important;
        }
        #goog-gt-tt {
          display: none !important;
        }
        .goog-tooltip {
          display: none !important;
        }
        .goog-tooltip:hover {
          display: none !important;
        }
      `}</style>
    </>
  );
}
