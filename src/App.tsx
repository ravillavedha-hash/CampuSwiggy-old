import React, { useState, useEffect, useMemo } from 'react';
import {
  fetchSwiggyAuthStatus,
  openSwiggyAuthPopup,
  logoutSwiggy,
  searchSwiggyRestaurants,
  fetchSwiggyMenu
} from './swiggyMcp';
import {
  MapPin, Search, Mic, Star, Clock, ShoppingBag, Plus, Minus,
  CheckCircle2, Sparkles, Gift, Ticket, Wallet, ChevronLeft, ChevronRight,
  RotateCcw, Maximize2, Minimize2, ShieldCheck, AlertTriangle, Zap,
  Store, Utensils, ShoppingCart, User, X, Trophy, RefreshCw, Compass, Award
} from 'lucide-react';

// ============================================================================
// CONSTANTS & INITIAL DEMO STATE (RESTORED V1 CORE + APPROVED COPY)
// ============================================================================
const STORAGE_KEY = 'campuswiggy_proto_restored_v1';

const WALKTHROUGH_STAGES = [
  {
    step: '00',
    badge: 'SWIGGY PRESENTS • CAMPUSWIGGY',
    shortTitle: 'Intro',
    title: 'Unlock Together. Celebrate Together.',
    subtitle:
      'Every eligible order brings your campus closer to exclusive rewards, exciting surprises and a dedicated CampuSwiggy Day.',
    handwrittenNote:
      'Your everyday food cravings could unlock something big for your entire campus!',
    targetPhoneScreen: 'intro'
  },
  {
    step: '01',
    badge: '01 • JOIN THE CAMPUS',
    shortTitle: 'Join Campus',
    title: 'Verified Campus Identity & Geofence Access',
    subtitle:
      'Students verify their college email, registration ID, and campus GPS location so only genuine on-campus orders power the collective reward pool.',
    handwrittenNote:
      'Orders placed outside the campus geofence are not eligible for any CampuSwiggy activities or benefits, including points, Lucky Dip entries and campus rewards.',
    targetPhoneScreen: 'register'
  },
  {
    step: '02',
    badge: '02 • DISCOVER & ORDER',
    shortTitle: 'Swiggy Home',
    title: 'Authentic Swiggy Home + Embedded Treat-O-Meter',
    subtitle:
      'Placed below Campus Exclusive Deals, the Treat-O-Meter adds points from every eligible order to a shared campus score. Once it reaches 25,000 points, the meter bursts open, unlocking CampuSwiggy Day for the entire campus!',
    handwrittenNote:
      'Currently at 22,500 / 25,000 pts (90%), just one campus push away from unlocking CampuSwiggy Day!',
    targetPhoneScreen: 'home'
  },
  {
    step: '03',
    badge: '03 • EARN POINTS',
    shortTitle: 'Earn Points',
    title: 'Every ₹100 Spent = 10 Points (Min Order ₹200)',
    subtitle:
      'Ordering a ₹500 Peri Peri Pizza inside BITSoM sends +50 points into the shared Treat-O-Meter (min ₹200), +1 Lucky Dip chit (min ₹400), and +₹5 (1% cashback) into your personal Campus Wallet.',
    handwrittenNote:
      'Treat-O-Meter rewards are collective; Campus Wallet cashback is 100% personal!',
    targetPhoneScreen: 'cart'
  },
  {
    step: '04',
    badge: '04 • THE CAMPUS BUILDS TOGETHER',
    shortTitle: 'Build Together',
    title: 'Every Hostel, Library & Classroom Contributes',
    subtitle:
      'Orders from students across BITSoM stack up together in real time, pushing the meter to 24,950 / 25,000 points, just one final order away from triggering a 24-hour CampuSwiggy Day!',
    handwrittenNote:
      'Once unlocked, CampuSwiggy Day stays LIVE for the next 24 hours!',
    targetPhoneScreen: 'home'
  },
  {
    step: '05',
    badge: '05 • THE BIG UNLOCK',
    shortTitle: 'Big Unlock',
    title: '25,000 Points Reached: The Gift Box Bursts Open, Unlocking CampuSwiggy Day for the Next 24 Hours!',
    subtitle:
      'Hitting 25,000 points fills the meter to 100%, bursts open the milestone gift box, and activates CampuSwiggy Day for 24 hours while points continue climbing toward 50,000 and 1,20,000.',
    handwrittenNote:
      'Total points never reset mid-month. They keep building toward bigger campus tiers!',
    targetPhoneScreen: 'home'
  },
  {
    step: '06',
    badge: '06 • LUCKY DIP',
    shortTitle: 'Lucky Dip',
    title: 'As Part of CampuSwiggy Day: College-Specific Glass Bowl Lucky Dip Draw',
    subtitle:
      'Every ₹400+ order drops 1 folded paper chit into BITSoM’s glass bowl. One winner takes home 50% OFF up to ₹1,000 on participating campus partner restaurants (min order value applies), Dineout only.',
    handwrittenNote:
      'Even if you don’t win the Lucky Dip, you still enjoy full 24-hour CampuSwiggy Day benefits!',
    targetPhoneScreen: 'luckydip'
  },
  {
    step: '07',
    badge: '07 • POWER HOUR WINDOWS',
    shortTitle: 'Power Hours',
    title: 'As Part of CampuSwiggy Day: All-Day Free Delivery + 2 Power Hour Windows',
    subtitle:
      'During the 24-hour CampuSwiggy Day, Free Delivery runs all day on eligible orders, while exclusive partner coupons unlock during Lunch (12–3 PM) and Dinner (7–10 PM) Power Hours.',
    handwrittenNote:
      'Up to 60% OFF (max ₹200, min order ₹499) on partner restaurants during Power Hours!',
    targetPhoneScreen: 'campusday'
  },
  {
    step: '08',
    badge: '08 • CAMPUS WALLET',
    shortTitle: 'Campus Wallet',
    title: '1% Cashback Across the Swiggy Ecosystem',
    subtitle:
      'Verified CampuSwiggy members earn 1% automatic cashback on every eligible order and can redeem their balance across Swiggy Food, Instamart, and Dineout (min spend ₹150).',
    handwrittenNote:
      'e.g., ₹300 order = ₹3 cashback • ₹500 order = ₹5 cashback!',
    targetPhoneScreen: 'wallet'
  }
];

const MENU_ITEMS = [
  {
    id: 'dominos-peri',
    restaurant: "Domino's Pizza",
    item: 'Peri Peri Paneer Pizza (Medium)',
    cuisine: 'Pizzas, Italian, Fast Food',
    rating: '4.4',
    time: '25–30 mins',
    price: 500,
    isVeg: true,
    category: 'Offers',
    partner: true,
    offerTag: '60% OFF UPTO ₹200',
    bestseller: true,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=700'
  },
  {
    id: 'behrouz-biryani',
    restaurant: 'Behrouz Biryani',
    item: 'Subz-E-Biryani Royal Handi',
    cuisine: 'Biryani, Mughlai, Kebabs',
    rating: '4.6',
    time: '30–35 mins',
    price: 469,
    isVeg: true,
    category: 'Gourmet',
    partner: true,
    offerTag: '40% OFF UPTO ₹150',
    bestseller: true,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=700'
  },
  {
    id: 'burger-king',
    restaurant: 'Burger King',
    item: 'Double Whopper Cheese Meal',
    cuisine: 'Burgers, American, Fries',
    rating: '4.3',
    time: '20–25 mins',
    price: 429,
    isVeg: false,
    category: 'Offers',
    partner: true,
    offerTag: '50% OFF UPTO ₹300',
    bestseller: true,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=700'
  },
  {
    id: 'pizza-hut',
    restaurant: 'Pizza Hut',
    item: 'Margherita & Garlic Bread Feast',
    cuisine: 'Pizzas, Pasta, Sides',
    rating: '4.2',
    time: '25–30 mins',
    price: 449,
    isVeg: true,
    category: 'Offers',
    partner: true,
    offerTag: 'CAMPUS SPECIAL',
    bestseller: false,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/2147491/pexels-photo-2147491.jpeg?auto=compress&cs=tinysrgb&w=700'
  },
  {
    id: 'subway-platter',
    restaurant: 'Subway',
    item: 'Paneer Tikka Sub & Cookie Combo',
    cuisine: 'Healthy Food, Salads, Wraps',
    rating: '4.4',
    time: '18–22 mins',
    price: 419,
    isVeg: true,
    category: 'Gourmet',
    partner: false,
    offerTag: 'FREE DELIVERY',
    bestseller: false,
    image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/1647163/pexels-photo-1647163.jpeg?auto=compress&cs=tinysrgb&w=700'
  },
  {
    id: 'bikanervala-thali',
    restaurant: 'Bikanervala Express',
    item: 'Shahi Paneer & Butter Naan Thali',
    cuisine: 'North Indian, Thalis, Sweets',
    rating: '4.5',
    time: '25–30 mins',
    price: 300,
    isVeg: true,
    category: 'Under ₹299',
    partner: false,
    offerTag: '1% WALLET CASHBACK',
    bestseller: false,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=700'
  },
  {
    id: 'udupi-dosa',
    restaurant: 'Udupi Sagar',
    item: 'Ghee Roast Masala Dosa & Filter Coffee',
    cuisine: 'South Indian, Dosa, Idli',
    rating: '4.6',
    time: '15–20 mins',
    price: 240,
    isVeg: true,
    category: 'Street Food',
    partner: false,
    offerTag: 'UNDER ₹299',
    bestseller: true,
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=700'
  },
  {
    id: 'wok-express',
    restaurant: 'Wok Express',
    item: 'Chilli Garlic Noodles & Manchurian Bowl',
    cuisine: 'Chinese, Asian, Bowls',
    rating: '4.3',
    time: '22–28 mins',
    price: 439,
    isVeg: true,
    category: 'Street Food',
    partner: true,
    offerTag: '60% OFF UPTO ₹200',
    bestseller: false,
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=700'
  },
  {
    id: 'big-chill-pasta',
    restaurant: 'Toscano Pasta Bar',
    item: 'Creamy Penne Arrabbiata & Tiramisu',
    cuisine: 'Pasta, Continental, Desserts',
    rating: '4.7',
    time: '30–35 mins',
    price: 549,
    isVeg: true,
    category: 'Gourmet',
    partner: true,
    offerTag: '60% OFF UPTO ₹200',
    bestseller: true,
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg?auto=compress&cs=tinysrgb&w=700'
  },
  {
    id: 'theobroma-dessert',
    restaurant: 'Theobroma Patisserie',
    item: 'Belgian Chocolate Truffle & Brownie Box',
    cuisine: 'Desserts, Bakery, Cakes',
    rating: '4.8',
    time: '20–25 mins',
    price: 410,
    isVeg: true,
    category: 'Gourmet',
    partner: false,
    offerTag: 'CAMPUS PICK',
    bestseller: true,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80',
    fallback: 'https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg?auto=compress&cs=tinysrgb&w=700'
  }
];

const COUPONS = [
  {
    id: 'cp-dominos',
    restaurant: "Domino's Pizza (Partner)",
    headline: '60% OFF up to ₹200',
    subtext: 'Valid on orders ₹499+ during Power Hours',
    code: 'CAMPUS60DOM',
    color: 'from-[#FC8019] to-[#E11D48]',
    terms:
      'Valid once per student during Lunch (12–3 PM) or Dinner (7–10 PM) Power Hours on CampuSwiggy Day. Min order ₹499. Max discount ₹200.'
  },
  {
    id: 'cp-behrouz',
    restaurant: 'Behrouz Biryani (Partner)',
    headline: '40% OFF up to ₹150',
    subtext: 'Royal Biryani Feasts • Min order ₹200',
    code: 'CAMPUS40ROY',
    color: 'from-[#7C3AED] to-[#C026D3]',
    terms:
      'Valid once per student on participating Behrouz Biryani outlets near BITSoM Campus during Power Hours. Min spend ₹200. Max discount ₹150.'
  },
  {
    id: 'cp-bk',
    restaurant: 'Burger King (Partner)',
    headline: '50% OFF up to ₹300',
    subtext: 'Whopper Combos & Sides • Min order ₹300',
    code: 'CAMPUS50BK',
    color: 'from-[#D97706] to-[#EA580C]',
    terms:
      'Single-use Power Hour coupon on Burger King campus partner menu. Minimum order value ₹300. Maximum discount ₹300.'
  }
];

const INITIAL_STATE = {
  student: {
    name: 'Vedha Shakthi',
    email: 'vedha@bitsom.edu.in',
    regId: 'B28XXXX',
    college: 'BITSoM',
    inGeofence: true,
    isRegistered: false
  },
  meterPoints: 24950,
  stage1Unlocked: false,
  stage2Unlocked: false,
  stage3Unlocked: false,
  walletBalance: 237,
  totalCashbackEarned: 237,
  walletTransactions: [
    {
      id: 'tx-init-1',
      title: "Domino's Pizza Campus Order (₹500)",
      amount: 5,
      type: 'credit',
      date: 'Yesterday, 8:40 PM'
    },
    {
      id: 'tx-init-2',
      title: 'Behrouz Biryani Group Order (₹900)',
      amount: 9,
      type: 'credit',
      date: '2 days ago'
    }
  ],
  luckyDipEntries: [
    { id: 'rahul', name: 'Rahul Verma', regId: 'B28014', chits: 9 },
    { id: 'vedha', name: 'Vedha Shakthi', regId: 'B28XXXX', chits: 3 },
    { id: 'ananya', name: 'Ananya Rao', regId: 'B28042', chits: 2 },
    { id: 'kabir', name: 'Kabir Mehta', regId: 'B28089', chits: 2 },
    { id: 'shruti', name: 'Shruti Nair', regId: 'B28115', chits: 1 }
  ],
  luckyDipWinner: null,
  activeViewer: 'vedha',
  cart: { 'dominos-peri': 1 },
  appliedCoupon: null
};

// ============================================================================
// ORIGINAL V1 FONTS & ANIMATION KEYFRAMES
// ============================================================================
const StyleInjector = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .font-handwriting {
      font-family: 'Caveat', cursive;
    }
    .phone-scroll::-webkit-scrollbar {
      width: 4px;
    }
    .phone-scroll::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.45);
      border-radius: 9999px;
    }
    .no-scrollbar::-webkit-scrollbar {
      display: none;
    }

    @keyframes popIn {
      0% { opacity: 0; transform: scale(0.93) translateY(8px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    .animate-pop-in {
      animation: popIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes arrowDash {
      0% { stroke-dashoffset: 160; }
      100% { stroke-dashoffset: 0; }
    }
    .animate-arrow-path {
      stroke-dasharray: 160;
      animation: arrowDash 1.1s ease-out forwards;
    }

    @keyframes giftShake {
      0%, 100% { transform: rotate(0deg) scale(1); }
      20% { transform: rotate(-10deg) scale(1.08); }
      40% { transform: rotate(10deg) scale(1.1); }
      60% { transform: rotate(-8deg) scale(1.08); }
      80% { transform: rotate(8deg) scale(1.06); }
    }
    .animate-gift-shake {
      animation: giftShake 0.85s ease-in-out infinite;
    }

    /* Full-Phone Gift Burst Sequence */
    @keyframes heroGiftRise {
      0% { transform: translateY(45px) scale(0.65); opacity: 0; }
      35% { transform: translateY(0) scale(1.04); opacity: 1; }
      55% { transform: rotate(-6deg) scale(1.06); }
      70% { transform: rotate(6deg) scale(1.08); }
      100% { transform: rotate(0deg) scale(1); opacity: 1; }
    }
    .animate-hero-gift {
      animation: heroGiftRise 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes heroLidLaunch {
      0%, 45% { transform: translate(0, 0) rotate(0deg); }
      100% { transform: translate(-28px, -44px) rotate(-22deg); }
    }
    .animate-hero-lid {
      animation: heroLidLaunch 1.25s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes streamerPop {
      0%, 45% { transform: scale(0.1); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }
    .animate-streamer-pop {
      animation: streamerPop 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes burstOrbit {
      0%, 45% { transform: translate(0, 0) scale(0.2) rotate(0deg); opacity: 0; }
      100% { transform: translate(var(--tx), var(--ty)) scale(1) rotate(var(--rot)); opacity: 1; }
    }
    .animate-burst-orbit {
      animation: burstOrbit 1.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    /* Slow & Clearly Visible Order Reward Trajectory */
    @keyframes flyToMeter {
      0% { transform: translate(0, 0) scale(0.85); opacity: 0; }
      15% { opacity: 1; transform: translate(-10px, -22px) scale(1.1); }
      75% { opacity: 1; transform: translate(-36px, 118px) scale(1.02); }
      100% { opacity: 0; transform: translate(-44px, 155px) scale(0.7); }
    }

    @keyframes flyToWallet {
      0% { transform: translate(0, 0) scale(0.85); opacity: 0; }
      15% { opacity: 1; transform: translate(14px, -24px) scale(1.1); }
      75% { opacity: 1; transform: translate(74px, 230px) scale(1.02); }
      100% { opacity: 0; transform: translate(88px, 280px) scale(0.7); }
    }

    /* V1 Lucky Dip Glass Bowl & Paper Chits Animations */
    @keyframes bowlShake {
      0%, 100% { transform: rotate(0deg) translateX(0); }
      15% { transform: rotate(-8deg) translateX(-7px); }
      30% { transform: rotate(8deg) translateX(7px); }
      45% { transform: rotate(-10deg) translateX(-8px); }
      60% { transform: rotate(10deg) translateX(8px); }
      75% { transform: rotate(-6deg) translateX(-5px); }
      90% { transform: rotate(6deg) translateX(5px); }
    }
    .animate-bowl-shake {
      animation: bowlShake 0.5s ease-in-out infinite;
    }

    @keyframes chitSwirl {
      0% { transform: translate(0, 0) rotate(0deg); }
      25% { transform: translate(12px, -16px) rotate(45deg); }
      50% { transform: translate(-14px, -24px) rotate(-60deg); }
      75% { transform: translate(10px, -10px) rotate(30deg); }
      100% { transform: translate(0, 0) rotate(0deg); }
    }
    .animate-chit-swirl {
      animation: chitSwirl 0.55s ease-in-out infinite;
    }

    @keyframes chitRiseUnfold {
      0% { transform: translateY(35px) scale(0.35) rotate(-15deg); opacity: 0; }
      45% { transform: translateY(-45px) scale(0.85) rotate(8deg); opacity: 1; }
      100% { transform: translateY(-12px) scale(1) rotate(0deg); opacity: 1; }
    }
    .animate-chit-unfold {
      animation: chitRiseUnfold 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }

    @keyframes confettiFall {
      0% { transform: translateY(-15px) rotate(0deg); opacity: 1; }
      100% { transform: translateY(240px) rotate(360deg); opacity: 0; }
    }
  `}</style>
);

// ============================================================================
// HELPER COMPONENTS
// ============================================================================
const CrownIcon = () => (
  <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current">
    <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z" />
  </svg>
);

const ConfettiBurst = ({ active }) => {
  if (!active) return null;
  const pieces = [
    { left: '12%', bg: '#FC8019', delay: '0s' },
    { left: '24%', bg: '#FACC15', delay: '0.12s' },
    { left: '36%', bg: '#38BDF8', delay: '0.05s' },
    { left: '48%', bg: '#F43F5E', delay: '0.18s' },
    { left: '60%', bg: '#4ADE80', delay: '0.08s' },
    { left: '72%', bg: '#FBBF24', delay: '0.22s' },
    { left: '84%', bg: '#A855F7', delay: '0.1s' },
    { left: '18%', bg: '#FB7185', delay: '0.28s' },
    { left: '66%', bg: '#FDE047', delay: '0.15s' }
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-20">
      {pieces.map((p, idx) => (
        <span
          key={idx}
          style={{
            left: p.left,
            top: '8%',
            backgroundColor: p.bg,
            animation: `confettiFall 1.8s ease-out ${p.delay} infinite`
          }}
          className="absolute w-2.5 h-2.5 rounded-xs shadow-xs"
        />
      ))}
    </div>
  );
};

const FoodPhoto = ({ src, fallback, alt, className }) => {
  const [imgSrc, setImgSrc] = useState(src);
  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (fallback && imgSrc !== fallback) {
          setImgSrc(fallback);
        }
      }}
      className={className}
    />
  );
};

// ============================================================================
// TREAT-O-METER COMPONENT (SMOOTH 90% -> 100% FILLING + 3D GIFT BOX AT END)
// ============================================================================
const TreatOMeter = ({
  points,
  stage1Unlocked,
  stage2Unlocked,
  stage3Unlocked,
  onSimulateBoost,
  onTriggerExplosion,
  highlighted
}) => {
  let stageLabel = 'STAGE 1 • UNLOCK CAMPUSWIGGY DAY';
  let stageMax = 25000;

  if (points > 50000) {
    stageLabel = 'STAGE 3 • MEGA CAMPUS CARNIVAL';
    stageMax = 120000;
  } else if (points > 25000) {
    stageLabel = 'STAGE 2 • SUPER POWER HOURS';
    stageMax = 50000;
  }

  const rawPct = (points / stageMax) * 100;
  const pct = Math.max(0, Math.min(100, Math.round(rawPct * 10) / 10));
  const isNearUnlock = points < 25000 && points >= 22500;
  const isMeterFull = pct >= 100;

  return (
    <div
      className={`rounded-3xl p-4 text-white relative overflow-hidden transition-all duration-500 shadow-lg border-2 ${
        highlighted
          ? 'border-yellow-300 ring-4 ring-orange-400/35'
          : 'border-amber-300/60'
      }`}
      style={{
        background: 'linear-gradient(135deg, #FC8019 0%, #F97316 52%, #EA580C 100%)'
      }}
    >
      {/* Clean Stacked Header — No Overflow */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xl font-black tracking-tight leading-none">
            <span className="text-white">Campu</span>
            <span className="text-yellow-200">
              <span className="text-2xl">S</span>wiggy
            </span>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs font-black text-yellow-200 whitespace-nowrap">
              {points.toLocaleString('en-IN')} / {stageMax.toLocaleString('en-IN')} pts
            </div>
          </div>
        </div>

        <div className="inline-flex items-center rounded-full bg-black/25 px-3 py-1 text-[9px] font-black uppercase tracking-wider text-amber-100 whitespace-nowrap">
          {stageLabel}
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <h3 className="text-base font-black tracking-tight leading-tight">
            Treat-O-Meter
          </h3>
          <div className="text-[10px] font-extrabold text-white/95 whitespace-nowrap">
            {points < 25000
              ? `${pct}% – JUST ONE PUSH AWAY!`
              : points === 25000
              ? '100% – 25,000 UNLOCKED!'
              : `${pct}% Complete`}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2.5">
        <div className="flex-1 h-7 rounded-full bg-[#7C2D12]/65 p-1 border-2 border-amber-200/75 shadow-inner relative overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #FDE047 0%, #FACC15 55%, #FFFFFF 100%)',
              boxShadow: '0 0 14px rgba(254, 240, 138, 0.85)'
            }}
          >
            <div className="w-full h-1/2 bg-white/40 rounded-full" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-950 drop-shadow-xs pointer-events-none">
            {pct}%
          </div>
        </div>

        <button
          onClick={() => {
            if (isMeterFull) onTriggerExplosion?.();
          }}
          title={
            isMeterFull
              ? 'Tap to preview 100% Gift Box Celebration'
              : 'Gift Box bursts only when the meter reaches 100%'
          }
          className={`w-12 h-12 rounded-2xl bg-gradient-to-b from-yellow-200 to-amber-400 border-2 border-white shadow-lg flex items-center justify-center shrink-0 relative ${
            isMeterFull ? 'cursor-pointer' : 'cursor-default'
          } ${isNearUnlock || points >= 25000 ? 'animate-gift-shake' : ''}`}
        >
          <svg viewBox="0 0 48 48" className="w-9 h-9">
            <rect x="8" y="20" width="32" height="22" rx="4" fill="#E11D48" />
            <rect x="21" y="20" width="6" height="22" fill="#FDE047" />
            <rect x="6" y="14" width="36" height="7" rx="2.5" fill="#F43F5E" />
            <rect x="21" y="14" width="6" height="7" fill="#FEF08A" />
            <path
              d="M 24 14 C 17 7, 11 11, 16 14 Z"
              fill="#FDE047"
              stroke="#CA8A04"
              strokeWidth="1"
            />
            <path
              d="M 24 14 C 31 7, 37 11, 32 14 Z"
              fill="#FDE047"
              stroke="#CA8A04"
              strokeWidth="1"
            />
          </svg>
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 text-[9px] font-extrabold text-amber-100">
        <div className="flex items-center gap-1.5">
          <span
            className={`px-1.5 py-0.5 rounded-md ${
              stage1Unlocked ? 'bg-emerald-500 text-white' : 'bg-black/25'
            }`}
          >
            {stage1Unlocked ? '✓ 25K' : '25K'}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded-md ${
              stage2Unlocked ? 'bg-emerald-500 text-white' : 'bg-black/25'
            }`}
          >
            {stage2Unlocked ? '✓ 50K' : '50K'}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded-md ${
              stage3Unlocked ? 'bg-emerald-500 text-white' : 'bg-black/25'
            }`}
          >
            {stage3Unlocked ? '✓ 1.2L' : '1.2L'}
          </span>
        </div>

        <button
          onClick={onSimulateBoost}
          className="px-2 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-black text-[9px] cursor-pointer transition"
        >
          + Simulate Campus Contribution
        </button>
      </div>

      <div className="mt-1.5 text-[9px] text-orange-100/85 font-semibold">
        Monthly campus challenge – resets at the beginning of every new campaign month.
      </div>
    </div>
  );
};

// ============================================================================
// FULL-PHONE GIFT BURST CELEBRATION OVERLAY (SCOPED INSIDE IPHONE SCREEN)
// ============================================================================
const GiftExplosionOverlay = ({ active, onOpenCampusDay, onOpenLuckyDip, onReplay, onClose }) => {
  if (!active) return null;

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center justify-center p-4 text-center overflow-hidden rounded-[42px]"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, rgba(252, 128, 25, 0.45) 0%, rgba(20, 9, 46, 0.92) 58%, rgba(8, 4, 20, 0.96) 100%)',
        backdropFilter: 'blur(5px)'
      }}
    >
      <ConfettiBurst active={active} />

      <div className="relative w-56 h-56 flex items-center justify-center animate-hero-gift pointer-events-none">
        <svg viewBox="0 0 240 240" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="heroRedBox" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF4B6E" />
              <stop offset="55%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
            <linearGradient id="heroGoldRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
          </defs>

          <circle cx="120" cy="135" r="85" fill="rgba(255, 214, 70, 0.24)" />

          <g className="animate-streamer-pop" style={{ transformOrigin: '120px 125px' }}>
            <path
              d="M 118 122 C 88 78, 52 72, 24 34"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M 122 122 C 156 76, 186 74, 218 32"
              fill="none"
              stroke="#FACC15"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M 120 120 C 102 68, 128 42, 150 12"
              fill="none"
              stroke="#4ADE80"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M 116 125 C 74 102, 42 114, 14 94"
              fill="none"
              stroke="#FB7185"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>

          <g
            className="animate-burst-orbit"
            style={{ '--tx': '-74px', '--ty': '-62px', '--rot': '-25deg' }}
          >
            <polygon
              points="120,104 124,113 134,114 126,120 129,130 120,124 111,130 114,120 106,114 116,113"
              fill="#FDE047"
            />
          </g>
          <g
            className="animate-burst-orbit"
            style={{ '--tx': '76px', '--ty': '-56px', '--rot': '30deg' }}
          >
            <circle cx="120" cy="116" r="11" fill="#FB7185" />
            <circle cx="117" cy="113" r="3.5" fill="#FFF1F2" opacity="0.75" />
          </g>
          <g
            className="animate-burst-orbit"
            style={{ '--tx': '12px', '--ty': '-88px', '--rot': '15deg' }}
          >
            <path
              d="M120 124 C120 124 106 114 106 105 C106 100 110 97 114 97 C117 97 119 99 120 101 C121 99 123 97 126 97 C130 97 134 100 134 105 C134 114 120 124 120 124 Z"
              fill="#F43F5E"
            />
          </g>
          <g
            className="animate-burst-orbit"
            style={{ '--tx': '82px', '--ty': '14px', '--rot': '45deg' }}
          >
            <polygon
              points="120,108 123,115 131,116 125,121 127,129 120,125 113,129 115,121 109,116 117,115"
              fill="#38BDF8"
            />
          </g>
          <g
            className="animate-burst-orbit"
            style={{ '--tx': '-82px', '--ty': '16px', '--rot': '-40deg' }}
          >
            <circle cx="120" cy="118" r="10" fill="#FACC15" />
          </g>

          <rect
            x="76"
            y="128"
            width="88"
            height="66"
            rx="12"
            fill="url(#heroRedBox)"
            stroke="#FFE4E6"
            strokeWidth="2"
          />
          <circle cx="94" cy="148" r="4" fill="#FDA4AF" opacity="0.65" />
          <circle cx="146" cy="152" r="4" fill="#FDA4AF" opacity="0.65" />
          <circle cx="98" cy="176" r="3.5" fill="#FDA4AF" opacity="0.55" />
          <circle cx="142" cy="174" r="3.5" fill="#FDA4AF" opacity="0.55" />

          <rect x="113" y="128" width="14" height="66" fill="url(#heroGoldRibbon)" />

          <g className="animate-hero-lid" style={{ transformOrigin: '120px 124px' }}>
            <path
              d="M 118 106 C 98 84, 78 96, 94 110 C 102 115, 112 111, 118 106 Z"
              fill="url(#heroGoldRibbon)"
              stroke="#FEF9C3"
              strokeWidth="1.5"
            />
            <path
              d="M 122 106 C 142 84, 162 96, 146 110 C 138 115, 128 111, 122 106 Z"
              fill="url(#heroGoldRibbon)"
              stroke="#FEF9C3"
              strokeWidth="1.5"
            />
            <circle cx="120" cy="106" r="6.5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
            <rect
              x="70"
              y="110"
              width="100"
              height="20"
              rx="7"
              fill="url(#heroRedBox)"
              stroke="#FFE4E6"
              strokeWidth="2"
            />
            <rect x="113" y="110" width="14" height="20" fill="url(#heroGoldRibbon)" />
          </g>
        </svg>
      </div>

      <div className="relative z-10 space-y-2 animate-pop-in px-2">
        <div className="inline-block bg-gradient-to-r from-[#FC8019] to-[#FFB800] text-slate-950 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
          25,000 POINTS UNLOCKED!
        </div>
        <h4 className="text-2xl font-black text-white leading-tight drop-shadow-md">
          🎉 CAMPUSWIGGY DAY IS LIVE!
        </h4>
        <p className="text-[11px] text-amber-100 font-semibold leading-snug">
          Live for the next 24 Hours! Free Delivery + Power Hour Coupons Unlocked for BITSoM!
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            onClick={onOpenLuckyDip}
            className="bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-[11px] font-black px-3.5 py-2 rounded-xl shadow-lg hover:brightness-110 cursor-pointer"
          >
            Time for Lucky Draw?
          </button>
          <button
            onClick={onOpenCampusDay}
            className="bg-gradient-to-r from-[#FC8019] to-[#FFB800] text-slate-950 text-[11px] font-black px-3.5 py-2 rounded-xl shadow-lg hover:brightness-105 cursor-pointer"
          >
            Claim Offers →
          </button>
          <button
            onClick={onReplay}
            className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold px-2.5 py-2 rounded-xl border border-white/30 cursor-pointer"
          >
            Replay
          </button>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 text-white/80 text-[11px] font-bold px-2.5 py-2 rounded-xl border border-white/20 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// REALISTIC 3D TRANSPARENT GLASS BOWL LUCKY DIP (V1 DESIGN + DINEOUT PRIZE)
// ============================================================================
const LuckyDipBowl = ({
  entries,
  winner,
  activeViewer,
  stage1Unlocked,
  onDrawWinner,
  onResetDraw
}) => {
  const [drawPhase, setDrawPhase] = useState('idle'); // 'idle' | 'shaking' | 'unfolding' | 'revealed'

  useEffect(() => {
    if (winner && drawPhase === 'idle') {
      setDrawPhase('revealed');
    }
    if (!winner) {
      setDrawPhase('idle');
    }
  }, [winner]);

  const handleDrawClick = () => {
    if (drawPhase === 'shaking' || drawPhase === 'unfolding') return;
    setDrawPhase('shaking');
    setTimeout(() => {
      setDrawPhase('unfolding');
    }, 1300);
    setTimeout(() => {
      onDrawWinner();
      setDrawPhase('revealed');
    }, 2200);
  };

  const totalChits = entries.reduce((sum, e) => sum + e.chits, 0);
  const viewerObj = entries.find((e) => e.id === activeViewer) || entries[1] || entries[0];
  const winnerName = typeof winner === 'string' ? winner : winner?.name;
  const isViewerWinner =
    winner &&
    (winner.id === activeViewer ||
      (winnerName && winnerName.toLowerCase().includes(activeViewer)));

  // 15 folded paper chits inside the glass bowl (exact v1 layout)
  const chitsLayout = [
    { x: 52, y: 122, rot: -18, color: '#FFFDF7' },
    { x: 84, y: 128, rot: 14, color: '#FEF3C7' },
    { x: 118, y: 125, rot: -10, color: '#FFFBEB' },
    { x: 148, y: 120, rot: 22, color: '#FFFDF7' },
    { x: 44, y: 104, rot: 25, color: '#FEF3C7' },
    { x: 74, y: 108, rot: -22, color: '#FFFFFF' },
    { x: 104, y: 106, rot: 12, color: '#FDE68A' },
    { x: 134, y: 109, rot: -15, color: '#FFFFFF' },
    { x: 158, y: 102, rot: 19, color: '#FEF3C7' },
    { x: 60, y: 89, rot: -12, color: '#FFFBEB' },
    { x: 92, y: 91, rot: 28, color: '#FFFFFF' },
    { x: 122, y: 88, rot: -24, color: '#FDE68A' },
    { x: 146, y: 92, rot: 10, color: '#FFFDF7' },
    { x: 82, y: 76, rot: -8, color: '#FEF3C7' },
    { x: 112, y: 75, rot: 16, color: '#FFFFFF' }
  ];

  return (
    <div className="p-4 pb-24 space-y-4 bg-gradient-to-b from-amber-50 via-orange-50/60 to-white min-h-full">
      {/* Header */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-100 text-[#D94E00] text-[10px] font-extrabold uppercase tracking-wider">
          <Ticket className="w-3 h-3" /> BITSoM College Draw
        </span>
        <h2 className="text-xl font-black text-slate-900 mt-1">CampuSwiggy Lucky Dip</h2>
        <p className="text-xs text-slate-600">
          Every order ≥ ₹400 drops <span className="font-bold text-[#FC8019]">1 folded chit</span> into your college bowl.
        </p>
      </div>

      {/* REALISTIC 3D TRANSPARENT GLASS BOWL STAGE (V1 DARK STAGE) */}
      <div className="relative bg-gradient-to-b from-slate-900 via-[#24124D] to-[#3B1A6E] rounded-3xl p-4 pt-5 pb-5 shadow-xl overflow-hidden text-white">
        <ConfettiBurst active={drawPhase === 'revealed' && isViewerWinner} />

        {/* Ambient stage spotlight */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-56 h-32 bg-amber-300/20 blur-2xl rounded-full" />

        {/* GLASS BOWL SVG */}
        <div
          className={`relative mx-auto w-[220px] h-[168px] flex items-center justify-center ${
            drawPhase === 'shaking' ? 'animate-bowl-shake' : ''
          }`}
        >
          <svg viewBox="0 0 220 170" className="w-full h-full overflow-visible">
            <defs>
              <radialGradient id="glassBody" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
                <stop offset="55%" stopColor="rgba(200,230,255,0.16)" />
                <stop offset="88%" stopColor="rgba(255,255,255,0.32)" />
                <stop offset="100%" stopColor="rgba(180,220,255,0.52)" />
              </radialGradient>
              <linearGradient id="glassRim" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
                <stop offset="50%" stopColor="rgba(200,235,255,0.4)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.9)" />
              </linearGradient>
              <filter id="chitShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#1E1B4B" floodOpacity="0.35" />
              </filter>
            </defs>

            <ellipse cx="110" cy="158" rx="68" ry="8" fill="rgba(0,0,0,0.45)" />

            <ellipse
              cx="110"
              cy="44"
              rx="64"
              ry="14"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="2"
            />

            <g filter="url(#chitShadow)">
              {chitsLayout.map((c, idx) => (
                <g
                  key={idx}
                  transform={`translate(${c.x}, ${c.y}) rotate(${c.rot})`}
                  className={drawPhase === 'shaking' ? 'animate-chit-swirl' : ''}
                  style={{ animationDelay: `${(idx % 5) * 0.07}s` }}
                >
                  <polygon points="-13,-7 11,-9 14,6 -10,8" fill={c.color} stroke="#E2E8F0" strokeWidth="0.8" />
                  <polyline points="-13,-7 0,0 11,-9" fill="none" stroke="#CBD5E1" strokeWidth="0.9" />
                  <line x1="-8" y1="2" x2="6" y2="1" stroke="#FC8019" strokeWidth="1.2" opacity="0.55" />
                </g>
              ))}
            </g>

            <path
              d="M 46 44 C 24 72, 26 136, 76 153 L 144 153 C 194 136, 196 72, 174 44 C 154 56, 66 56, 46 44 Z"
              fill="url(#glassBody)"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="2.2"
            />

            <path
              d="M 74 150 Q 110 158 146 150 L 142 156 Q 110 162 78 156 Z"
              fill="rgba(255,255,255,0.55)"
            />

            <path
              d="M 46 44 C 66 58, 154 58, 174 44"
              fill="none"
              stroke="url(#glassRim)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            <path
              d="M 48 62 C 37 86, 40 118, 62 138"
              fill="none"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M 56 68 C 49 88, 51 110, 66 126"
              fill="none"
              stroke="rgba(255,255,255,0.32)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          {/* RISING UNFOLDED WINNING CHIT OVERLAY */}
          {(drawPhase === 'unfolding' || drawPhase === 'revealed') && (
            <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
              <div className="animate-chit-unfold bg-gradient-to-br from-[#FFFDF5] via-[#FEF3C7] to-[#FDE68A] text-slate-900 px-5 py-3.5 rounded-2xl border-2 border-amber-400 shadow-2xl text-center min-w-[185px]">
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#D94E00] flex items-center justify-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  BITSoM Grand Winner
                </div>
                <div className="text-lg font-black text-slate-900 mt-0.5 tracking-tight">
                  🎉 {winnerName || 'RAHUL VERMA'}!
                </div>
                <div className="text-[10px] font-bold text-slate-600">
                  Reg ID: B28014 • 9 Chits
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Draw Button */}
        <div className="mt-3 text-center relative z-10">
          {drawPhase !== 'revealed' ? (
            <button
              onClick={handleDrawClick}
              disabled={drawPhase === 'shaking' || drawPhase === 'unfolding'}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FC8019] to-[#FFB800] text-slate-950 font-black text-sm shadow-lg hover:brightness-105 active:scale-98 transition cursor-pointer"
            >
              {drawPhase === 'shaking'
                ? 'Mixing Chits in Bowl...'
                : drawPhase === 'unfolding'
                ? 'Unfolding Winning Chit...'
                : '🎲 Draw BITSoM Winner'}
            </button>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs font-bold text-amber-200">
                1 Winner Drawn for BITSoM Campus
              </span>
              <button
                onClick={onResetDraw}
                className="text-[11px] font-bold underline text-white/80 hover:text-white cursor-pointer"
              >
                Re-draw
              </button>
            </div>
          )}
        </div>
      </div>

      {/* PERSONALIZED OUTCOME CARD (DINEOUT-ONLY PRIZE) */}
      {drawPhase === 'revealed' && (
        <div
          className={`rounded-2xl p-4 border-2 animate-pop-in ${
            isViewerWinner
              ? 'bg-gradient-to-br from-amber-100 to-yellow-50 border-amber-400'
              : 'bg-white border-orange-200 shadow-sm'
          }`}
        >
          {isViewerWinner ? (
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black uppercase">
                <CrownIcon /> You Won The Campus Jackpot!
              </div>
              <h3 className="text-base font-black text-slate-900">
                Congratulations, Rahul! 🎉
              </h3>
              <p className="text-xs text-slate-700 font-semibold">
                50% OFF up to ₹1,000 on participating campus partner restaurants (min order value applies),{' '}
                <span className="text-[#D94E00] font-black">Dineout only</span>.
              </p>
            </div>
          ) : (
            <div className="text-center space-y-1.5">
              <div className="text-xs font-extrabold text-slate-800">
                Viewing as <span className="text-[#FC8019]">{viewerObj.name}</span> ({viewerObj.chits} chits)
              </div>
              <h4 className="text-sm font-black text-slate-900">Didn't win this time?</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                It's okay! You still get to enjoy <span className="font-bold text-[#FC8019]">CampuSwiggy Day</span>.
                Free delivery and exclusive food offers await you! Better luck next time! 💛
              </p>
            </div>
          )}
        </div>
      )}

      {/* COLLEGE ENTRY POOL BREAKDOWN (NO PROBABILITY PERCENTAGES) */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold text-slate-800">
            BITSoM Bowl Entries ({totalChits} Chits)
          </span>
          <span className="text-[10px] font-bold text-[#FC8019]">1 Order ≥ ₹400 = 1 Entry</span>
        </div>
        <div className="space-y-1.5">
          {entries.map((entry) => {
            const isCurrent = entry.id === activeViewer;
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs ${
                  isCurrent ? 'bg-orange-50 border border-orange-200 font-bold' : 'bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-orange-500/15 text-[#D94E00] font-extrabold text-[10px] flex items-center justify-center">
                    {entry.name[0]}
                  </span>
                  <span className="text-slate-800">
                    {entry.name} {isCurrent && <span className="text-[10px] text-[#FC8019]">(You)</span>}
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 font-extrabold text-[10px]">
                  {entry.chits} {entry.chits === 1 ? 'entry' : 'entries'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// CAMPUSWIGGY DAY CELEBRATION, COUPONS & POWER HOURS SCREEN
// ============================================================================
const CampuSwiggyDay = ({
  stage1Unlocked,
  appliedCoupon,
  onSelectCoupon,
  onJumpToOrder
}) => {
  const [expandedCouponId, setExpandedCouponId] = useState(COUPONS[0].id);
  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 44 * 60 + 19);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 2 * 3600 + 44 * 60 + 19));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="p-3.5 space-y-3.5 bg-[#FFFDF9] min-h-full">
      <div className="rounded-3xl bg-gradient-to-br from-[#1E1035] via-[#2D1654] to-[#FC8019] p-4 text-white shadow-lg relative overflow-hidden">
        <div className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          <Sparkles className="w-3 h-3" />{' '}
          {stage1Unlocked ? 'LIVE FOR NEXT 24 HOURS' : 'UNLOCKED AT 25,000 PTS'}
        </div>
        <h3 className="text-lg font-black mt-1.5 leading-tight">
          🎉 CAMPUSWIGGY DAY IS LIVE!
        </h3>
        <p className="text-[11px] text-orange-100 mt-0.5">
          Live for 24 hours across BITSoM. Every verified student gets all-day Free Delivery + Power Hour coupons!
        </p>

        <div className="mt-3 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/25 p-2.5 flex items-center justify-between">
          <div>
            <div className="text-xs font-black text-amber-300">
              🚚 ALL-DAY FREE DELIVERY
            </div>
            <div className="text-[10px] text-white/90">
              Active for the entire 24-hour CampuSwiggy Day on eligible orders
            </div>
          </div>
          <span className="bg-emerald-400 text-slate-950 text-[10px] font-black px-2 py-1 rounded-lg">
            ACTIVE 24H
          </span>
        </div>
      </div>

      {/* Two Power Hour Windows */}
      <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-900">
            <Clock className="w-4 h-4 text-[#FC8019]" /> 2 POWER HOUR WINDOWS
          </div>
          <span className="font-mono text-xs font-black bg-slate-900 text-amber-300 px-2 py-0.5 rounded-md">
            {hrs}:{mins}:{secs}
          </span>
        </div>
        <p className="text-[10px] text-amber-900/80 font-medium">
          Exclusive partner coupons unlock inside these two 3-hour windows (1 coupon redemption per student):
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white border border-amber-200 p-2">
            <div className="text-[10px] font-bold text-orange-600">☀️ LUNCH WINDOW</div>
            <div className="text-xs font-black text-slate-900">12:00 PM – 3:00 PM</div>
            <div className="text-[9px] text-emerald-600 font-bold mt-0.5">● Coupons Unlocked</div>
          </div>
          <div className="rounded-xl bg-white border border-amber-200 p-2">
            <div className="text-[10px] font-bold text-purple-700">🌙 DINNER WINDOW</div>
            <div className="text-xs font-black text-slate-900">7:00 PM – 10:00 PM</div>
            <div className="text-[9px] text-orange-600 font-bold mt-0.5">● Coupons Unlocked</div>
          </div>
        </div>
      </div>

      {/* Interactive Power Hour Partner Coupons */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">
            Power Hour Partner Coupons
          </h4>
          <span className="text-[10px] font-bold text-slate-500">Min order varies • 1 per student</span>
        </div>

        {COUPONS.map((cp) => {
          const isSelected = appliedCoupon?.id === cp.id;
          const isExpanded = expandedCouponId === cp.id;
          return (
            <div
              key={cp.id}
              onClick={() => setExpandedCouponId(isExpanded ? null : cp.id)}
              className={`rounded-2xl overflow-hidden border transition cursor-pointer ${
                isSelected
                  ? 'border-emerald-500 ring-2 ring-emerald-400/40'
                  : 'border-slate-200 shadow-xs'
              }`}
            >
              <div className={`bg-gradient-to-r ${cp.color} p-3 text-white flex items-center justify-between`}>
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-white/90">
                    {cp.restaurant}
                  </div>
                  <div className="text-base font-black">{cp.headline}</div>
                  <div className="text-[10px] text-white/90">{cp.subtext}</div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCoupon(cp);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black shadow-sm cursor-pointer transition ${
                    isSelected
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-white text-slate-900 hover:bg-amber-50'
                  }`}
                >
                  {isSelected ? '✓ Applied' : 'Redeem'}
                </button>
              </div>
              {isExpanded && (
                <div className="bg-white px-3 py-2 text-[10px] text-slate-600 flex items-center justify-between border-t border-slate-100">
                  <span>{cp.terms}</span>
                  <span className="font-mono font-bold text-slate-800 ml-2 shrink-0">
                    {cp.code}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={onJumpToOrder}
        className="w-full py-2.5 rounded-2xl bg-slate-900 text-white font-black text-xs hover:bg-slate-800 transition cursor-pointer"
      >
        Order Partner Food Now →
      </button>
    </div>
  );
};

// ============================================================================
// INDIVIDUAL CAMPUS WALLET COMPONENT (EXACT V1 DESIGN)
// ============================================================================
const CampusWallet = ({
  studentName,
  balance,
  totalEarned,
  transactions,
  onRedeem
}) => {
  const [redeemFeedback, setRedeemFeedback] = useState(null);
  const [selectedService, setSelectedService] = useState('Swiggy Food');
  const [orderSpend, setOrderSpend] = useState(250);

  const handleRedeemCategory = (categoryName) => {
    setSelectedService(categoryName);
    if (orderSpend < 150) {
      setRedeemFeedback({
        ok: false,
        text: `Minimum ₹150 spend required to redeem Campus Wallet cashback (Entered spend: ₹${orderSpend}).`
      });
      return;
    }
    if (balance <= 0) {
      setRedeemFeedback({
        ok: false,
        text: `Your Campus Wallet balance is ₹0. Place an eligible order to earn 1% cashback!`
      });
      return;
    }
    const redeemAmt = Math.min(balance, orderSpend);
    onRedeem(categoryName, orderSpend, redeemAmt);
    setRedeemFeedback({
      ok: true,
      text: `Redeemed ₹${redeemAmt} from your Campus Wallet on ${categoryName} (Order spend: ₹${orderSpend})!`
    });
    setTimeout(() => setRedeemFeedback(null), 4000);
  };

  return (
    <div className="p-4 pb-24 space-y-4 bg-slate-50 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FC8019]">
            Personal Student Rewards
          </span>
          <h2 className="text-lg font-black text-slate-900">Campus Wallet</h2>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-orange-100 text-[#D94E00] text-[10px] font-extrabold">
          1% Auto-Cashback
        </span>
      </div>

      {/* Gleaming Orange-Gold Wallet Card */}
      <div
        className="rounded-3xl p-5 text-white relative overflow-hidden shadow-xl"
        style={{
          background: 'linear-gradient(135deg, #FC8019 0%, #F59E0B 55%, #B45309 100%)'
        }}
      >
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/15 blur-xl" />
        <div className="flex items-center justify-between text-xs text-orange-100 font-semibold">
          <span>{studentName} • BITSoM</span>
          <Wallet className="w-4 h-4 text-yellow-200" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-black tracking-tight">₹{balance}</span>
          <span className="text-xs text-yellow-100 font-semibold">Available Balance</span>
        </div>
        <div className="mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between text-[11px]">
          <span className="text-orange-100">1% cashback on every eligible order</span>
          <span className="font-extrabold text-yellow-200">Total Earned: ₹{totalEarned}</span>
        </div>
      </div>

      {/* Redeem Across Swiggy Services */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
            Redeem Cashback Across
          </h3>
          <span className="text-[10px] font-bold text-slate-500">Min spend ₹150</span>
        </div>

        {/* Interactive Order Spend Preset Buttons (v1) */}
        <div className="bg-white rounded-2xl p-2.5 border border-slate-200 mb-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-600">Simulated Order Spend:</span>
          <div className="flex items-center gap-1.5">
            {[120, 150, 250, 500].map((amt) => (
              <button
                key={amt}
                onClick={() => {
                  setOrderSpend(amt);
                  setRedeemFeedback(null);
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer transition ${
                  orderSpend === amt
                    ? 'bg-[#FC8019] text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                ₹{amt}
              </button>
            ))}
          </div>
        </div>

        {redeemFeedback && (
          <div
            className={`mb-2.5 p-2.5 rounded-xl text-xs font-bold animate-pop-in ${
              redeemFeedback.ok
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-amber-100 text-amber-900 border border-amber-300'
            }`}
          >
            {redeemFeedback.text}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {[
            { name: 'Swiggy Food', icon: Utensils, accent: 'bg-orange-100 text-[#FC8019]' },
            { name: 'Instamart', icon: ShoppingBag, accent: 'bg-pink-100 text-pink-600' },
            { name: 'Dineout', icon: Store, accent: 'bg-purple-100 text-purple-700' }
          ].map((svc) => {
            const Icon = svc.icon;
            const isSelected = selectedService === svc.name;
            return (
              <button
                key={svc.name}
                onClick={() => handleRedeemCategory(svc.name)}
                className={`bg-white hover:bg-orange-50 active:scale-95 transition rounded-2xl p-3 border shadow-xs flex flex-col items-center text-center gap-1.5 cursor-pointer ${
                  isSelected ? 'border-[#FC8019] ring-2 ring-orange-200' : 'border-slate-200'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl ${svc.accent} flex items-center justify-center`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-extrabold text-slate-800">{svc.name}</span>
                <span className="text-[9px] font-bold text-[#FC8019]">Redeem →</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Cashback Transactions */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
        <h3 className="text-xs font-black text-slate-800 mb-2.5">Recent Wallet Activity</h3>
        <div className="space-y-2.5">
          {transactions.map((tx) => (
            <div key={tx.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2 last:border-none last:pb-0">
              <div>
                <div className="font-bold text-slate-800">{tx.title}</div>
                <div className="text-[10px] text-slate-400">{tx.date}</div>
              </div>
              <span
                className={`font-black ${
                  tx.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {tx.type === 'credit' ? `+₹${tx.amount}` : `-₹${tx.amount}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_STATE, ...JSON.parse(saved) };
      }
    } catch (e) {
      // Ignore storage errors
    }
    return INITIAL_STATE;
  });

  const [stageIndex, setStageIndex] = useState(0);
  const [phoneScreen, setPhoneScreen] = useState('intro');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  // Registration form state
  const [regName, setRegName] = useState(state.student.name);
  const [regEmail, setRegEmail] = useState(state.student.email);
  const [regId, setRegId] = useState(state.student.regId);
  const [emailVerified, setEmailVerified] = useState(true);
  const [idVerified, setIdVerified] = useState(true);
  const [gpsStatus, setGpsStatus] = useState(
    state.student.inGeofence ? 'verified' : 'outside'
  );

  // Order & Reward Trajectory Animation States
  const [lastOrderReceipt, setLastOrderReceipt] = useState(null);
  const [rewardTrajectory, setRewardTrajectory] = useState(null);
  const [walletToast, setWalletToast] = useState(null);
  const [showGiftExplosion, setShowGiftExplosion] = useState(false);
  const [addedCartToast, setAddedCartToast] = useState(null);

  // Swiggy Food MCP state (mock MENU_ITEMS retained as fallback)
  const [mcpConnected, setMcpConnected] = useState(false);
  const [mcpLoading, setMcpLoading] = useState(false);
  const [mcpError, setMcpError] = useState(null);
  const [mcpRestaurants, setMcpRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [mcpMenuItems, setMcpMenuItems] = useState([]);
  const [liveItemsById, setLiveItemsById] = useState({});

  const stage = WALKTHROUGH_STAGES[stageIndex];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore
    }
  }, [state]);

  // Check existing Swiggy MCP backend OAuth session on mount
  useEffect(() => {
    fetchSwiggyAuthStatus()
      .then((res) => setMcpConnected(Boolean(res.authenticated)))
      .catch(() => setMcpConnected(false));
  }, []);

  // Fetch live Swiggy restaurants when authenticated on Food home screen
  useEffect(() => {
    if (!mcpConnected || phoneScreen !== 'home' || selectedRestaurant) return;

    const categoryDefaults = {
      All: 'biryani',
      Offers: 'pizza',
      'Street Food': 'dosa',
      Gourmet: 'pasta',
      'Under ₹299': 'thali'
    };
    const effectiveQuery = searchQuery.trim() || categoryDefaults[selectedCategory] || 'biryani';

    let cancelled = false;
    const timer = setTimeout(async () => {
      setMcpLoading(true);
      setMcpError(null);
      try {
        const { restaurants, dishes } = await searchSwiggyRestaurants(effectiveQuery);
        if (cancelled) return;
        setMcpRestaurants(restaurants);
        if (dishes.length > 0) {
          setLiveItemsById((prev) => {
            const next = { ...prev };
            for (const d of dishes) next[d.id] = d;
            return next;
          });
        }
      } catch (err) {
        if (cancelled) return;
        if (err.needsAuth) {
          setMcpConnected(false);
        }
        setMcpError(err.message || 'Using demo menu fallback');
      } finally {
        if (!cancelled) setMcpLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mcpConnected, phoneScreen, searchQuery, selectedCategory, selectedRestaurant]);

  const handleConnectSwiggy = async () => {
    setMcpError(null);
    const ok = await openSwiggyAuthPopup();
    if (ok) {
      setMcpConnected(true);
      setSelectedRestaurant(null);
    }
  };

  const handleDisconnectSwiggy = async () => {
    await logoutSwiggy().catch(() => {});
    setMcpConnected(false);
    setMcpRestaurants([]);
    setSelectedRestaurant(null);
    setMcpMenuItems([]);
    setMcpError(null);
  };

  const handleOpenRestaurantMenu = async (restaurant) => {
    if (!restaurant?.restaurantId) return;
    setSelectedRestaurant(restaurant);
    setMcpLoading(true);
    setMcpError(null);
    try {
      const { items } = await fetchSwiggyMenu(restaurant);
      setMcpMenuItems(items);
      if (items.length > 0) {
        setLiveItemsById((prev) => {
          const next = { ...prev };
          for (const item of items) next[item.id] = item;
          return next;
        });
      }
    } catch (err) {
      if (err.needsAuth) {
        setMcpConnected(false);
        setSelectedRestaurant(null);
      }
      setMcpError(err.message || 'Could not load menu');
    } finally {
      setMcpLoading(false);
    }
  };

  // Synchronize Walkthrough Stage with Phone Screen
  const goToStage = (idx) => {
    const clamped = Math.max(0, Math.min(WALKTHROUGH_STAGES.length - 1, idx));
    setStageIndex(clamped);
    const target = WALKTHROUGH_STAGES[clamped];

    if (target.targetPhoneScreen === 'intro') {
      setShowGiftExplosion(false);
      setPhoneScreen('intro');
    } else if (target.targetPhoneScreen === 'register') {
      setShowGiftExplosion(false);
      setPhoneScreen('register');
    } else if (target.targetPhoneScreen === 'home') {
      setShowGiftExplosion(false);
      setPhoneScreen('home');
      if (clamped === 4) {
        setState((prev) => ({
          ...prev,
          student: { ...prev.student, isRegistered: true, inGeofence: true },
          meterPoints: prev.meterPoints < 24950 ? 24950 : prev.meterPoints
        }));
      }
      if (clamped === 5) {
        setState((prev) => ({
          ...prev,
          student: { ...prev.student, isRegistered: true, inGeofence: true },
          meterPoints: prev.meterPoints < 25000 ? 25000 : prev.meterPoints,
          stage1Unlocked: true
        }));
        setTimeout(() => {
          setShowGiftExplosion(true);
        }, 700);
      }
    } else if (target.targetPhoneScreen === 'cart') {
      setShowGiftExplosion(false);
      setState((prev) => ({
        ...prev,
        student: { ...prev.student, isRegistered: true, inGeofence: true },
        cart: Object.keys(prev.cart).length > 0 ? prev.cart : { 'dominos-peri': 1 }
      }));
      setPhoneScreen('cart');
    } else if (target.targetPhoneScreen === 'luckydip') {
      setShowGiftExplosion(false);
      setPhoneScreen('luckydip');
    } else if (target.targetPhoneScreen === 'campusday') {
      setShowGiftExplosion(false);
      setState((prev) => ({
        ...prev,
        meterPoints: prev.meterPoints < 25000 ? 25000 : prev.meterPoints,
        stage1Unlocked: true
      }));
      setPhoneScreen('campusday');
    } else if (target.targetPhoneScreen === 'wallet') {
      setShowGiftExplosion(false);
      setPhoneScreen('wallet');
    }
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleResetDemo = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // Ignore
    }
    setState(INITIAL_STATE);
    setRegName(INITIAL_STATE.student.name);
    setRegEmail(INITIAL_STATE.student.email);
    setRegId(INITIAL_STATE.student.regId);
    setEmailVerified(true);
    setIdVerified(true);
    setGpsStatus('verified');
    setLastOrderReceipt(null);
    setRewardTrajectory(null);
    setWalletToast(null);
    setShowGiftExplosion(false);
    setAddedCartToast(null);
    setStageIndex(0);
    setPhoneScreen('intro');
  };

  // Cart Calculations
  const cartEntries = useMemo(() => {
    return Object.entries(state.cart)
      .map(([id, qty]) => {
        const product = MENU_ITEMS.find((m) => m.id === id) || liveItemsById[id];
        return product && qty > 0 ? { ...product, qty } : null;
      })
      .filter(Boolean);
  }, [state.cart, liveItemsById]);

  const itemTotal = cartEntries.reduce((sum, item) => sum + item.price * item.qty, 0);

  const couponDiscount = useMemo(() => {
    if (!state.appliedCoupon || itemTotal < 499) return 0;
    const hasPartnerItem = cartEntries.some((i) => i.partner);
    if (!hasPartnerItem) return 0;
    return Math.min(200, Math.round(itemTotal * 0.6));
  }, [state.appliedCoupon, itemTotal, cartEntries]);

  const deliveryFee =
    state.stage1Unlocked && itemTotal >= 200 ? 0 : itemTotal > 0 ? 35 : 0;
  const payableTotal = Math.max(0, itemTotal - couponDiscount + deliveryFee);

  const updateCartQty = (id, delta) => {
    setState((prev) => {
      const nextQty = (prev.cart[id] || 0) + delta;
      const nextCart = { ...prev.cart };
      if (nextQty <= 0) {
        delete nextCart[id];
      } else {
        nextCart[id] = nextQty;
      }
      if (Object.keys(nextCart).length === 0) {
        setAddedCartToast(null);
      }
      return { ...prev, cart: nextCart };
    });

    if (delta > 0) {
      const product = MENU_ITEMS.find((m) => m.id === id) || liveItemsById[id];
      if (product) {
        setAddedCartToast({
          id: product.id,
          item: product.item,
          restaurant: product.restaurant,
          price: product.price,
          nonce: Date.now()
        });
      }
    }
  };

  // Complete Registration
  const handleCompleteRegistration = () => {
    const inside = gpsStatus === 'verified';
    setState((prev) => ({
      ...prev,
      student: {
        name: regName || 'Vedha Shakthi',
        email: regEmail || 'vedha@bitsom.edu.in',
        regId: regId || 'B28XXXX',
        college: 'BITSoM',
        inGeofence: inside,
        isRegistered: true
      }
    }));
    setPhoneScreen('home');
    if (stageIndex === 1) {
      setStageIndex(2);
    }
  };

  // Place Simulated Order with Dual Reward Motion (v1 cart pre-load preserved)
  const handlePlaceOrder = () => {
    if (itemTotal <= 0) return;

    const qualifiesForMeter = state.student.inGeofence && itemTotal >= 200;
    const qualifiesForLuckyDip = state.student.inGeofence && itemTotal >= 400;
    const earnedPoints = qualifiesForMeter ? Math.floor((itemTotal / 100) * 10) : 0;
    const earnedCashback = qualifiesForMeter ? Math.max(1, Math.round(itemTotal * 0.01)) : 0;

    const prevPoints = state.meterPoints;
    const nextPoints = prevPoints + earnedPoints;
    const crossed25k = prevPoints < 25000 && nextPoints >= 25000;
    const crossed50k = prevPoints < 50000 && nextPoints >= 50000;
    const crossed120k = prevPoints < 120000 && nextPoints >= 120000;

    setLastOrderReceipt({
      orderValue: itemTotal,
      paidValue: payableTotal,
      isEligible: qualifiesForMeter,
      luckyDipAdded: qualifiesForLuckyDip,
      inGeofence: state.student.inGeofence,
      earnedPoints,
      earnedCashback,
      prevPoints,
      nextPoints
    });

    setState((prev) => ({
      ...prev,
      student: { ...prev.student, isRegistered: true },
      meterPoints: nextPoints,
      stage1Unlocked: prev.stage1Unlocked || nextPoints >= 25000,
      stage2Unlocked: prev.stage2Unlocked || nextPoints >= 50000,
      stage3Unlocked: prev.stage3Unlocked || nextPoints >= 120000,
      walletBalance: prev.walletBalance + earnedCashback,
      totalCashbackEarned: prev.totalCashbackEarned + earnedCashback,
      walletTransactions: qualifiesForMeter
        ? [
            {
              id: `tx-${Date.now()}`,
              title: `CampuSwiggy Order (₹${itemTotal})`,
              amount: earnedCashback,
              type: 'credit',
              date: 'Just now'
            },
            ...prev.walletTransactions
          ]
        : prev.walletTransactions,
      luckyDipEntries: qualifiesForLuckyDip
        ? prev.luckyDipEntries.map((e) =>
            e.id === 'vedha' ? { ...e, chits: e.chits + 1 } : e
          )
        : prev.luckyDipEntries,
      cart: { 'dominos-peri': 1 } // Keeps fresh ₹500 Domino's Pizza pre-loaded (v1)
    }));

    setPhoneScreen('orderSuccess');

    if (qualifiesForMeter) {
      setRewardTrajectory({
        points: earnedPoints,
        cashback: earnedCashback
      });
      setWalletToast(`+₹${earnedCashback} added to your Campus Wallet!`);

      setTimeout(() => {
        setRewardTrajectory(null);
      }, 4200);

      setTimeout(() => {
        setWalletToast(null);
      }, 6500);

      if (crossed25k || crossed50k || crossed120k) {
        setTimeout(() => {
          setPhoneScreen('home');
          setShowGiftExplosion(true);
        }, 2800);
      }
    }
  };

  // Simulate Peer Campus Contribution
  const handleSimulateCampusContribution = () => {
    const boost =
      state.meterPoints < 25000 ? Math.min(850, 25000 - state.meterPoints) : 1200;
    const prevPoints = state.meterPoints;
    const nextPoints = prevPoints + boost;
    const crossed25k = prevPoints < 25000 && nextPoints >= 25000;

    setState((prev) => ({
      ...prev,
      meterPoints: nextPoints,
      stage1Unlocked: prev.stage1Unlocked || nextPoints >= 25000,
      stage2Unlocked: prev.stage2Unlocked || nextPoints >= 50000,
      stage3Unlocked: prev.stage3Unlocked || nextPoints >= 120000,
      luckyDipEntries: prev.luckyDipEntries.map((e) =>
        e.id === 'rahul' ? { ...e, chits: e.chits + 1 } : e
      )
    }));

    if (crossed25k) {
      setTimeout(() => {
        setShowGiftExplosion(true);
      }, 750);
    }
  };

  // Lucky Dip Winner Draw (Rahul Verma)
  const handleDrawLuckyDip = () => {
    const rahul =
      state.luckyDipEntries.find((e) => e.id === 'rahul') || state.luckyDipEntries[0];
    setState((prev) => ({
      ...prev,
      luckyDipWinner: rahul
    }));
  };

  const filteredMenu = MENU_ITEMS.filter((item) => {
    if (vegOnly && !item.isVeg) return false;
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (
      searchQuery.trim() &&
      !item.restaurant.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !item.item.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !item.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const liveActiveList = useMemo(() => {
    if (!mcpConnected) return null;
    if (selectedRestaurant) {
      return mcpMenuItems.filter((item) => {
        if (vegOnly && !item.isVeg) return false;
        if (
          searchQuery.trim() &&
          !item.item.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !item.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      });
    }
    if (mcpRestaurants.length > 0) {
      return mcpRestaurants.filter((r) => !vegOnly || r.isVeg);
    }
    return null;
  }, [mcpConnected, selectedRestaurant, mcpMenuItems, mcpRestaurants, vegOnly, searchQuery]);

  const displayedFoodList = liveActiveList !== null ? liveActiveList : filteredMenu;

  const cartCount = Object.values(state.cart).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen w-full bg-[#090616] text-white flex flex-col justify-between relative overflow-x-hidden select-none">
      <StyleInjector />

      {/* ====================================================================
          PLAIN DARK GRADIENT BACKGROUND
         ==================================================================== */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, #23143D 0%, #110A24 52%, #070411 100%)'
          }}
        />
      </div>

      {/* ====================================================================
          TOP PRESENTATION & WALKTHROUGH CONTROL BAR
         ==================================================================== */}
      <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-3 bg-[#0E0922]/85 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#EA580C] flex items-center justify-center shadow-md shadow-orange-500/30">
            <MapPin className="w-5 h-5 text-white fill-white/25" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-base tracking-tight text-white">
                CampuSwiggy
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-400/30">
                {stageIndex + 1} / {WALKTHROUGH_STAGES.length}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Order. Contribute. Unlock. Celebrate. • BITSoM Campus Edition
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 w-full min-[1750px]:w-auto min-[1750px]:flex-1 min-w-0">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full py-1">
            {WALKTHROUGH_STAGES.map((s, idx) => {
              const active = idx === stageIndex;
              const visited = idx < stageIndex;
              return (
                <button
                  key={s.step}
                  onClick={() => goToStage(idx)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#FC8019] text-white shadow-md shadow-orange-500/35'
                      : visited
                      ? 'bg-white/15 text-orange-200 hover:bg-white/20'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  {s.step} {s.shortTitle}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1 text-[11px]">
              <span className="text-slate-400 px-1.5 font-semibold">View as:</span>
              <button
                onClick={() => setState((p) => ({ ...p, activeViewer: 'vedha' }))}
                className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer transition ${
                  state.activeViewer === 'vedha'
                    ? 'bg-[#FC8019] text-white'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                Vedha
              </button>
              <button
                onClick={() => setState((p) => ({ ...p, activeViewer: 'rahul' }))}
                className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer transition ${
                  state.activeViewer === 'rahul'
                    ? 'bg-[#FC8019] text-white'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                Rahul (Winner)
              </button>
            </div>

            <button
              onClick={() => setReplayNonce((n) => n + 1)}
              title="Replay Stage Animation"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={handleToggleFullscreen}
              title="Toggle Fullscreen"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 transition cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={handleResetDemo}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/30 text-xs font-extrabold transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      </header>

      {/* ====================================================================
          MAIN COHESIVE STORYTELLING STAGE + IPHONE PRO MAX PROTOTYPE
         ==================================================================== */}
      <main className="relative z-20 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div
          key={`story-${stageIndex}-${replayNonce}`}
          className="lg:col-span-6 space-y-4 animate-pop-in"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FC8019]/25 to-amber-500/20 border border-orange-400/40 text-orange-300 text-xs font-black tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#FC8019]" />
            {stage.badge}
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-[1.15]">
            {stage.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            {stage.subtitle}
          </p>

          <div className="relative max-w-xl rounded-2xl bg-white/[0.07] backdrop-blur-md border border-amber-300/30 p-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-4 h-4 text-amber-300" />
              </div>
              <p className="font-handwriting text-xl sm:text-2xl text-amber-200 leading-snug">
                “{stage.handwrittenNote}”
              </p>
            </div>

            <svg
              viewBox="0 0 120 40"
              className="hidden lg:block absolute -right-24 top-1/2 -translate-y-1/2 w-24 h-10 text-[#FC8019]"
            >
              <path
                d="M 4 24 Q 58 4, 108 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className="animate-arrow-path"
              />
              <polygon points="116,22 103,14 105,26" fill="currentColor" />
            </svg>
          </div>

          {/* 3 Summary Cards — Shown ONLY on the first slide (stageIndex === 0) */}
          {stageIndex === 0 && (
            <div className="pt-1 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-extrabold text-amber-200 tracking-wide">
                Three ways to make the most of CampuSwiggy and unlock Campus Day!
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  onClick={() => {
                    setShowGiftExplosion(false);
                    setPhoneScreen('home');
                  }}
                  className="rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 p-3 cursor-pointer transition"
                >
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    THE CAMPUS TREAT-O-METER
                  </div>
                  <div className="text-xl font-black text-[#FC8019] mt-1">
                    {state.meterPoints.toLocaleString('en-IN')} pts
                  </div>
                  <p className="text-[11px] font-bold text-orange-100 mt-1 leading-snug">
                    Every eligible ₹100 spent = 10 points. Minimum order ₹200.
                  </p>
                </div>

                <div
                  onClick={() => {
                    setShowGiftExplosion(false);
                    setPhoneScreen('luckydip');
                  }}
                  className="rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 p-3 cursor-pointer transition"
                >
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    YOUR LUCKY DIP ENTRIES
                  </div>
                  <div className="text-xl font-black text-amber-400 mt-1">
                    {state.luckyDipEntries.reduce((s, e) => s + e.chits, 0)} Entries
                  </div>
                  <p className="text-[11px] font-bold text-orange-100 mt-1 leading-snug">
                    Every eligible order (₹400+) earns one entry. More orders, more entries!
                  </p>
                </div>

                <div
                  onClick={() => {
                    setShowGiftExplosion(false);
                    setPhoneScreen('wallet');
                  }}
                  className="rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 p-3 cursor-pointer transition"
                >
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    YOUR CAMPUS WALLET
                  </div>
                  <div className="text-xl font-black text-emerald-400 mt-1">
                    ₹{state.walletBalance}
                  </div>
                  <p className="text-[11px] font-bold text-orange-100 mt-1 leading-snug">
                    Earn 1% cashback on eligible orders. Redeem across Food, Instamart and Dineout.
                  </p>
                </div>
              </div>
            </div>
          )}

          {stageIndex === 8 && (
            <p className="text-base sm:text-lg text-amber-200 font-extrabold leading-relaxed max-w-xl">
              Campus Coins act as instant gratification, giving students immediate cashback on eligible orders while encouraging them to contribute to the collective Treat-O-Meter.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => goToStage(stageIndex - 1)}
              disabled={stageIndex === 0}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-white font-extrabold text-xs transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            <button
              onClick={() => goToStage(stageIndex + 1)}
              disabled={stageIndex === WALKTHROUGH_STAGES.length - 1}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FC8019] to-[#F97316] hover:brightness-105 disabled:opacity-40 text-white font-black text-xs shadow-lg shadow-orange-500/30 transition cursor-pointer"
            >
              Next ({stageIndex + 1}/{WALKTHROUGH_STAGES.length}){' '}
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleSimulateCampusContribution}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 font-extrabold text-xs transition cursor-pointer"
            >
              + Simulate Campus Order
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: IPHONE PRO MAX INTERACTIVE APPLICATION */}
        <div className="lg:col-span-6 flex justify-center items-center relative">
          <div className="relative w-[360px] sm:w-[385px] h-[750px] rounded-[54px] bg-gradient-to-b from-slate-700 via-slate-900 to-slate-800 p-[11px] shadow-[0_28px_80px_rgba(0,0,0,0.75)] border border-slate-600/70">
            <div className="relative w-full h-full rounded-[43px] bg-white text-slate-900 overflow-hidden flex flex-col">
              <div className="bg-[#1C1236] text-white px-6 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-bold shrink-0 z-30">
                <span>10:11</span>
                <div className="w-24 h-5 rounded-full bg-black flex items-center justify-end px-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-900/90" />
                </div>
                <div className="flex items-center gap-1">
                  <span>5G</span>
                  <div className="w-5 h-2.5 rounded-xs border border-white/60 p-0.5">
                    <div className="w-3/4 h-full bg-emerald-400 rounded-xs" />
                  </div>
                </div>
              </div>

              {walletToast && (
                <div className="absolute top-12 left-3 right-3 z-50 rounded-2xl bg-emerald-600 text-white px-3.5 py-2.5 shadow-xl border border-emerald-300 flex items-center justify-between animate-pop-in">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center">
                      ₹
                    </span>
                    <span className="text-xs font-black">{walletToast}</span>
                  </div>
                  <button
                    onClick={() => setWalletToast(null)}
                    className="text-white/80 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <GiftExplosionOverlay
                active={showGiftExplosion}
                onOpenCampusDay={() => {
                  setShowGiftExplosion(false);
                  setPhoneScreen('campusday');
                  setStageIndex(7);
                }}
                onOpenLuckyDip={() => {
                  setShowGiftExplosion(false);
                  setPhoneScreen('luckydip');
                  setStageIndex(6);
                }}
                onReplay={() => {
                  setShowGiftExplosion(false);
                  setTimeout(() => setShowGiftExplosion(true), 60);
                }}
                onClose={() => setShowGiftExplosion(false)}
              />

              <div className="flex-1 overflow-y-auto phone-scroll relative">
                {phoneScreen === 'intro' && (
                  <div className="h-full min-h-full bg-gradient-to-b from-[#1E1035] via-[#2B154E] to-[#FC8019] text-white p-5 flex items-center justify-center">
                    <h2 className="font-handwriting text-5xl font-bold tracking-wide text-center">
                      <span className="text-white">Campu</span>
                      <span className="text-[#FC8019]">
                        <span className="text-6xl">S</span>wiggy
                      </span>
                    </h2>
                  </div>
                )}

                {phoneScreen === 'register' && (
                  <div className="p-4 space-y-3.5 bg-[#FFFDF9] min-h-full">
                    <div className="text-center pt-1">
                      <div className="inline-flex items-center gap-1.5 text-[#FC8019] font-black text-lg">
                        <MapPin className="w-5 h-5" /> Swiggy
                      </div>
                      <h3 className="text-xl font-black text-slate-900 mt-0.5">
                        Join CampuSwiggy
                      </h3>
                      <p className="text-xs text-slate-500">
                        Unlock BITSoM campus rewards with your student ID
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="rounded-2xl bg-white border border-slate-200 p-2.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">
                          Student Name
                        </label>
                        <input
                          type="text"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          className="w-full text-xs font-extrabold text-slate-900 focus:outline-none mt-0.5"
                        />
                      </div>

                      <div className="rounded-2xl bg-white border border-slate-200 p-2.5 flex items-center justify-between">
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">
                            1. College Email Verification
                          </label>
                          <input
                            type="email"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            className="w-full text-xs font-extrabold text-slate-900 focus:outline-none mt-0.5"
                          />
                        </div>
                        <button
                          onClick={() => setEmailVerified(!emailVerified)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                            emailVerified
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {emailVerified ? '✓ Verified' : 'Verify'}
                        </button>
                      </div>

                      <div className="rounded-2xl bg-white border border-slate-200 p-2.5 flex items-center justify-between">
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">
                            2. Registration ID (BITSoM)
                          </label>
                          <input
                            type="text"
                            value={regId}
                            onChange={(e) => setRegId(e.target.value)}
                            className="w-full text-xs font-extrabold text-slate-900 focus:outline-none mt-0.5"
                          />
                        </div>
                        <button
                          onClick={() => setIdVerified(!idVerified)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                            idVerified
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {idVerified ? '✓ Verified' : 'Verify'}
                        </button>
                      </div>

                      <div
                        className={`rounded-2xl border p-3 transition ${
                          gpsStatus === 'verified'
                            ? 'bg-emerald-50/80 border-emerald-300'
                            : 'bg-rose-50 border-rose-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-slate-600">
                            3. Campus Geofence GPS
                          </span>
                          <button
                            onClick={() =>
                              setGpsStatus(gpsStatus === 'verified' ? 'outside' : 'verified')
                            }
                            className="text-[10px] font-extrabold underline text-[#FC8019] cursor-pointer"
                          >
                            {gpsStatus === 'verified'
                              ? 'Simulate Outside Campus'
                              : 'Simulate Inside BITSoM'}
                          </button>
                        </div>

                        <div className="mt-1.5 flex items-center gap-2">
                          {gpsStatus === 'verified' ? (
                            <>
                              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                              <div>
                                <div className="text-xs font-black text-emerald-900">
                                  Location verified – BITSoM Campus
                                </div>
                                <div className="text-[10px] text-emerald-700">
                                  Eligible for Treat-O-Meter, Lucky Dip & 1% Wallet
                                </div>
                              </div>
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                              <div>
                                <div className="text-xs font-black text-rose-900">
                                  Outside Campus Geofence
                                </div>
                                <div className="text-[10px] text-rose-700">
                                  Orders outside campus will NOT earn CampuSwiggy rewards
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleCompleteRegistration}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FC8019] to-[#F97316] text-white font-black text-sm shadow-lg shadow-orange-500/25 hover:brightness-105 transition cursor-pointer"
                    >
                      Join CampuSwiggy →
                    </button>
                  </div>
                )}

                {phoneScreen === 'home' && (
                  <div className="bg-slate-50 min-h-full pb-4">
                    <div className="bg-gradient-to-b from-[#1C1236] to-[#27184A] text-white px-3.5 pt-2 pb-3.5 rounded-b-3xl shadow-md space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div
                          onClick={() => setPhoneScreen('register')}
                          className="cursor-pointer"
                        >
                          <div className="flex items-center gap-1 text-xs font-black">
                            <MapPin className="w-3.5 h-3.5 text-[#FC8019]" />
                            <span>
                              {state.student.inGeofence
                                ? 'BITSoM Campus'
                                : 'Outside Campus (Off-Geofence)'}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-300 truncate max-w-[205px]">
                            BITS School of Management, Kalyan-Murbad Rd
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setPhoneScreen('wallet')}
                            className="px-2 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-black flex items-center gap-1 cursor-pointer"
                          >
                            <Wallet className="w-3 h-3" /> ₹{state.walletBalance}
                          </button>
                          <button
                            onClick={() => setPhoneScreen('register')}
                            className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
                          >
                            <User className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-extrabold">
                        {[
                          { label: 'Food', active: true, onClick: () => {} },
                          {
                            label: 'Instamart',
                            active: false,
                            onClick: () => setPhoneScreen('wallet')
                          },
                          {
                            label: 'Dineout',
                            active: false,
                            onClick: () => setPhoneScreen('wallet')
                          },
                          {
                            label: 'Campus Day',
                            active: false,
                            onClick: () => setPhoneScreen('campusday')
                          }
                        ].map((tab) => (
                          <button
                            key={tab.label}
                            onClick={tab.onClick}
                            className={`py-1.5 rounded-xl transition cursor-pointer ${
                              tab.active
                                ? 'bg-white text-[#1C1236] shadow-xs'
                                : 'bg-white/10 text-slate-200 hover:bg-white/15'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-white rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-slate-700">
                          <Search className="w-3.5 h-3.5 text-slate-400" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search pizza, biryani, dosa..."
                            className="w-full text-[11px] font-semibold focus:outline-none"
                          />
                          <Mic className="w-3.5 h-3.5 text-[#FC8019]" />
                        </div>

                        <button
                          onClick={() => setVegOnly(!vegOnly)}
                          className={`px-2 py-1.5 rounded-xl text-[9px] font-black border cursor-pointer transition ${
                            vegOnly
                              ? 'bg-emerald-500 text-white border-emerald-300'
                              : 'bg-white text-slate-700 border-white'
                          }`}
                        >
                          VEG
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                        {['All', 'Offers', 'Street Food', 'Gourmet', 'Under ₹299'].map(
                          (cat) => (
                            <button
                              key={cat}
                              onClick={() => setSelectedCategory(cat)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold shrink-0 cursor-pointer transition ${
                                selectedCategory === cat
                                  ? 'bg-[#FC8019] text-white'
                                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
                              }`}
                            >
                              {cat}
                            </button>
                          )
                        )}
                      </div>

                      <div className="rounded-2xl bg-gradient-to-r from-[#311A66] to-[#4C1D95] border border-amber-300/30 px-3 py-2 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-black text-amber-300 tracking-wide">
                            CAMPUS EXCLUSIVE DEALS
                          </div>
                          <div className="text-[10px] text-purple-100">
                            Order ₹200+ to power BITSoM’s Treat-O-Meter!
                          </div>
                        </div>
                        <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-1 rounded-lg shrink-0">
                          ₹100 = 10 PTS
                        </span>
                      </div>
                    </div>

                    <div className="px-3 pt-3">
                      <TreatOMeter
                        points={state.meterPoints}
                        stage1Unlocked={state.stage1Unlocked}
                        stage2Unlocked={state.stage2Unlocked}
                        stage3Unlocked={state.stage3Unlocked}
                        onSimulateBoost={handleSimulateCampusContribution}
                        onTriggerExplosion={() => setShowGiftExplosion(true)}
                        highlighted={stageIndex === 2 || stageIndex === 4}
                      />
                    </div>

                    <div className="px-3 pt-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-black text-slate-900 truncate">
                          {mcpConnected && selectedRestaurant
                            ? `${selectedRestaurant.restaurantName || selectedRestaurant.restaurant} (${displayedFoodList.length})`
                            : mcpConnected && liveActiveList !== null
                            ? `Swiggy Food Near Campus (${displayedFoodList.length})`
                            : `Popular on BITSoM Campus (${displayedFoodList.length})`}
                        </h4>
                        {mcpConnected ? (
                          <button
                            onClick={handleDisconnectSwiggy}
                            className="text-[10px] font-bold text-emerald-700 hover:text-rose-600 shrink-0 cursor-pointer"
                          >
                            {mcpLoading ? 'Syncing Swiggy...' : 'Swiggy Live • Disconnect'}
                          </button>
                        ) : (
                          <button
                            onClick={handleConnectSwiggy}
                            className="text-[10px] font-bold text-[#FC8019] hover:underline shrink-0 cursor-pointer"
                          >
                            Connect Swiggy MCP
                          </button>
                        )}
                      </div>

                      {mcpConnected && selectedRestaurant && (
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => {
                              setSelectedRestaurant(null);
                              setMcpMenuItems([]);
                            }}
                            className="text-[11px] font-extrabold text-[#FC8019] flex items-center gap-1 cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" /> Back to restaurants
                          </button>
                          <span className="text-[10px] font-semibold text-slate-500">
                            {selectedRestaurant.time}
                          </span>
                        </div>
                      )}

                      {mcpError && (
                        <div className="text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
                          {mcpError} — showing fallback menu
                        </div>
                      )}

                      {displayedFoodList.map((item) => {
                        const qty = state.cart[item.id] || 0;
                        return (
                          <div
                            key={item.id}
                            onClick={() => {
                              if (item.isRestaurantCard) handleOpenRestaurantMenu(item);
                            }}
                            className={`rounded-2xl bg-white border border-slate-200/80 p-2.5 flex gap-3 shadow-xs hover:shadow-md transition ${
                              item.isRestaurantCard ? 'cursor-pointer' : ''
                            }`}
                          >
                            <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                              <FoodPhoto
                                src={item.image}
                                fallback={item.fallback}
                                alt={item.item}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute bottom-1 left-1 right-1 bg-black/75 text-amber-300 text-[8px] font-black px-1.5 py-0.5 rounded-md text-center truncate">
                                {item.offerTag}
                              </span>
                            </div>

                            <div className="flex-1 flex flex-col justify-between min-w-0">
                              <div>
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-extrabold text-slate-500 truncate">
                                    {item.restaurant}
                                  </span>
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md shrink-0">
                                    <Star className="w-2.5 h-2.5 fill-emerald-600 text-emerald-600" />
                                    {item.rating}
                                  </span>
                                </div>
                                <h5 className="text-xs font-black text-slate-900 leading-snug truncate mt-0.5">
                                  {item.item}
                                </h5>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {item.cuisine} • {item.time}
                                </div>
                              </div>

                              <div className="flex items-center justify-between mt-1.5">
                                {item.isRestaurantCard ? (
                                  <>
                                    <span className="text-[10px] font-bold text-slate-600 truncate">
                                      {item.availabilityStatus === 'OPEN' ? 'Open now' : item.availabilityStatus}
                                    </span>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenRestaurantMenu(item);
                                      }}
                                      className="px-3 py-1 rounded-xl bg-orange-50 hover:bg-[#FC8019] text-[#FC8019] hover:text-white border border-orange-300 font-black text-[11px] transition cursor-pointer shrink-0"
                                    >
                                      Menu →
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <div>
                                      <span className="text-xs font-black text-slate-900">
                                        ₹{item.price}
                                      </span>
                                      {item.price >= 200 && (
                                        <span className="ml-1.5 text-[9px] font-extrabold text-[#FC8019]">
                                          +{Math.floor((item.price / 100) * 10)} pts
                                        </span>
                                      )}
                                    </div>

                                    {qty === 0 ? (
                                      <button
                                        onClick={() => updateCartQty(item.id, 1)}
                                        className="px-3 py-1 rounded-xl bg-orange-50 hover:bg-[#FC8019] text-[#FC8019] hover:text-white border border-orange-300 font-black text-[11px] transition cursor-pointer"
                                      >
                                        ADD +
                                      </button>
                                    ) : (
                                      <div className="flex items-center gap-2 bg-[#FC8019] text-white rounded-xl px-2 py-1 text-xs font-black">
                                        <button
                                          onClick={() => updateCartQty(item.id, -1)}
                                          className="cursor-pointer"
                                        >
                                          <Minus className="w-3 h-3" />
                                        </button>
                                        <span>{qty}</span>
                                        <button
                                          onClick={() => updateCartQty(item.id, 1)}
                                          className="cursor-pointer"
                                        >
                                          <Plus className="w-3 h-3" />
                                        </button>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {phoneScreen === 'cart' && (
                  <div className="p-3.5 space-y-3 bg-[#FFFDF9] min-h-full">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setPhoneScreen('home')}
                        className="text-xs font-extrabold text-slate-600 flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" /> Your Cart
                      </button>
                      <span className="text-[10px] font-black text-[#FC8019] bg-orange-50 px-2 py-0.5 rounded-full">
                        {state.student.inGeofence
                          ? '📍 BITSoM Verified'
                          : '⚠️ Outside Geofence'}
                      </span>
                    </div>

                    {cartEntries.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-2">
                        <p className="text-xs font-bold text-slate-600">
                          Your cart is empty. Add food worth ₹200+ for Treat-O-Meter points (₹400+ for Lucky Dip)!
                        </p>
                        <button
                          onClick={() => updateCartQty('dominos-peri', 1)}
                          className="px-4 py-2 rounded-xl bg-[#FC8019] text-white text-xs font-black cursor-pointer"
                        >
                          + Add ₹500 Peri Peri Pizza
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2.5">
                          {cartEntries.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-0 last:pb-0"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <FoodPhoto
                                  src={item.image}
                                  fallback={item.fallback}
                                  alt={item.item}
                                  className="w-11 h-11 rounded-xl object-cover shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-black text-slate-900 truncate">
                                    {item.item}
                                  </div>
                                  <div className="text-[10px] text-slate-500">
                                    {item.restaurant} • ₹{item.price}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-2 py-1 text-xs font-black text-[#FC8019]">
                                <button
                                  onClick={() => updateCartQty(item.id, -1)}
                                  className="cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span>{item.qty}</span>
                                <button
                                  onClick={() => updateCartQty(item.id, 1)}
                                  className="cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div
                          className={`rounded-2xl p-3 border ${
                            state.student.inGeofence && itemTotal >= 200
                              ? 'bg-gradient-to-r from-orange-50 to-amber-50 border-orange-300'
                              : 'bg-slate-100 border-slate-300'
                          }`}
                        >
                          {state.student.inGeofence && itemTotal >= 200 ? (
                            <div className="space-y-1">
                              <div className="text-xs font-black text-orange-900">
                                🎯 CampuSwiggy Rewards Unlocked on this Order:
                              </div>
                              <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-800">
                                <span>• Shared Treat-O-Meter:</span>
                                <span className="text-[#FC8019]">
                                  +{Math.floor((itemTotal / 100) * 10)} pts
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-800">
                                <span>• Campus Wallet (1%):</span>
                                <span className="text-emerald-600">
                                  +₹{Math.max(1, Math.round(itemTotal * 0.01))} cashback
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-800">
                                <span>• BITSoM Lucky Dip:</span>
                                <span className={itemTotal >= 400 ? 'text-purple-700' : 'text-slate-500'}>
                                  {itemTotal >= 400
                                    ? '+1 Paper Chit'
                                    : `Add ₹${400 - itemTotal} more`}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="text-[11px] font-bold text-slate-700">
                              {!state.student.inGeofence
                                ? '⚠️ You are outside BITSoM Campus geofence, so this order will not earn CampuSwiggy points.'
                                : `Add ₹${200 - itemTotal} more to hit the ₹200 minimum for Treat-O-Meter points (₹400+ for Lucky Dip)!`}
                            </div>
                          )}
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-1.5 text-xs">
                          <div className="flex justify-between text-slate-600">
                            <span>Item Total</span>
                            <span className="font-bold">₹{itemTotal}</span>
                          </div>
                          {couponDiscount > 0 && (
                            <div className="flex justify-between text-emerald-600 font-bold">
                              <span>Power Hour Coupon ({state.appliedCoupon.code})</span>
                              <span>-₹{couponDiscount}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-slate-600">
                            <span>Delivery Fee</span>
                            <span className="font-bold">
                              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                            </span>
                          </div>
                          <div className="pt-1.5 border-t border-slate-100 flex justify-between text-sm font-black text-slate-900">
                            <span>To Pay</span>
                            <span>₹{payableTotal}</span>
                          </div>
                        </div>

                        <button
                          onClick={handlePlaceOrder}
                          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FC8019] to-[#EA580C] text-white font-black text-sm shadow-lg shadow-orange-500/30 hover:brightness-105 transition cursor-pointer"
                        >
                          Place Order • ₹{payableTotal} →
                        </button>
                      </>
                    )}
                  </div>
                )}

                {phoneScreen === 'orderSuccess' && lastOrderReceipt && (
                  <div className="p-4 space-y-3.5 bg-[#FFFDF9] min-h-full relative overflow-hidden">
                    {rewardTrajectory && (
                      <>
                        <div
                          style={{ animation: 'flyToMeter 4.1s ease-in-out forwards' }}
                          className="pointer-events-none absolute top-28 left-8 z-40 px-3 py-1.5 rounded-full bg-[#FC8019] text-white font-black text-xs shadow-xl border-2 border-amber-200"
                        >
                          +{rewardTrajectory.points} Treat-O-Meter Pts!
                        </div>
                        <div
                          style={{ animation: 'flyToWallet 4.1s ease-in-out forwards' }}
                          className="pointer-events-none absolute top-28 right-8 z-40 px-3 py-1.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs shadow-xl border-2 border-white flex items-center gap-1"
                        >
                          <span className="w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] flex items-center justify-center">
                            ₹
                          </span>
                          +₹{rewardTrajectory.cashback} Wallet Coin!
                        </div>
                      </>
                    )}

                    <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-4 text-center shadow-lg animate-pop-in">
                      <CheckCircle2 className="w-10 h-10 mx-auto text-amber-200" />
                      <h3 className="text-lg font-black mt-1">ORDER SUCCESSFUL!</h3>
                      <div className="text-xs font-bold text-emerald-100">
                        ₹{lastOrderReceipt.orderValue} ORDER VALUE
                      </div>

                      {lastOrderReceipt.isEligible ? (
                        <div className="mt-3 grid grid-cols-2 gap-2 text-left">
                          <div className="rounded-2xl bg-black/20 p-2.5">
                            <div className="text-[10px] font-bold text-amber-200">
                              SHARED CAMPUS METER
                            </div>
                            <div className="text-sm font-black">
                              +{lastOrderReceipt.earnedPoints} POINTS
                            </div>
                          </div>
                          <div className="rounded-2xl bg-black/20 p-2.5">
                            <div className="text-[10px] font-bold text-amber-200">
                              PERSONAL WALLET (1%)
                            </div>
                            <div className="text-sm font-black">
                              +₹{lastOrderReceipt.earnedCashback} CASHBACK
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2 rounded-xl bg-black/20 p-2 text-[11px] font-semibold">
                          Order was outside geofence or under ₹200, so no CampuSwiggy points were added.
                        </div>
                      )}
                    </div>

                    <TreatOMeter
                      points={state.meterPoints}
                      stage1Unlocked={state.stage1Unlocked}
                      stage2Unlocked={state.stage2Unlocked}
                      stage3Unlocked={state.stage3Unlocked}
                      onSimulateBoost={handleSimulateCampusContribution}
                      onTriggerExplosion={() => setShowGiftExplosion(true)}
                      highlighted={true}
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setPhoneScreen('wallet')}
                        className="py-2.5 rounded-xl bg-emerald-600 text-white font-black text-xs cursor-pointer"
                      >
                        View Wallet (₹{state.walletBalance})
                      </button>
                      <button
                        onClick={() => setPhoneScreen('luckydip')}
                        className="py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs cursor-pointer"
                      >
                        Check Lucky Dip Bowl
                      </button>
                    </div>
                  </div>
                )}

                {phoneScreen === 'luckydip' && (
                  <LuckyDipBowl
                    entries={state.luckyDipEntries}
                    winner={state.luckyDipWinner}
                    activeViewer={state.activeViewer}
                    onDrawWinner={handleDrawLuckyDip}
                    onResetDraw={() =>
                      setState((prev) => ({ ...prev, luckyDipWinner: null }))
                    }
                    stage1Unlocked={state.stage1Unlocked}
                  />
                )}

                {phoneScreen === 'campusday' && (
                  <CampuSwiggyDay
                    stage1Unlocked={state.stage1Unlocked}
                    appliedCoupon={state.appliedCoupon}
                    onSelectCoupon={(cp) =>
                      setState((prev) => ({
                        ...prev,
                        appliedCoupon: prev.appliedCoupon?.id === cp.id ? null : cp
                      }))
                    }
                    onJumpToOrder={() => setPhoneScreen('home')}
                  />
                )}

                {phoneScreen === 'wallet' && (
                  <CampusWallet
                    studentName={state.student.name}
                    balance={state.walletBalance}
                    totalEarned={state.totalCashbackEarned}
                    transactions={state.walletTransactions}
                    onRedeem={(service, spend, used) =>
                      setState((prev) => ({
                        ...prev,
                        walletBalance: Math.max(0, prev.walletBalance - used),
                        walletTransactions: [
                          {
                            id: `tx-red-${Date.now()}`,
                            title: `Redeemed on ${service} (Spend ₹${spend})`,
                            amount: used,
                            type: 'debit',
                            date: 'Just now'
                          },
                          ...prev.walletTransactions
                        ]
                      }))
                    }
                  />
                )}
              </div>

              {phoneScreen === 'home' && addedCartToast && cartCount > 0 && (
                <div
                  key={addedCartToast.nonce}
                  onClick={() => {
                    setAddedCartToast(null);
                    setShowGiftExplosion(false);
                    setPhoneScreen('cart');
                  }}
                  className="bg-white rounded-t-2xl border-t border-slate-200/80 shadow-[0_-8px_24px_rgba(15,23,42,0.14)] px-3 pt-2.5 pb-2.5 shrink-0 z-30 cursor-pointer animate-pop-in"
                >
                  <div className="flex items-center gap-2.5 mb-2 px-0.5">
                    <span className="w-6 h-6 rounded-full bg-[#1BA672] text-white flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold text-slate-800 truncate">
                        {addedCartToast.price > 0
                          ? `'Item at ₹${addedCartToast.price}' added in your cart`
                          : `'${addedCartToast.item}' added in your cart`}
                      </div>
                      <div className="text-[10px] font-medium text-slate-600 truncate">
                        {couponDiscount > 0
                          ? `Saved ₹${couponDiscount} on your order!`
                          : `${addedCartToast.item}`}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#1BA672] hover:bg-[#179666] transition rounded-xl px-3.5 py-2 flex items-center justify-between text-white shadow-xs">
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold leading-tight">
                        {cartCount} {cartCount === 1 ? 'Item' : 'Items'} added
                      </div>
                      <div className="text-[10px] text-white/90 font-medium truncate">
                        {addedCartToast.restaurant}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 text-xs font-extrabold shrink-0">
                      <span>Checkout</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              )}

              <nav className="bg-white border-t border-slate-200 px-2 py-1.5 grid grid-cols-5 text-[10px] font-extrabold shrink-0 z-30">
                {[
                  { id: 'home', label: 'Food', icon: Utensils },
                  { id: 'luckydip', label: 'Lucky Dip', icon: Trophy },
                  { id: 'campusday', label: 'Offers', icon: Ticket },
                  { id: 'wallet', label: 'Wallet', icon: Wallet },
                  {
                    id: 'cart',
                    label: cartCount > 0 ? `Cart (${cartCount})` : 'Cart',
                    icon: ShoppingBag
                  }
                ].map((nav) => {
                  const Icon = nav.icon;
                  const isActive = phoneScreen === nav.id;
                  return (
                    <button
                      key={nav.id}
                      onClick={() => {
                        setShowGiftExplosion(false);
                        setPhoneScreen(nav.id);
                      }}
                      className={`flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer ${
                        isActive
                          ? 'text-[#FC8019] bg-orange-50'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-0.5" />
                      <span>{nav.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;