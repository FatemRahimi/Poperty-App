import {
  FaChartLine,
  FaPoundSign,
  FaBriefcase,
  FaPenFancy,
  FaHome,
  FaComments,
  FaHistory,
  FaTachometerAlt,
  FaSearch,
  FaCog,
} from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';

/**
 * Primary shell. AI Investor is the /ai-services landing page; every
 * other item points at a route that already exists.
 * A market-exploration item is omitted: there is no exploration surface yet.
 */
export const AI_NAV = [
  {
    id: 'investor',
    to: '/ai-services',
    label: 'AI Investor',
    icon: HiSparkles,
    isActive: (location) => location.pathname === '/ai-services'
      || location.pathname.startsWith('/ai-services/investor')
      || (location.pathname === '/ai-services/property-intelligence'
        && /(?:^|[?&])decisionJob=LET_INVEST(?:&|$)/.test(location.search)),
  },
  {
    id: 'buyer',
    to: '/ai-services/property-intelligence?decisionJob=BUY',
    label: 'AI Home Buyer',
    icon: FaHome,
    isActive: (location) => location.pathname === '/ai-services/property-intelligence'
      && /(?:^|[?&])decisionJob=BUY(?:&|$)/.test(location.search),
  },
  {
    id: 'properties',
    to: '/find',
    label: 'Properties',
    icon: FaSearch,
    exact: true,
  },
  {
    id: 'saved',
    to: '/ai-services/history',
    label: 'Saved Research',
    icon: FaHistory,
  },
  {
    id: 'settings',
    to: '/ai-services/pricing',
    label: 'Settings',
    icon: FaCog,
    exact: true,
  },
];

/** Reachable by direct URL. Not placed in the primary sidebar. */
export const AI_SECONDARY_TOOLS = Object.freeze([
  { to: '/ai-services/portfolio-optimiser', label: 'Portfolio', icon: FaBriefcase },
  { to: '/ai-services/investment-analyst', label: 'Investment Analyst', icon: FaChartLine },
  { to: '/ai-services/rent-intelligence', label: 'Rent Intelligence', icon: FaPoundSign },
  { to: '/ai-services/valuation', label: 'Valuation', icon: FaHome },
  { to: '/ai-services/listing-writer', label: 'Listing Writer', icon: FaPenFancy },
  { to: '/ai-services/buyer-match', label: 'Buyer Match', icon: FaComments },
  { to: '/ai-services/dashboard', label: 'Activity', icon: FaTachometerAlt },
]);

export const AI_PLATFORM_TAGLINE = '';

export const AI_PRODUCT_NAME = 'Property Intelligence';
