interface CraftHouseSvgProps {
  craftId?: string;
}

/** Unique miniature handcrafted SVG house/workshop for each of the 19 traditional Vietnamese crafts */
export function CraftHouseSvg({ craftId }: CraftHouseSvgProps) {
  switch (craftId) {
    case 'bat-trang': // Pottery kiln + blue-and-white porcelain vase
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-26" y="-2" width="42" height="25" rx="2" fill="#F5EBDC" stroke="#5C3A21" strokeWidth="1.8" />
          <path d="M12 23 L12 4 Q23 -10 33 6 L33 23 Z" fill="#B45309" stroke="#451A03" strokeWidth="1.6" />
          <path d="M18 23 L18 14 Q22 9 26 14 L26 23 Z" fill="#1C1917" />
          <circle cx="25" cy="-7" r="3.5" fill="rgba(255,255,255,0.72)" />
          <circle cx="30" cy="-14" r="4.5" fill="rgba(255,255,255,0.5)" />
          <path d="M-34 0 Q-5 -22 24 0 Z" fill="#1D4ED8" stroke="#172554" strokeWidth="1.8" />
          <rect x="-14" y="9" width="12" height="14" rx="1" fill="#7C2D12" />
          <ellipse cx="6" cy="14" rx="5" ry="6" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.4" />
          <rect x="3.5" y="6" width="5" height="3.5" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.1" />
        </g>
      );

    case 'van-phuc': // Flowing crimson & gold silk banners
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-26" y="-2" width="52" height="25" rx="2" fill="#FFF1F2" stroke="#881337" strokeWidth="1.8" />
          <path d="M-35 0 Q0 -23 35 0 Z" fill="#9F1239" stroke="#4C0519" strokeWidth="1.8" />
          <path d="M-18 0 L-18 20 Q-14 23 -10 19 L-10 0 Z" fill="#E11D48" />
          <path d="M-5 0 L-5 21 Q0 24 5 20 L5 0 Z" fill="#F59E0B" />
          <path d="M10 0 L10 19 Q14 22 18 18 L18 0 Z" fill="#F43F5E" />
        </g>
      );

    case 'dong-ho': // Folk woodblock painting scroll easel
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-26" y="-2" width="52" height="25" rx="2" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -23 34 0 Z" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
          <rect x="-13" y="3" width="26" height="17" rx="1" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.4" />
          <circle cx="-4" cy="11" r="4.5" fill="#DC2626" opacity="0.88" />
          <circle cx="5" cy="11" r="3.5" fill="#059669" opacity="0.88" />
          <circle cx="-19" cy="16" r="2.4" fill="#DC2626" />
          <circle cx="19" cy="16" r="2.4" fill="#F59E0B" />
        </g>
      );

    case 'dai-bai': // Bronze foundry & glowing cauldron
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-26" y="-2" width="52" height="25" rx="2" fill="#292524" stroke="#78350F" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -24 34 0 Z" fill="#9A3412" stroke="#431407" strokeWidth="1.8" />
          <path d="M-11 23 L-11 10 Q0 2 11 10 L11 23 Z" fill="#F59E0B" />
          <ellipse cx="0" cy="15" rx="8.5" ry="5.2" fill="#B45309" stroke="#FDE68A" strokeWidth="1.3" />
          <rect x="-5.5" y="19" width="2.2" height="4" fill="#78350F" />
          <rect x="3.3" y="19" width="2.2" height="4" fill="#78350F" />
        </g>
      );

    case 'non-chuong': // Giant iconic conical hat roof
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-24" y="2" width="48" height="21" rx="2" fill="#ECFDF5" stroke="#166534" strokeWidth="1.8" />
          <path d="M-38 4 L0 -25 L38 4 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="1.8" />
          <path d="M-26 -4 Q0 -1 26 -4" fill="none" stroke="#B45309" strokeWidth="1.2" />
          <path d="M-15 -13 Q0 -10 15 -13" fill="none" stroke="#B45309" strokeWidth="1.2" />
          <rect x="-7.5" y="10" width="15" height="13" rx="1" fill="#15803D" />
          <path d="M-20 4 Q-17 15 -13 19" fill="none" stroke="#E11D48" strokeWidth="2.2" />
        </g>
      );

    case 'phu-vinh': // Woven bamboo dome hut
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <path d="M-30 23 L-30 6 Q0 -28 30 6 L30 23 Z" fill="#D4A373" stroke="#582F0E" strokeWidth="1.8" />
          <path d="M-19 23 L-19 -3 M-6 23 L-6 -10 M6 23 L6 -10 M19 23 L19 -3" stroke="#7F4F24" strokeWidth="1.3" opacity="0.72" />
          <path d="M-28 6 H28 M-25 14 H25" stroke="#7F4F24" strokeWidth="1.3" opacity="0.72" />
          <path d="M-9.5 23 L-9.5 10 Q0 4 9.5 10 L9.5 23 Z" fill="#422006" />
        </g>
      );

    case 'tho-ha': // Terracotta jars flanking brick workshop
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-24" y="-2" width="48" height="25" rx="2" fill="#E7D3C5" stroke="#5C2D16" strokeWidth="1.8" />
          <path d="M-32 0 Q0 -22 32 0 Z" fill="#9A3412" stroke="#431407" strokeWidth="1.8" />
          <ellipse cx="-15" cy="17" rx="6.5" ry="6" fill="#7C2D12" stroke="#431407" strokeWidth="1.3" />
          <ellipse cx="15" cy="17" rx="6.5" ry="6" fill="#9A3412" stroke="#431407" strokeWidth="1.3" />
          <rect x="-5.5" y="9" width="11" height="14" fill="#431407" />
        </g>
      );

    case 'ha-thai': // Glossy crimson-gold lacquer pavilion
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-25" y="-2" width="50" height="25" rx="2" fill="#3B0A0A" stroke="#F59E0B" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -22 34 0 Z" fill="#7F1D1D" stroke="#FBBF24" strokeWidth="1.8" />
          <rect x="-12" y="4" width="24" height="16" rx="2" fill="#1C1917" stroke="#FBBF24" strokeWidth="1.2" />
          <circle cx="-4" cy="12" r="4" fill="#FDE68A" />
          <path d="M3 16 L8 7 L11 16 Z" fill="#EF4444" />
        </g>
      );

    case 'dong-xam': // Silver engraving hall with gleaming emblem
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-25" y="-2" width="50" height="25" rx="2" fill="#E2E8F0" stroke="#334155" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -22 34 0 Z" fill="#475569" stroke="#1E293B" strokeWidth="1.8" />
          <polygon points="0,3 9,12 0,21 -9,12" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.4" />
          <circle cx="0" cy="12" r="3" fill="#38BDF8" />
        </g>
      );

    case 'chuon-ngo': // Mother-of-pearl iridescent woodcraft shop
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-25" y="-2" width="50" height="25" rx="2" fill="#2E1A47" stroke="#C4B5FD" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -22 34 0 Z" fill="#4C1D95" stroke="#DDD6FE" strokeWidth="1.6" />
          <rect x="-12" y="4" width="24" height="16" rx="2" fill="#1E1B4B" stroke="#A78BFA" strokeWidth="1.2" />
          <path d="M-8 15 Q-2 5 4 15 Q7 9 9 15" fill="none" stroke="#67E8F9" strokeWidth="2" />
          <circle cx="0" cy="10" r="2.2" fill="#F9A8D4" />
        </g>
      );

    case 'duong-o': // Handmade dó paper drying racks
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-25" y="-2" width="50" height="25" rx="2" fill="#FFFBEB" stroke="#78350F" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -22 34 0 Z" fill="#A16207" stroke="#422006" strokeWidth="1.8" />
          <rect x="-19" y="5" width="11" height="15" rx="1" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1.2" />
          <rect x="-5" y="5" width="11" height="15" rx="1" fill="#FEF3C7" stroke="#CA8A04" strokeWidth="1.2" />
          <rect x="9" y="5" width="11" height="15" rx="1" fill="#FFFBEB" stroke="#CA8A04" strokeWidth="1.2" />
        </g>
      );

    case 'dong-ky': // Carved timber furniture pavilion
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-26" y="-2" width="52" height="25" rx="2" fill="#78350F" stroke="#451A03" strokeWidth="1.8" />
          <path d="M-36 0 Q0 -24 36 0 Z" fill="#92400E" stroke="#FDE68A" strokeWidth="1.5" />
          <rect x="-14" y="6" width="28" height="17" rx="1" fill="#451A03" />
          <path d="M-9 15 H9 M0 8 V21" stroke="#FBBF24" strokeWidth="2" />
        </g>
      );

    case 'nga-son': // Sedge mat weaving hut
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-25" y="-2" width="50" height="25" rx="2" fill="#ECFCCB" stroke="#365314" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -21 34 0 Z" fill="#4D7C0F" stroke="#1A2E05" strokeWidth="1.8" />
          {/* Striped woven sedge mat hanging */}
          <rect x="-16" y="4" width="32" height="16" rx="1" fill="#D9F99D" stroke="#3F6212" strokeWidth="1.2" />
          <line x1="-16" y1="8" x2="16" y2="8" stroke="#DC2626" strokeWidth="2" />
          <line x1="-16" y1="15" x2="16" y2="15" stroke="#DC2626" strokeWidth="2" />
        </g>
      );

    case 'doi-tam': // Iconic giant Đọi Tam festival drum
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-25" y="0" width="50" height="23" rx="2" fill="#FEE2E2" stroke="#7F1D1D" strokeWidth="1.8" />
          <path d="M-34 2 Q0 -20 34 2 Z" fill="#B91C1C" stroke="#450A0A" strokeWidth="1.8" />
          {/* Drum body */}
          <ellipse cx="0" cy="14" rx="12" ry="9" fill="#991B1B" stroke="#FDE047" strokeWidth="1.5" />
          <ellipse cx="0" cy="14" rx="7.5" ry="6" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.2" />
          <circle cx="0" cy="14" r="2.2" fill="#B91C1C" />
        </g>
      );

    case 'quang-phu-cau': // Blazing red incense stick bouquet yard
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-24" y="2" width="48" height="21" rx="2" fill="#FEF2F2" stroke="#991B1B" strokeWidth="1.6" />
          <path d="M-32 3 Q0 -18 32 3 Z" fill="#7F1D1D" stroke="#450A0A" strokeWidth="1.6" />
          {/* Blooming red incense bundles */}
          <circle cx="-11" cy="15" r="8" fill="#EF4444" stroke="#FDE047" strokeWidth="1.3" />
          <circle cx="11" cy="15" r="8" fill="#DC2626" stroke="#FDE047" strokeWidth="1.3" />
          <circle cx="0" cy="13" r="9.5" fill="#F43F5E" stroke="#FEF08A" strokeWidth="1.6" />
          <circle cx="0" cy="13" r="2.5" fill="#FEF08A" />
        </g>
      );

    case 'quat-dong': // Royal embroidery hoop pavilion
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-25" y="-2" width="50" height="25" rx="2" fill="#FCE7F3" stroke="#9D174D" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -21 34 0 Z" fill="#BE185D" stroke="#500724" strokeWidth="1.8" />
          {/* Round embroidery hoop */}
          <circle cx="0" cy="12" r="9" fill="#FFF1F2" stroke="#D97706" strokeWidth="2.5" />
          <path d="M-4 14 Q0 6 4 14 Z" fill="#EC4899" />
          <circle cx="0" cy="10" r="2" fill="#FDE047" />
        </g>
      );

    case 'da-sy': // Blacksmith forge with anvil & glowing fire
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-26" y="-2" width="52" height="25" rx="2" fill="#334155" stroke="#0F172A" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -21 34 0 Z" fill="#1E293B" stroke="#020617" strokeWidth="1.8" />
          {/* Glowing forge ember */}
          <path d="M-12 22 L-12 10 Q0 2 12 10 L12 22 Z" fill="#F97316" />
          <path d="M-5 20 L0 10 L5 20 Z" fill="#FEF08A" />
          {/* Crossed forged knife silhouette */}
          <path d="M14 5 L22 13 L19 16 L11 8 Z" fill="#E2E8F0" />
        </g>
      );

    case 'dao-xa': // Musical instruments (Đàn Bầu / Đàn Tranh) pavilion
      return (
        <g transform="translate(0, -10)">
          <ellipse cx="0" cy="24" rx="38" ry="11" fill="rgba(0,0,0,0.3)" />
          <rect x="-25" y="-2" width="50" height="25" rx="2" fill="#E0F2FE" stroke="#075985" strokeWidth="1.8" />
          <path d="M-34 0 Q0 -22 34 0 Z" fill="#0369A1" stroke="#0C4A6E" strokeWidth="1.8" />
          {/* Traditional Đàn Bầu silhouette */}
          <rect x="-15" y="13" width="30" height="6" rx="2" fill="#78350F" />
          <path d="M-12 13 Q-14 4 -8 3" fill="none" stroke="#FDE047" strokeWidth="2" />
          <line x1="-10" y1="5" x2="12" y2="14" stroke="#F8FAFC" strokeWidth="1.2" />
          <circle cx="14" cy="7" r="2.2" fill="#F59E0B" />
        </g>
      );

    case 'xuan-la': // Colorful Tò He lotus pond island stall
    default:
      return (
        <g transform="translate(0, -12)">
          <ellipse cx="0" cy="26" rx="44" ry="13" fill="rgba(0,0,0,0.32)" />
          {/* Cozy pond island pad */}
          <ellipse cx="0" cy="21" rx="40" ry="12" fill="#15803D" stroke="#86EFAC" strokeWidth="1.6" />
          <rect x="-24" y="0" width="48" height="20" rx="3" fill="#FDF2F8" stroke="#BE185D" strokeWidth="1.8" />
          <path d="M-34 2 Q0 -22 34 2 Z" fill="#EC4899" stroke="#831843" strokeWidth="1.8" />
          {/* Colorful tò he figurines displayed */}
          <circle cx="-11" cy="11" r="4.2" fill="#F59E0B" />
          <circle cx="0" cy="9" r="4.8" fill="#EF4444" />
          <circle cx="11" cy="11" r="4.2" fill="#10B981" />
          <line x1="-11" y1="15" x2="-11" y2="21" stroke="#92400E" strokeWidth="1.6" />
          <line x1="0" y1="14" x2="0" y2="21" stroke="#92400E" strokeWidth="1.6" />
          <line x1="11" y1="15" x2="11" y2="21" stroke="#92400E" strokeWidth="1.6" />
        </g>
      );
  }
}
