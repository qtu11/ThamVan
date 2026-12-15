import 'server-only';
import type { Locale } from '@/lib/types';
import type { Topic } from '@/lib/journey';

type Tri = [string, string, string];

type CuratedPlaceFacts = {
  visitMinutes?: number;
  bestTime?: Tri;
  ticket?: Tri;
  hoursNote?: Tri;
  highlights?: [Tri, ...Tri[]];
  tips?: [Tri, ...Tri[]];
};

const pick = (tri: Tri, lang: Locale) => tri[lang === 'en' ? 1 : lang === 'zh' ? 2 : 0];

const CURATED_FACTS: Record<string, CuratedPlaceFacts> = {
  'HCM-0049': {
    visitMinutes: 50,
    bestTime: [
      '07:30–10:30 (thoáng, đủ gian hàng) hoặc sau 18:00 (khu ẩm thực quanh chợ)',
      '07:30–10:30 (less crowded, full stalls) or after 18:00 (evening street food nearby)',
      '07:30–10:30（摊位齐全较清静）或18:00后（周边夜市美食）',
    ],
    ticket: [
      'Vào cửa tự do',
      'Free entry',
      '免费入场',
    ],
    hoursNote: [
      'Gian hàng trong chợ thường mở 07:00–19:00; khu thực phẩm mở sớm từ 04:00',
      'Indoor stalls typically operate 07:00–19:00; fresh food opens earlier from 04:00',
      '室内摊位多为07:00–19:00，生鲜区自04:00起营业',
    ],
    highlights: [
      [
        'Tháp đồng hồ cửa Nam xây năm 1914 hướng ra quảng trường Quách Thị Trang & ga metro Bến Thành',
        '1914 South Gate clock tower facing Quach Thi Trang Square and Ben Thanh Metro Station',
        '1914年建成的南门钟楼，正对郭氏庄广场与滨城地铁站',
      ],
      [
        'Hơn 1.400 gian hàng chia 4 cổng Đông – Tây – Nam – Bắc (vải vóc, đặc sản, thủ công mỹ nghệ)',
        'Over 1,400 stalls across four gates covering textiles, regional specialties, and handicrafts',
        '东、西、南、北四门内设千余摊位，汇聚布料、特产与手工艺品',
      ],
      [
        'Khu ẩm thực trung tâm với bún riêu, bánh bèo, chè, gỏi cuốn và cà phê vợt truyền thống',
        'Central food court serving bun rieu, banh beo, che desserts, and traditional drip coffee',
        '中心美食区供应蟹膏米粉、传统甜品与西贡咖啡',
      ],
    ],
    tips: [
      [
        'Nên hỏi giá trước khi mua đồ lưu niệm hoặc đặc sản khô và giữ tư trang gọn khi đi lối hẹp.',
        'Confirm prices before buying souvenirs or dried goods and keep belongings secure in narrow aisles.',
        '购买纪念品或干货前先询价，在窄通道内保管好随身物品。',
      ],
      [
        'Xin phép chủ sạp trước khi chụp cận cảnh quầy hàng hoặc chân dung người bán.',
        'Ask stallholders for permission before taking close-up photos of stalls or people.',
        '近距离拍摄摊位或人物前请先征得摊主同意。',
      ],
    ],
  },
  'HCM-0041': {
    visitMinutes: 75,
    bestTime: [
      '08:00–10:30 buổi sáng khi ánh nắng đẹp và ít đoàn đông',
      '08:00–10:30 morning for softer light and fewer tour crowds',
      '上午08:00–10:30光线柔和且游人较少',
    ],
    ticket: [
      'Có vé tham quan tại cổng 135 Nam Kỳ Khởi Nghĩa (khoảng 20.000–80.000 đ tùy đối tượng)',
      'Ticketed at Gate 135 Nam Ky Khoi Nghia (approx. 20,000–80,000 VND depending on visitor category)',
      '135号大门购票入场（按人群约20,000–80,000越南盾）',
    ],
    hoursNote: [
      'Khuôn viên 07:00–18:00; tòa nhà chính & khu trưng bày đón khách khoảng 08:00–16:30',
      'Grounds open 07:00–18:00; main building and exhibits typically admit visitors 08:00–16:30',
      '园区07:00–18:00开放；主楼与展厅通常为08:00–16:30',
    ],
    highlights: [
      [
        'Kiến trúc hiện đại nhiệt đới của KTS Ngô Viết Thụ với hệ lam bê tông hình đốt trúc đặc trưng',
        'Tropical modernist architecture by Ngo Viet Thu featuring the signature bamboo-lattice facade',
        '建筑师吴曰树设计的热带现代主义建筑，标志性竹节形混凝土立面',
      ],
      [
        'Phòng Nội các, Phòng Khánh tiết, sân đỗ trực thăng và khu hầm chỉ huy dưới lòng đất',
        'Cabinet Room, Banquet Hall, rooftop helipad, and underground command bunker',
        '内阁会议室、宴会厅、楼顶直升机坪及地下指挥掩体',
      ],
    ],
    tips: [
      [
        'Quầy vé thường ngừng bán vào khoảng 15:30–16:00; nên dành ít nhất 60–75 phút.',
        'Ticket counters often close around 15:30–16:00; allow at least 60–75 minutes.',
        '售票处通常于15:30–16:00停止售票，建议预留60–75分钟。',
      ],
    ],
  },
  'HCM-0051': {
    visitMinutes: 30,
    bestTime: [
      '08:00–10:00 sáng hoặc 15:30–17:00 chiều để tránh giờ đoàn khách',
      '08:00–10:00 morning or 15:30–17:00 afternoon for quieter interior photos',
      '上午08:00–10:00或下午15:30–17:00人流较缓',
    ],
    ticket: [
      'Vào cửa miễn phí (vẫn phục vụ dịch vụ bưu chính)',
      'Free entry (active postal office)',
      '免费参观（仍正常提供邮政服务）',
    ],
    highlights: [
      [
        'Mái vòm thép uốn cong sảnh chính theo phong cách kiến trúc công cộng cuối thế kỷ 19',
        'Sweeping 19th-century wrought-iron vaulted ceiling over the central hall',
        '19世纪末风格的大型弧形铸铁穹顶大厅',
      ],
      [
        'Hai bản đồ lịch sử Sài Gòn & Nam Kỳ vẽ trên tường cùng hệ thống buồng điện thoại gỗ cổ',
        'Historic wall maps of Saigon and Southern Vietnam alongside vintage wooden phone booths',
        '墙面保留西贡及南圻历史地图与复古木制电话亭',
      ],
    ],
    tips: [
      [
        'Có thể mua bưu thiếp và gửi thư ngay tại quầy; không chụp ảnh cận giao dịch của khách khác.',
        'Postcards and stamps are available inside; avoid photographing other patrons’ postal transactions.',
        '可在柜台寄送明信片；拍照时请避开他人办理业务的画面。',
      ],
    ],
  },
  'HCM-0035': {
    visitMinutes: 80,
    bestTime: [
      '07:30–10:00 sáng khi không gian yên tĩnh',
      '07:30–10:00 morning when galleries are quieter',
      '上午07:30–10:00馆内较为安静',
    ],
    ticket: [
      'Có vé tham quan tại cổng (miễn/giảm cho đối tượng ưu tiên theo quy định)',
      'Ticketed entry at gate (concessions apply per museum policy)',
      '大门购票参观（按规定对特定人群提供减免）',
    ],
    hoursNote: [
      'Mở cửa 07:30–17:30 hằng ngày; quầy vé thường đóng lúc 17:00',
      'Open daily 07:30–17:30; ticket booth usually closes at 17:00',
      '每日07:30–17:30开放；售票窗口通常17:00关闭',
    ],
    highlights: [
      [
        'Sân trưng bày ngoài trời với máy bay, trực thăng, xe tăng và pháo từ giai đoạn chiến tranh',
        'Outdoor courtyard displaying historic aircraft, helicopters, tanks, and artillery',
        '户外展区陈列历史飞机、直升机、坦克与火炮实物',
      ],
      [
        'Các chuyên đề ảnh tư liệu quốc tế, Hồi ức và Chứng tích Chiến tranh qua nhiều tầng trưng bày',
        'Multi-floor documentary photography exhibitions including Requiem and thematic archives',
        '多层专题影像与文献档案展厅',
      ],
    ],
    tips: [
      [
        'Một số tư liệu hình ảnh chiến tranh có nội dung mạnh; cân nhắc trước khi đi cùng trẻ nhỏ.',
        'Several galleries depict graphic war history; consider visitor sensitivity when visiting with young children.',
        '部分展陈包含震撼性战争影像，带幼童参观请提前斟酌。',
      ],
    ],
  },
  'HCM-0038': {
    visitMinutes: 60,
    bestTime: [
      '08:00–10:30 sáng (lưu ý nghỉ Thứ Hai hằng tuần)',
      '08:00–10:30 morning (note: closed on Mondays)',
      '上午08:00–10:30（注意周一闭馆）',
    ],
    ticket: [
      'Có vé vào cổng theo quy định bảo tàng',
      'Ticketed entry per museum schedule',
      '按博物馆规定购票入馆',
    ],
    hoursNote: [
      'Thứ Ba – Chủ Nhật: 07:30–11:30 & 13:30–17:00 (Đóng cửa Thứ Hai)',
      'Tue–Sun: 07:30–11:30 & 13:30–17:00 (Closed Mondays)',
      '周二至周日 07:30–11:30、13:30–17:00（周一闭馆）',
    ],
    highlights: [
      [
        'Tòa nhà thương cảng xây năm 1863 mang cặp rồng uốn lượn đặc trưng trên nóc mái',
        '1863 port headquarters topped with its distinctive pair of roof dragons',
        '1863年建成的港口建筑，屋顶以双龙造型为显著特征',
      ],
      [
        'Vị trí ngắm hợp lưu sông Sài Gòn – kênh Bến Nghé ngay bên khuôn viên bảo tàng',
        'Riverside promenade overlooking the confluence of the Saigon River and Ben Nghe Canal',
        '紧邻西贡河与滨义涌交汇处的河畔景观',
      ],
    ],
  },
  'HCM-0048': {
    visitMinutes: 65,
    bestTime: [
      '09:00–11:30 sáng khi ánh sáng tự nhiên qua cửa sổ kính màu đẹp nhất',
      '09:00–11:30 morning for natural daylight through the stained-glass windows',
      '上午09:00–11:30自然光线透过彩绘玻璃窗效果最佳',
    ],
    ticket: [
      'Có vé tại cổng (khoảng 30.000–60.000 đ; ưu đãi học sinh/sinh viên)',
      'Ticketed at gate (approx. 30,000–60,000 VND; student concessions available)',
      '大门购票入馆（约30,000–60,000越南盾，学生享优惠）',
    ],
    highlights: [
      [
        'Biệt thự vàng ba tầng theo phong cách Beaux-Arts với cầu thang xoắn và thang máy gỗ cổ',
        'Three-story yellow Beaux-Arts mansion with sweeping staircases and vintage timber elevator',
        '三层鹅黄色美术学院派洋楼，保留旋转楼梯与复古木电梯',
      ],
      [
        'Bộ sưu tập tranh sơn mài, sơn dầu cận-hiện đại và cổ vật điêu khắc Óc Eo – Chăm Pa',
        'Collections of modern Vietnamese lacquerware, oil paintings, and Oc Eo–Champa stone sculptures',
        '馆藏越南近现代漆画、油画以及奥厄与占婆石雕文物',
      ],
    ],
  },
  'HCM-0066': {
    visitMinutes: 30,
    bestTime: [
      '17:00–20:30 khi mặt tiền lên đèn hoặc theo lịch suất diễn',
      '17:00–20:30 when the facade is illuminated, or during scheduled evening performances',
      '17:00–20:30建筑亮灯时段或按演出场次入场',
    ],
    ticket: [
      'Ngắm mặt tiền tự do; vào bên trong cần vé xem biểu diễn',
      'Exterior viewing is free; interior access requires a performance ticket',
      '外观自由参观；入内需购买演出门票',
    ],
    hoursNote: [
      'Mặt tiền quảng trường mở 24/7; bên trong chỉ mở khi có chương trình biểu diễn hoặc giờ phòng vé',
      'Plaza exterior open 24/7; interior opens for ticketed performances and box-office hours',
      '广场外观全天开放；剧场内部仅按演出时间或售票处时段开放',
    ],
    highlights: [
      [
        'Phù điêu mặt tiền điêu khắc cầu kỳ theo trường phái Đệ tam Cộng hòa Pháp (1898–1900)',
        'Intricately sculpted 1900 French Third Republic Beaux-Arts facade',
        '1898–1900年建成的法式学院派精雕立面浮雕',
      ],
      [
        'Kết nối trực tiếp ga metro Nhà hát Thành phố và trục phố đi bộ Nguyễn Huệ – Đồng Khởi',
        'Directly connected to Opera House Metro Station, Nguyen Hue, and Dong Khoi',
        '紧邻城市剧院地铁站、阮惠步行街与同起街轴线',
      ],
    ],
  },
  'HCM-0025': {
    visitMinutes: 25,
    bestTime: [
      '07:30–09:30 sáng hoặc 16:30–18:00 chiều tại quảng trường Công xã Paris',
      '07:30–09:30 morning or 16:30–18:00 afternoon from Paris Commune Square',
      '上午07:30–09:30或下午16:30–18:00在巴黎公社广场观赏',
    ],
    ticket: [
      'Tham quan bên ngoài tự do (đang đại trùng tu, hạn chế tham quan bên trong)',
      'Free exterior viewing (interior closed to tourists during ongoing restoration)',
      '外观自由参观（大教堂正在大型修缮期间，暂不开放游客入内）',
    ],
    highlights: [
      [
        'Hai tháp chuông cao đối xứng xây bằng gạch nung Marseille (1877–1880)',
        'Twin bell towers built of Marseille red brick between 1877 and 1880',
        '1877–1880年间以马赛红砖建成的对称双钟楼',
      ],
      [
        'Liền kề Bưu điện Trung tâm và Đường sách Nguyễn Văn Bình thành cụm kiến trúc di sản',
        'Forms a walkable heritage trio with the Central Post Office and Book Street',
        '与中央邮局、阮文平书街相邻，构成核心历史建筑群',
      ],
    ],
  },
  'HCM-0028': {
    visitMinutes: 30,
    bestTime: [
      '08:00–11:00 hoặc 14:30–17:00 (ngoài giờ lễ để giữ yên tĩnh)',
      '08:00–11:00 or 14:30–17:00 outside Mass hours',
      '08:00–11:00或14:30–17:00（避开弥撒时间并保持安静）',
    ],
    ticket: [
      'Miễn phí vào khuôn viên theo quy định nhà thờ',
      'Free entry per parish visiting rules',
      '按教堂规定免费参观庭院',
    ],
    highlights: [
      [
        'Lớp sơn hồng phấn đặc trưng và tháp chuông cao vút nổi bật trên trục Hai Bà Trưng',
        'Signature pastel-pink facade and soaring spire along Hai Ba Trung Street',
        '二征夫人街上醒目的粉红色外墙与高耸钟楼',
      ],
    ],
    tips: [
      [
        'Ăn mặc lịch sự và giữ trật tự khi vào khuôn viên nhà thờ; không làm phiền giờ Thánh lễ.',
        'Dress modestly and keep quiet inside the church grounds, especially around Mass times.',
        '进入教堂范围请着装得体并保持安静，勿打扰弥撒仪式。',
      ],
    ],
  },
  'HCM-0009': {
    visitMinutes: 35,
    bestTime: [
      '07:30–10:00 sáng khi nắng xiên qua giếng trời và khói trầm',
      '07:30–10:00 morning when sunlight filters through the courtyard skylight',
      '上午07:30–10:00阳光斜照天井与香烟缭绕时氛围最佳',
    ],
    ticket: [
      'Vào cửa tự do',
      'Free entry',
      '免费入场',
    ],
    highlights: [
      [
        'Kiến trúc cổ từ 1909 với tượng gỗ chạm khắc tinh xảo và phù điêu gốm sứ trên mái',
        '1909 temple famed for intricate carved wooden statues and ceramic rooftop figures',
        '始建于1909年，以精雕木像与屋顶彩陶浮雕著称',
      ],
    ],
    tips: [
      [
        'Giữ im lặng, ăn mặc kín đáo và xin phép trước khi chụp ảnh khu vực điện thờ.',
        'Keep quiet, dress respectfully, and ask before photographing altar rooms.',
        '保持安静、着装端庄，拍摄殿堂内部前请先确认是否允许。',
      ],
    ],
  },
  'HCM-0002': {
    visitMinutes: 40,
    bestTime: [
      '07:00–10:00 sáng hoặc 15:00–17:00 chiều',
      '07:00–10:00 morning or 15:00–17:00 afternoon',
      '上午07:00–10:00或下午15:00–17:00',
    ],
    ticket: [
      'Vào cửa tự do',
      'Free entry',
      '免费入场',
    ],
    highlights: [
      [
        'Quần thể gốm Biên Hòa – Thạch Loan (Shiwan) đặc sắc trang trí trên bờ nóc mái ngói',
        'Elaborate Shiwan ceramic reliefs adorning the tiled roof ridges',
        '屋脊上精美的石湾陶塑群像装饰',
      ],
      [
        'Không gian sân trong với hàng trăm vòng nhang lớn treo cao đặc trưng hội quán Chợ Lớn',
        'Atmospheric central courtyard hung with giant spiral incense coils',
        '极具堤岸会馆特色的庭院与巨型盘香',
      ],
    ],
  },
  'HCM-0050': {
    visitMinutes: 45,
    bestTime: [
      '07:00–11:00 sáng khi chợ sầm uất nhất',
      '07:00–11:00 morning during peak daytime market activity',
      '上午07:00–11:00市场最为热闹',
    ],
    ticket: [
      'Vào cửa tự do',
      'Free entry',
      '免费入场',
    ],
    hoursNote: [
      'Khu sạp trong nhà mở khoảng 06:00–19:00; chợ sỉ quanh chợ hoạt động từ 02:00–05:00 sáng',
      'Main hall stalls open roughly 06:00–19:00; surrounding wholesale lanes start as early as 02:00–05:00',
      '室内摊位约06:00–19:00营业；周边批发街区凌晨02:00–05:00即开始交易',
    ],
    highlights: [
      [
        'Kiến trúc Á – Âu giao thoa năm 1928 với mái ngói lưu ly vàng và hoa văn bát quái',
        '1928 East–West market architecture with glazed yellow roofs and courtyard garden',
        '1928年建成的东西合璧市场建筑，拥有琉璃黄瓦屋顶与中庭花园',
      ],
    ],
  },
  'HCM-0061': {
    visitMinutes: 40,
    bestTime: [
      '06:00–08:30 sáng (cà phê chim, tập dưỡng sinh) hoặc 16:30–18:30 chiều',
      '06:00–08:30 morning (birdsong & tai chi) or 16:30–18:30 late afternoon',
      '清晨06:00–08:30或傍晚16:30–18:30凉爽宜人',
    ],
    ticket: [
      'Miễn phí vào cổng hằng ngày (trừ dịp sự kiện đặc biệt như Hội Hoa Xuân)',
      'Free daily entry (except special ticketed events like Lunar New Year Flower Festival)',
      '日常免费入园（春节花会等特别活动除外）',
    ],
    highlights: [
      [
        'Hàng cây dầu, sao đen cổ thụ rợp bóng mát giữa trung tâm Quận 1 cùng Đền Hùng và tháp Chăm mô phỏng',
        'Century-old tropical canopy, Hung Kings Temple, and shaded walking paths in central District 1',
        '第一郡核心区百年古木林荫步道与雄王纪念庙',
      ],
    ],
  },
  'HCM-NEW-0227': {
    visitMinutes: 35,
    bestTime: [
      '09:00–11:00 sáng hoặc 16:30–20:00 buổi tối thoáng mát',
      '09:00–11:00 morning or 16:30–20:00 cooler evening hours',
      '上午09:00–11:00或傍晚16:30–20:00',
    ],
    ticket: [
      'Vào cửa tự do',
      'Free entry',
      '免费入场',
    ],
    highlights: [
      [
        'Tuyến phố đi bộ rợp bóng cây tập trung hơn 20 gian hàng sách, cà phê đọc sách và sự kiện văn hóa',
        'Tree-lined pedestrian lane with 20+ bookstalls, reading cafés, and weekend cultural talks',
        '绿树成荫的步行书街，聚集二十余家书店、阅读咖啡馆与文化活动',
      ],
    ],
  },
  'HCM-0067': {
    visitMinutes: 90,
    bestTime: [
      '07:30–10:30 sáng khi thời tiết dịu mát và động vật hoạt động nhiều',
      '07:30–10:30 morning when shade is cool and animals are most active',
      '上午07:30–10:30气候凉爽，动物更为活跃',
    ],
    ticket: [
      'Có vé vào cổng (có thể mua trực tiếp hoặc tại ticket.saigonzoo.net)',
      'Ticketed entry at gate or via ticket.saigonzoo.net',
      '需购票入园（现场或官网 ticket.saigonzoo.net 购票）',
    ],
  },
  'HCM-NEW-0201': {
    visitMinutes: 45,
    bestTime: [
      '16:45–18:30 để ngắm cả hoàng hôn và thành phố lên đèn',
      '16:45–18:30 to catch sunset transitioning into city lights',
      '16:45–18:30可同时欣赏日落与城市华灯初上',
    ],
    ticket: [
      'Có vé lên đài quan sát tầng 49',
      'Ticketed admission to the 49th-floor observation deck',
      '需购买49层观景台门票',
    ],
  },
  'HCM-0057': {
    visitMinutes: 35,
    bestTime: [
      '06:00–07:30 sáng hoặc 17:30–21:00 chiều tối hóng gió sông Sài Gòn',
      '06:00–07:30 sunrise or 17:30–21:00 riverfront breeze',
      '清晨06:00–07:30或傍晚17:30–21:00江风清凉',
    ],
    ticket: [
      'Không gian công cộng mở tự do',
      'Open public riverfront park',
      '全天免费开放的公共滨江公园',
    ],
  },
  'HCM-VR-0062': {
    visitMinutes: 40,
    bestTime: [
      '18:00–22:00 buổi tối khi phố đi bộ sôi động và mát mẻ',
      '18:00–22:00 evening when the promenade comes alive',
      '18:00–22:00夜间步行街最为热闹凉爽',
    ],
    ticket: [
      'Không gian đi bộ công cộng mở tự do',
      'Open public pedestrian boulevard',
      '全天免费开放的公共步行大道',
    ],
  },
};

const DEFAULT_VISIT_MINUTES: Record<Topic, number> = {
  culture: 55,
  food: 40,
  nature: 35,
  cafe: 30,
  architecture: 25,
  faith: 25,
  local: 25,
};

const DEFAULT_BEST_TIME: Record<Topic, Tri> = {
  culture: [
    '08:00–11:00 hoặc 14:00–16:30 (trong giờ mở cửa bảo tàng/di tích)',
    '08:00–11:00 or 14:00–16:30 during daytime visiting hours',
    '08:00–11:00 或 14:00–16:30（开放时段内）',
  ],
  architecture: [
    '07:30–10:00 (ánh sáng đẹp) hoặc sau 17:00 khi lên đèn',
    '07:30–10:00 for soft daylight or after 17:00 for illuminated facades',
    '07:30–10:00（柔和自然光）或17:00后亮灯时段',
  ],
  faith: [
    '07:00–10:30 sáng yên tĩnh, tránh giờ cao điểm lễ hội',
    '07:00–10:30 quiet morning hours outside peak ceremonies',
    '上午07:00–10:30环境清幽',
  ],
  food: [
    'Khung bữa trưa 11:00–13:30 hoặc bữa tối 17:30–20:30 (tùy quán sáng/tối)',
    'Lunch 11:00–13:30 or dinner 17:30–20:30 depending on venue hours',
    '午餐11:00–13:30或晚餐17:30–20:30（视门店营业时间）',
  ],
  cafe: [
    '08:00–10:30 sáng hoặc 15:00–17:30 chiều',
    '08:00–10:30 morning coffee or 15:00–17:30 afternoon break',
    '上午08:00–10:30或下午15:00–17:30',
  ],
  nature: [
    '06:00–08:30 sáng hoặc 16:30–18:30 chiều mát',
    '06:00–08:30 early morning or 16:30–18:30 cooler late afternoon',
    '清晨06:00–08:30或傍晚16:30–18:30',
  ],
  local: [
    '08:00–11:00 sáng hoặc buổi chiều tối tùy khung giờ cửa hàng',
    '08:00–11:00 morning or late afternoon depending on shop hours',
    '上午08:00–11:00或傍晚（视商户营业时间）',
  ],
};

const DEFAULT_TIP: Record<Topic, Tri> = {
  culture: [
    'Kiểm tra trước ngày nghỉ định kỳ (nhiều bảo tàng đóng cửa Thứ Hai hoặc nghỉ trưa) và quy định chụp ảnh.',
    'Check weekly closing days (some museums close Mondays or midday) and photography rules beforehand.',
    '出行前确认闭馆日（部分博物馆周一闭馆或午休）及拍摄规定。',
  ],
  architecture: [
    'Quan sát công trình từ không gian công cộng an toàn, không dừng đỗ dưới lòng đường để chụp ảnh.',
    'Observe facades from safe public sidewalks and avoid stopping in traffic lanes for photos.',
    '请在安全人行区域观赏和拍照，切勿在车行道停留。',
  ],
  faith: [
    'Trang phục lịch sự, giữ yên lặng và tuân thủ bảng hướng dẫn tại khu vực thờ tự.',
    'Wear modest attire, keep voices low, and follow posted visitor rules inside sacred spaces.',
    '请着装得体、保持安静，并遵守场所内参观指引。',
  ],
  food: [
    'Xác nhận khung giờ phục vụ (quán sáng/trưa/tối) và hỏi giá trước nếu thực đơn không niêm yết rõ.',
    'Verify serving hours (morning/lunch/evening) and confirm prices if not listed clearly.',
    '提前确认营业时段（早/午/晚市），如无明确标价请先问清价格。',
  ],
  cafe: [
    'Nếu đi cuối tuần hoặc muốn ngồi lâu, nên kiểm tra chỗ ngồi và giờ đóng cửa trước khi ghé.',
    'Check seating availability and closing times before visiting, especially on weekends.',
    '周末或久坐建议提前确认座位及打烊时间。',
  ],
  nature: [
    'Mang nước uống, nón/ô nhẹ và giữ vệ sinh chung trong công viên, ven sông.',
    'Bring water and sun protection, and keep parks and riverfronts clean.',
    '建议携带饮用水与防晒用品，爱护公共绿地与滨江环境。',
  ],
  local: [
    'Chú ý lối đi chung và giờ hoạt động thực tế của cửa hàng/khu vực trước khi di chuyển.',
    'Mind shared walkways and check current venue hours before heading out.',
    '出行前确认商户实际营业时间，并留意公共通道安全。',
  ],
};

export function placeEnrichment(id: string, topic: Topic, lang: Locale) {
  const curated = CURATED_FACTS[id];
  return {
    visitMinutes: curated?.visitMinutes ?? DEFAULT_VISIT_MINUTES[topic],
    bestTime: pick(curated?.bestTime ?? DEFAULT_BEST_TIME[topic], lang),
    ticketInfo: curated?.ticket ? pick(curated.ticket, lang) : undefined,
    hoursNote: curated?.hoursNote ? pick(curated.hoursNote, lang) : undefined,
    highlights: curated?.highlights?.map((item) => pick(item, lang)),
    tips: curated?.tips
      ? curated.tips.map((item) => pick(item, lang))
      : [pick(DEFAULT_TIP[topic], lang)],
  };
}
