import type {
  BoardNode,
  CharacterDef,
  CollectionCard,
  CraftCategory,
  EventCard,
  EventKind,
  HandbookEntry,
  MapRegionDef,
  MissionCard,
  PlayerState,
  QuizCard,
  WrongPenaltyMode,
} from '../types/heritage';
import { CRAFTS_19 } from './crafts19';

export { CRAFTS_19 };

/* Sparkling 3D Festival Game Artwork */
export const HERITAGE_BANNER_IMAGE = '/src/assets/images/bling_title_hero_1798014733424.jpg';
export const DINH_COURTYARD_IMAGE = '/src/assets/images/bling_festival_stage_1798014735917.jpg';
export const SPARKLE_BG_IMAGE = DINH_COURTYARD_IMAGE;
export const STAGE_BG_IMAGE = DINH_COURTYARD_IMAGE;
export const VILLAGE_MAP_IMAGE = '/src/assets/images/map_mien_bac_1798017731291.jpg';
export const LOTUS_COIN_IMAGE = '/src/assets/images/photo_lotus_coin_1798013864318.jpg';

/* 4 Distinct Regional Vietnam Game Maps */
export const MAP_REGIONS: MapRegionDef[] = [
  {
    id: 'bac',
    name: 'Miền Bắc',
    shortName: 'Bắc',
    subtitle: 'Núi đá vôi · Đầm sen đồng bằng',
    image: '/src/assets/images/map_mien_bac_1798017731291.jpg',
    accentColor: '#10b981',
  },
  {
    id: 'tay',
    name: 'Miền Tây',
    shortName: 'Tây',
    subtitle: 'Sông nước · Rừng dừa & ghe xuồng',
    image: '/src/assets/images/map_mien_tay_1798017731146.jpg',
    accentColor: '#06b6d4',
  },
  {
    id: 'trung',
    name: 'Miền Trung',
    shortName: 'Trung',
    subtitle: 'Phố cổ đèn lồng · Vịnh biển xanh',
    image: '/src/assets/images/map_mien_trung_1798017731090.jpg',
    accentColor: '#f59e0b',
  },
  {
    id: 'nam',
    name: 'Miền Nam',
    shortName: 'Nam',
    subtitle: 'Hoa mai vàng · Hồ sen phương Nam',
    image: '/src/assets/images/map_mien_nam_1798017732074.jpg',
    accentColor: '#eab308',
  },
];

/* First-person craft workshop photographs (when landing on Làng Nghề tiles) */
export const CRAFT_WORKSHOP_IMAGES: Record<CraftCategory, string> = {
  gom: '/src/assets/images/photo_workshop_gom_1798013893537.jpg',
  lua: '/src/assets/images/photo_workshop_lua_1798013893700.jpg',
  tranh: '/src/assets/images/photo_workshop_tranh_1798013895509.jpg',
  dong: '/src/assets/images/photo_workshop_dong_1798013893170.jpg',
  non: '/src/assets/images/photo_workshop_non_1798013892513.jpg',
  maytre: '/src/assets/images/photo_workshop_maytre_1798013896148.jpg',
};

/* Macro studio craft product photographs (for Chợ Di Sản & Collection cards) */
export const CRAFT_PRODUCT_IMAGES: Record<CraftCategory, string> = {
  gom: '/src/assets/images/photo_prod_gom_1798013916102.jpg',
  lua: '/src/assets/images/photo_prod_lua_1798013916134.jpg',
  tranh: '/src/assets/images/photo_prod_tranh_1798013916738.jpg',
  dong: '/src/assets/images/photo_prod_dong_1798013919120.jpg',
  non: '/src/assets/images/photo_prod_non_1798013916403.jpg',
  maytre: '/src/assets/images/photo_prod_maytre_1798013917024.jpg',
};

/* First-person Event photographs (when landing on Ô ? Sự Kiện) */
export const EVENT_SCENE_IMAGES: Record<EventKind, string> = {
  festival: '/src/assets/images/photo_event_festival_clean_1798013919827.jpg',
  tour_group: '/src/assets/images/photo_event_tour_1798013916775.jpg',
  mountain_rain: '/src/assets/images/photo_event_rain_1798013893614.jpg',
  master_artisan: '/src/assets/images/photo_workshop_gom_1798013893537.jpg',
};

export const WORLD_WIDTH = 2000;
export const WORLD_HEIGHT = 1260;

export const QUIZ_TIME_OPTIONS = [10, 20, 30] as const;
export type QuizTimeOption = (typeof QUIZ_TIME_OPTIONS)[number];

export const CRAFT_META: Record<
  CraftCategory,
  { label: string; short: string; color: string; badgeBg: string; border: string }
> = {
  gom: {
    label: 'Gốm sứ & Sành',
    short: 'Gốm',
    color: '#0369A1',
    badgeBg: 'bg-sky-50 text-sky-900',
    border: 'border-sky-300',
  },
  lua: {
    label: 'Dệt, Thêu & Đàn',
    short: 'Dệt/Thêu',
    color: '#B91C1C',
    badgeBg: 'bg-red-50 text-red-900',
    border: 'border-red-300',
  },
  tranh: {
    label: 'Tranh, Sơn mài & Giấy',
    short: 'Mỹ thuật',
    color: '#B45309',
    badgeBg: 'bg-amber-50 text-amber-900',
    border: 'border-amber-300',
  },
  dong: {
    label: 'Đồng, Bạc, Rèn & Trống',
    short: 'Kim/Trống',
    color: '#9A3412',
    badgeBg: 'bg-orange-50 text-orange-900',
    border: 'border-orange-300',
  },
  non: {
    label: 'Nón, Hương & Tò he',
    short: 'Dân gian',
    color: '#166534',
    badgeBg: 'bg-emerald-50 text-emerald-900',
    border: 'border-emerald-300',
  },
  maytre: {
    label: 'Mây tre, Cói & Gỗ',
    short: 'Mộc/Đan',
    color: '#115E59',
    badgeBg: 'bg-teal-50 text-teal-900',
    border: 'border-teal-300',
  },
};

export const PENALTY_OPTIONS: { id: WrongPenaltyMode; label: string; desc: string }[] = [
  { id: 'lose_lotus', label: 'Trừ 1 Ấn Hoa Sen', desc: 'Nếu đang cầm ít nhất 1 Ấn' },
  { id: 'none', label: 'Không phạt', desc: 'Phù hợp gia đình và trẻ nhỏ' },
  { id: 'back_one', label: 'Lùi lại 1 ô', desc: 'Quay lại vị trí trước đó' },
  { id: 'skip_turn', label: 'Mất lượt kế tiếp', desc: 'Nghỉ 1 lượt tung xúc xắc' },
];

/** 19 diverse career characters requested by the user — each with unique 3D outfit & prop */
export const CHARACTERS: CharacterDef[] = [
  { id: 'an', name: 'Bác sĩ', role: 'Bác sĩ · Áo blouse trắng, ống nghe & túi y tế', hometown: 'Y tế', color: '#14B8A6', ringClass: 'ring-teal-400', bgTint: 'bg-teal-500/20', avatar: '/src/assets/images/fig_an_potter_1798014737516.jpg' },
  { id: 'binh', name: 'Điều dưỡng viên', role: 'Điều dưỡng viên · Đồng phục xanh & mũ chữ thập đỏ', hometown: 'Chăm sóc', color: '#38BDF8', ringClass: 'ring-sky-400', bgTint: 'bg-sky-500/20', avatar: '/src/assets/images/fig_binh_silk_1798014737564.jpg' },
  { id: 'chi', name: 'Dược sĩ', role: 'Dược sĩ · Áo khoác xanh ngọc & lọ dược phẩm', hometown: 'Dược phẩm', color: '#10B981', ringClass: 'ring-emerald-400', bgTint: 'bg-emerald-500/20', avatar: '/src/assets/images/fig_chi_painter_1798014737241.jpg' },
  { id: 'dung', name: 'Giáo viên', role: 'Giáo viên · Áo blazer hồng, chồng sách & táo đỏ', hometown: 'Giáo dục', color: '#FB7185', ringClass: 'ring-rose-400', bgTint: 'bg-rose-500/20', avatar: '/src/assets/images/fig_dung_explorer_1798014738007.jpg' },
  { id: 'khaiminh', name: 'Giảng viên', role: 'Giảng viên · Vest xanh navy & cuộn bằng tốt nghiệp', hometown: 'Đại học', color: '#6366F1', ringClass: 'ring-indigo-400', bgTint: 'bg-indigo-500/20', avatar: '/src/assets/images/fig_daibai_1798015077940.jpg' },
  { id: 'mailinh', name: 'Lập trình viên', role: 'Lập trình viên · Hoodie tím, tai nghe & laptop phát sáng', hometown: 'Công nghệ', color: '#8B5CF6', ringClass: 'ring-violet-400', bgTint: 'bg-violet-500/20', avatar: '/src/assets/images/fig_chuong_1798015077836.jpg' },
  { id: 'tuankiet', name: 'Kỹ sư cơ khí', role: 'Kỹ sư cơ khí · Quần yếm xanh, kính bảo hộ & bánh răng', hometown: 'Cơ khí', color: '#3B82F6', ringClass: 'ring-blue-400', bgTint: 'bg-blue-500/20', avatar: '/src/assets/images/fig_phuvinh_1798015077844.jpg' },
  { id: 'hungson', name: 'Kỹ sư xây dựng', role: 'Kỹ sư xây dựng · Áo phản quang, mũ cứng & bản vẽ', hometown: 'Công trình', color: '#F97316', ringClass: 'ring-orange-400', bgTint: 'bg-orange-500/20', avatar: '/src/assets/images/fig_thoha_1798015079264.jpg' },
  { id: 'ngocha', name: 'Kiến trúc sư', role: 'Kiến trúc sư · Măng tô be, mũ nồi & mô hình tòa nhà', hometown: 'Thiết kế', color: '#F59E0B', ringClass: 'ring-amber-400', bgTint: 'bg-amber-500/20', avatar: '/src/assets/images/fig_hathai_1798015077511.jpg' },
  { id: 'baolong', name: 'Kế toán', role: 'Kế toán · Gile xám, cà vạt đỏ & máy tính tiền vàng', hometown: 'Tài chính', color: '#94A3B8', ringClass: 'ring-slate-300', bgTint: 'bg-slate-400/20', avatar: '/src/assets/images/fig_dongxam_1798015078774.jpg' },
  { id: 'thanhthao', name: 'Luật sư', role: 'Luật sư · Áo choàng đen trang nghiêm & cân công lý', hometown: 'Pháp luật', color: '#EAB308', ringClass: 'ring-yellow-400', bgTint: 'bg-yellow-500/20', avatar: '/src/assets/images/fig_chuonngo_1798015080495.jpg' },
  { id: 'giahuy', name: 'Cảnh sát', role: 'Cảnh sát · Quân phục xanh, mũ kê-pi & khiên sao vàng', hometown: 'An ninh', color: '#22C55E', ringClass: 'ring-emerald-400', bgTint: 'bg-emerald-500/20', avatar: '/src/assets/images/fig_duongo_1798015079230.jpg' },
  { id: 'trongnghia', name: 'Lính cứu hỏa', role: 'Lính cứu hỏa · Đồ bảo hộ đỏ phản quang & bình chữa cháy', hometown: 'Cứu hộ', color: '#EF4444', ringClass: 'ring-red-400', bgTint: 'bg-red-500/20', avatar: '/src/assets/images/fig_dongky_1798015099900.jpg' },
  { id: 'khanhvy', name: 'Đầu bếp', role: 'Đầu bếp · Áo trắng hai hàng cúc, mũ cao & chảo trứng', hometown: 'Ẩm thực', color: '#FB923C', ringClass: 'ring-orange-400', bgTint: 'bg-orange-500/20', avatar: '/src/assets/images/fig_ngason_1798015103318.jpg' },
  { id: 'ngocdiep', name: 'Nhiếp ảnh gia', role: 'Nhiếp ảnh gia · Áo gile túi hộp & máy ảnh DSLR', hometown: 'Nghệ thuật', color: '#84CC16', ringClass: 'ring-lime-400', bgTint: 'bg-lime-500/20', avatar: '/src/assets/images/fig_quangphucau_1798015103293.jpg' },
  { id: 'phuonganh', name: 'Nhà thiết kế đồ họa', role: 'Nhà thiết kế đồ họa · Áo phối màu & bảng vẽ điện tử', hometown: 'Sáng tạo', color: '#EC4899', ringClass: 'ring-pink-400', bgTint: 'bg-pink-500/20', avatar: '/src/assets/images/fig_quatdong_1798015103813.jpg' },
  { id: 'ducthinh', name: 'Diễn viên', role: 'Diễn viên · Vest tím ánh kim, áo choàng & cúp ngôi sao', hometown: 'Sân khấu', color: '#C084FC', ringClass: 'ring-purple-400', bgTint: 'bg-purple-500/20', avatar: '/src/assets/images/fig_dasy_1798015102435.jpg' },
  { id: 'nhatnam', name: 'Nông dân', role: 'Nông dân · Áo bà ba, khăn rằn, nón lá & bó lúa vàng', hometown: 'Nông nghiệp', color: '#FACC15', ringClass: 'ring-yellow-400', bgTint: 'bg-yellow-500/20', avatar: '/src/assets/images/fig_daoxa_1798015103246.jpg' },
  { id: 'bebong', name: 'Thợ thủ công', role: 'Thợ thủ công · Tạp dề da cam & bình gốm vẽ tay', hometown: 'Làng nghề', color: '#EA580C', ringClass: 'ring-orange-400', bgTint: 'bg-orange-500/20', avatar: '/src/assets/images/fig_xuanla_1798015105104.jpg' },
];

/**
 * Spacious 2000×1260 living Vietnamese craft village graph containing:
 * - ALL 19 Traditional Craft Village Houses (V0..V18)
 * - 4 Corner Trạm Giao Thoa (O0, O3, O6, O9)
 * - 6 Ô ? Sự Kiện (O1, O2, O4, O7, O8, O10)
 */
export const BOARD_NODES: BoardNode[] = [
  // Outer road — Top
  { id: 'O0', label: 'Trạm Tây Bắc', sublabel: 'Giao thoa', type: 'hub', x: 205, y: 150, neighbors: ['O1', 'V17', 'V8'] },
  { id: 'O1', label: 'Sự kiện', sublabel: '?', type: 'event', x: 600, y: 150, neighbors: ['O0', 'V9'] },
  { id: 'V9', label: 'Chuôn Ngọ', sublabel: 'Khảm trai', type: 'village', category: 'tranh', craftId: 'chuon-ngo', x: 1000, y: 150, neighbors: ['O1', 'O2', 'V0'] },
  { id: 'O2', label: 'Sự kiện', sublabel: '?', type: 'event', x: 1400, y: 150, neighbors: ['V9', 'O3'] },
  { id: 'O3', label: 'Trạm Đông Bắc', sublabel: 'Giao thoa', type: 'hub', x: 1795, y: 150, neighbors: ['O2', 'V11', 'O4'] },

  // Outer road — Right
  { id: 'V11', label: 'Đồng Kỵ', sublabel: 'Điêu khắc gỗ', type: 'village', category: 'maytre', craftId: 'dong-ky', x: 1795, y: 390, neighbors: ['O3', 'V10'] },
  { id: 'V10', label: 'Dương Ổ', sublabel: 'Làm giấy dó', type: 'village', category: 'tranh', craftId: 'duong-o', x: 1795, y: 630, neighbors: ['V11', 'V12', 'V2'] },
  { id: 'V12', label: 'Nga Sơn', sublabel: 'Đan chiếu cói', type: 'village', category: 'maytre', craftId: 'nga-son', x: 1795, y: 870, neighbors: ['V10', 'O6'] },

  // Outer road — Bottom
  { id: 'O6', label: 'Trạm Đông Nam', sublabel: 'Giao thoa', type: 'hub', x: 1795, y: 1110, neighbors: ['V12', 'V13'] },
  { id: 'V13', label: 'Đọi Tam', sublabel: 'Làm trống', type: 'village', category: 'dong', craftId: 'doi-tam', x: 1530, y: 1110, neighbors: ['O6', 'O7'] },
  { id: 'O7', label: 'Sự kiện', sublabel: '?', type: 'event', x: 1265, y: 1110, neighbors: ['V13', 'V14'] },
  { id: 'V14', label: 'Quảng Phú Cầu', sublabel: 'Làm hương', type: 'village', category: 'non', craftId: 'quang-phu-cau', x: 1000, y: 1110, neighbors: ['O7', 'O8', 'V4'] },
  { id: 'O8', label: 'Sự kiện', sublabel: '?', type: 'event', x: 735, y: 1110, neighbors: ['V14', 'V15'] },
  { id: 'V15', label: 'Quất Động', sublabel: 'Thêu tay', type: 'village', category: 'lua', craftId: 'quat-dong', x: 470, y: 1110, neighbors: ['O8', 'O9'] },
  { id: 'O9', label: 'Trạm Tây Nam', sublabel: 'Giao thoa', type: 'hub', x: 205, y: 1110, neighbors: ['V15', 'V16'] },

  // Outer road — Left
  { id: 'V16', label: 'Đa Sỹ', sublabel: 'Rèn dao', type: 'village', category: 'dong', craftId: 'da-sy', x: 205, y: 870, neighbors: ['O9', 'O10'] },
  { id: 'O10', label: 'Sự kiện', sublabel: '?', type: 'event', x: 205, y: 630, neighbors: ['V16', 'V17', 'V6'] },
  { id: 'V17', label: 'Đào Xá', sublabel: 'Làm đàn', type: 'village', category: 'lua', craftId: 'dao-xa', x: 205, y: 390, neighbors: ['O10', 'O0'] },

  // Connectors
  { id: 'V8', label: 'Đồng Xâm', sublabel: 'Chạm bạc', type: 'village', category: 'dong', craftId: 'dong-xam', x: 480, y: 355, neighbors: ['O0', 'V7'] },
  { id: 'O4', label: 'Sự kiện', sublabel: '?', type: 'event', x: 1520, y: 355, neighbors: ['O3', 'V1'] },

  // Inner craft village ring framing the central jade lotus pond
  { id: 'V0', label: 'Bát Tràng', sublabel: 'Gốm sứ', type: 'village', category: 'gom', craftId: 'bat-trang', x: 1000, y: 365, neighbors: ['V9', 'V1', 'V7', 'V18'] },
  { id: 'V1', label: 'Vạn Phúc', sublabel: 'Dệt lụa', type: 'village', category: 'lua', craftId: 'van-phuc', x: 1275, y: 440, neighbors: ['V0', 'V2', 'O4'] },
  { id: 'V2', label: 'Đông Hồ', sublabel: 'Tranh dân gian', type: 'village', category: 'tranh', craftId: 'dong-ho', x: 1385, y: 630, neighbors: ['V1', 'V3', 'V10'] },
  { id: 'V3', label: 'Đại Bái', sublabel: 'Đúc đồng', type: 'village', category: 'dong', craftId: 'dai-bai', x: 1275, y: 820, neighbors: ['V2', 'V4'] },
  { id: 'V4', label: 'Nón Chuông', sublabel: 'Làm nón lá', type: 'village', category: 'non', craftId: 'non-chuong', x: 1000, y: 895, neighbors: ['V3', 'V5', 'V14', 'V18'] },
  { id: 'V5', label: 'Phú Vinh', sublabel: 'Mây tre đan', type: 'village', category: 'maytre', craftId: 'phu-vinh', x: 725, y: 820, neighbors: ['V4', 'V6'] },
  { id: 'V6', label: 'Thổ Hà', sublabel: 'Gốm sành', type: 'village', category: 'gom', craftId: 'tho-ha', x: 615, y: 630, neighbors: ['V5', 'V7', 'O10'] },
  { id: 'V7', label: 'Hạ Thái', sublabel: 'Sơn mài', type: 'village', category: 'tranh', craftId: 'ha-thai', x: 725, y: 440, neighbors: ['V6', 'V0', 'V8'] },

  // Center Lotus Pond Island
  { id: 'V18', label: 'Xuân La', sublabel: 'Làm tò he', type: 'village', category: 'non', craftId: 'xuan-la', x: 1000, y: 630, neighbors: ['V0', 'V4'] },
];

export const NODE_MAP: Record<string, BoardNode> = Object.fromEntries(
  BOARD_NODES.map((n) => [n.id, n]),
);

export const BOARD_EDGES: [BoardNode, BoardNode][] = (() => {
  const seen = new Set<string>();
  const edges: [BoardNode, BoardNode][] = [];
  for (const node of BOARD_NODES) {
    for (const nbId of node.neighbors) {
      const target = NODE_MAP[nbId];
      if (!target) continue;
      const key = [node.id, nbId].sort().join('--');
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([node, target]);
      }
    }
  }
  return edges;
})();

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** 38-card Collection Deck */
export function createCollectionDeck(): CollectionCard[] {
  const cards: CollectionCard[] = [];
  CRAFTS_19.forEach((craft) => {
    craft.treasures.forEach((name, idx) => {
      cards.push({
        uid: `col-${craft.id}-${idx}`,
        category: craft.category,
        craftId: craft.id,
        name,
        village: craft.village,
      });
    });
  });
  return shuffle(cards);
}

/** 12 Event Cards (4 distinct effects × 3) */
export function createEventDeck(): EventCard[] {
  const base: Omit<EventCard, 'uid'>[] = [
    {
      kind: 'festival',
      title: 'Mùa lễ hội',
      description: 'Sân đình rộn ràng tiếng trống hội xuân, du khách và dân làng đều nhận lộc đầu mùa.',
      effectText: 'Tất cả người chơi (kể cả bạn) đều nhận +1 Ấn Hoa Sen.',
    },
    {
      kind: 'tour_group',
      title: 'Đoàn khách tham quan',
      description: 'Bạn hòa vào đoàn du khách đi dọc đường gạch đỏ qua các xóm nghề.',
      effectText: 'Đi thêm 3 ô theo hướng tự chọn. Nếu trúng ô ? chỉ kích hoạt tối đa thêm 1 lá Sự Kiện.',
    },
    {
      kind: 'mountain_rain',
      title: 'Mưa rừng đèo cao',
      description: 'Con đường đèo mờ sương ngập nước mưa lớn khiến chuyến đi tạm dừng.',
      effectText: 'Mất lượt tiếp theo — trừ khi trả 1 Ấn Hoa Sen để thuê xe vượt đèo.',
    },
    {
      kind: 'master_artisan',
      title: 'Gặp nghệ nhân truyền nghề',
      description: 'Nghệ nhân cao niên quý mến tinh thần học hỏi nên tặng bạn một món quà thủ công tinh xảo.',
      effectText: 'Nhận miễn phí 1 Thẻ Bộ Sưu Tập đang mở ở Chợ Di Sản (lật bù lá mới).',
    },
  ];

  const deck: EventCard[] = [];
  for (let round = 0; round < 3; round += 1) {
    for (const item of base) {
      deck.push({
        uid: `ev-${round}-${item.kind}`,
        ...item,
      });
    }
  }
  return shuffle(deck);
}

/** 19 authentic Quiz Cards generated from the Northern craft villages */
export const QUIZ_POOL: QuizCard[] = CRAFTS_19.map((craft) => ({
  id: `q-${craft.id}`,
  category: craft.category,
  craftId: craft.id,
  village: craft.village,
  question: craft.quiz.question,
  options: craft.quiz.options,
  answerIndex: craft.quiz.answerIndex,
  explanation: craft.quiz.explanation,
}));

export function createQuizDeck(): QuizCard[] {
  return shuffle(QUIZ_POOL);
}

/** 19 rich Handbook Entries */
export const HANDBOOK_ENTRIES: HandbookEntry[] = CRAFTS_19.map((craft) => ({
  id: `h-${craft.id}`,
  craftId: craft.id,
  village: `${craft.order}. ${craft.village} — ${craft.name}`,
  category: craft.category,
  region: craft.region,
  signatureProduct: craft.signatureProduct,
  summary: craft.summary,
  facts: [...craft.facts],
}));

export const MISSION_POOL: MissionCard[] = [
  {
    id: 'm1',
    title: 'Đôi vật phẩm Gốm sứ',
    description: 'Sưu tầm đủ 2 thẻ thuộc nhóm Gốm sứ & Sành (Bát Tràng / Thổ Hà).',
    kind: 'pair_category',
    categories: ['gom'],
    targetCount: 2,
  },
  {
    id: 'm2',
    title: 'Sắc tơ & Tiếng đàn',
    description: 'Sưu tầm đủ 2 thẻ thuộc nhóm Dệt, Thêu & Đàn (Vạn Phúc, Quất Động, Đào Xá).',
    kind: 'pair_category',
    categories: ['lua'],
    targetCount: 2,
  },
  {
    id: 'm3',
    title: 'Nét vẽ & Sơn mài',
    description: 'Sưu tầm đủ 2 thẻ thuộc nhóm Tranh, Sơn mài & Giấy.',
    kind: 'pair_category',
    categories: ['tranh'],
    targetCount: 2,
  },
  {
    id: 'm4',
    title: 'Hòa âm kim khí',
    description: 'Sưu tầm đủ 2 thẻ thuộc nhóm Đồng, Bạc, Rèn & Trống.',
    kind: 'pair_category',
    categories: ['dong'],
    targetCount: 2,
  },
  {
    id: 'm5',
    title: 'Đa sắc làng nghề',
    description: 'Sở hữu ít nhất 3 Thẻ Bộ Sưu Tập thuộc 3 nhóm nghề khác nhau.',
    kind: 'three_distinct',
    targetCount: 3,
  },
  {
    id: 'm6',
    title: 'Giao duyên Gốm & Lụa',
    description: 'Sở hữu ít nhất 1 thẻ Gốm sứ & Sành và 1 thẻ Dệt, Thêu & Đàn.',
    kind: 'two_categories',
    categories: ['gom', 'lua'],
  },
  {
    id: 'm7',
    title: 'Tranh hội & Nón làng',
    description: 'Sở hữu ít nhất 1 thẻ nhóm Mỹ thuật và 1 thẻ nhóm Dân gian (Nón/Hương/Tò he).',
    kind: 'two_categories',
    categories: ['tranh', 'non'],
  },
  {
    id: 'm8',
    title: 'Kim khí & Mây xanh',
    description: 'Sở hữu ít nhất 1 thẻ nhóm Kim/Trống và 1 thẻ nhóm Mộc/Đan.',
    kind: 'two_categories',
    categories: ['dong', 'maytre'],
  },
  {
    id: 'm9',
    title: 'Nhà sưu tầm chăm chỉ',
    description: 'Sở hữu tổng cộng ít nhất 4 Thẻ Bộ Sưu Tập bất kỳ.',
    kind: 'four_total',
    targetCount: 4,
  },
  {
    id: 'm10',
    title: 'Túi đầy Ấn Hoa Sen',
    description: 'Nắm giữ ít nhất 5 Ấn Hoa Sen trong tay khi tới Bước 3.',
    kind: 'hold_lotus',
    targetCount: 5,
  },
];

export function createMissionDeck(): MissionCard[] {
  return shuffle(MISSION_POOL);
}

export function isMissionSatisfied(player: PlayerState, mission: MissionCard | null): boolean {
  if (!mission) return false;
  const counts: Record<CraftCategory, number> = {
    gom: 0,
    lua: 0,
    tranh: 0,
    dong: 0,
    non: 0,
    maytre: 0,
  };
  for (const card of player.collection) {
    counts[card.category] += 1;
  }

  switch (mission.kind) {
    case 'pair_category': {
      const cat = mission.categories?.[0];
      return cat ? counts[cat] >= (mission.targetCount ?? 2) : false;
    }
    case 'three_distinct': {
      const distinct = Object.values(counts).filter((c) => c > 0).length;
      return distinct >= (mission.targetCount ?? 3);
    }
    case 'two_categories': {
      const [a, b] = mission.categories ?? [];
      return !!a && !!b && counts[a] >= 1 && counts[b] >= 1;
    }
    case 'four_total':
      return player.collection.length >= (mission.targetCount ?? 4);
    case 'hold_lotus':
      return player.lotus >= (mission.targetCount ?? 5);
    default:
      return false;
  }
}

export function computeCollectionScore(collection: CollectionCard[]): {
  basePoints: number;
  comboBonus: number;
  total: number;
} {
  const counts: Record<CraftCategory, number> = {
    gom: 0,
    lua: 0,
    tranh: 0,
    dong: 0,
    non: 0,
    maytre: 0,
  };
  for (const c of collection) counts[c.category] += 1;
  const distinct = Object.values(counts).filter((n) => n > 0).length;
  const pairs = Object.values(counts).filter((n) => n >= 2).length;
  const basePoints = collection.length;
  const comboBonus = pairs + (distinct >= 4 ? 2 : distinct >= 3 ? 1 : 0);
  return { basePoints, comboBonus, total: basePoints + comboBonus };
}
