import { clock, hoursById } from './hours';
import { avoidMeals, distance, type ItineraryTheme, type Place, type Profile } from './journey';
import { nearestTngoStations } from './tngo';
import type { RoadLeg } from './street-route';
import type { Translate } from './locale-copy';

export type ScheduleRow = {
  p: Place;
  km: number | null;
  minutes: number;
  begin: number;
  finish: number;
  length: number;
  wait: number;
  conflict: boolean;
  delayed: boolean;
};

export type ThemeBannerInfo = {
  pageNum: string;
  topicBadge: string;
  dayBadge: string;
  title: string;
  subtitle: string;
};

export function themeBanner(
  theme: ItineraryTheme | null,
  hours: number,
  t: Translate,
  startMinute = 0,
): ThemeBannerInfo {
  const dayBadge =
    theme === 'night' || startMinute >= 16 * 60
      ? t('BUỔI TỐI', 'NIGHT TOUR', '夜游')
      : startMinute >= 14 * 60
        ? t('CHIỀU TỐI', 'EVENING TOUR', '傍晚游')
        : hours <= 5
          ? t('NỬA NGÀY', 'HALF DAY', '半日游')
          : t('MỘT NGÀY', 'DAY TRIP', '一日游');

  switch (theme) {
    case 'footprints':
    case 'history':
      return {
        pageNum: '01/05',
        topicBadge: t('CHỦ ĐỀ 01 · LỊCH SỬ', 'TOPIC 01 · HISTORY', '主题 01 · 历史'),
        dayBadge,
        title: t('DẤU CHÂN SÀI THÀNH', 'THE FOOTPRINTS OF SAIGON', '西贡足迹'),
        subtitle: t(
          'Từ những cánh cổng Dinh Độc Lập đến bến sông Sài Gòn.',
          'A paced heritage trail linking landmarks, villas, and historic riverfronts.',
          '从历史建筑到河畔码头的慢步文化路线。',
        ),
      };
    case 'taste':
      return {
        pageNum: '02/05',
        topicBadge: t('CHỦ ĐỀ 02 · ẨM THỰC', 'TOPIC 02 · FOOD & COFFEE', '主题 02 · 美食咖啡'),
        dayBadge,
        title: t('VỊ SÀI GÒN', 'THE TASTE OF SAIGON', '西贡风味'),
        subtitle: t(
          'Từ ly cà phê đầu chiều đến những câu chuyện quanh tô phở.',
          'Coffee stops, local kitchens, and street flavors paced the local way.',
          '地道咖啡、小馆与街头风味的味觉漫游。',
        ),
      };
    case 'architecture':
      return {
        pageNum: '03/05',
        topicBadge: t('CHỦ ĐỀ 03 · KIẾN TRÚC', 'TOPIC 03 · ARCHITECTURE', '主题 03 · 建筑摄影'),
        dayBadge,
        title: t('NẾP NHÀ PHỐ', 'THE SOUL OF SAIGON ARCHITECTURE', '街屋风华'),
        subtitle: t(
          'Từ nhà thờ màu hồng ở Tân Định đến mái ngói Chợ Lớn.',
          'Colonial facades, heritage temples, and evolving city blocks in one arc.',
          '串联法式立面、古刹与现代街区的建筑线。',
        ),
      };
    case 'soul':
      return {
        pageNum: '04/05',
        topicBadge: t('CHỦ ĐỀ 04 · VĂN HÓA', 'TOPIC 04 · CULTURE & LIFE', '主题 04 · 本地文化'),
        dayBadge,
        title: t('HỒN PHỐ', 'THE SOUL OF THE CITY', '城市灵魂'),
        subtitle: t(
          'Một buổi sớm dưới tán cây, một buổi tối bên Nhà hát Thành phố.',
          'Morning parks, bustling markets, and everyday culture across Saigon.',
          '清晨公园、传统集市与鲜活的西贡日常。',
        ),
      };
    case 'night':
      return {
        pageNum: '05/05',
        topicBadge: t('CHỦ ĐỀ 05 · SÀI GÒN ĐÊM', 'TOPIC 05 · NIGHT TOUR', '主题 05 · 夜色西贡'),
        dayBadge,
        title: t('SÀI GÒN LÊN ĐÈN', 'SAIGON AFTER DARK', '夜色西贡'),
        subtitle: t(
          'Từ bến sông lộng gió qua phố đi bộ đến bữa tối đậm chất Sài Gòn.',
          'Riverfront breezes, illuminated avenues, and late-evening dining stops.',
          '江风、霓虹街区与地道夜宵路线。',
        ),
      };
    case 'thousand':
    default:
      return {
        pageNum: '05/05',
        topicBadge: t(
          'CHỦ ĐỀ 05 · TỔNG HỢP',
          'TOPIC 05 · A BIT OF EVERYTHING',
          '主题 05 · 多样体验',
        ),
        dayBadge,
        title: t('SÀI GÒN MUÔN NGẢ', 'A THOUSAND WAYS OF SAIGON', '千面西贡'),
        subtitle: t(
          'Ngắm chiều trên sông, lên cao đón hoàng hôn rồi xuống phố.',
          'From the river to the skyline, then back to the city streets after dark.',
          '从江畔到城市天际线，入夜再去街头漫步。',
        ),
      };
  }
}

export function estimateBudgetVnd(r: Profile, rows: Place[]): number {
  const tierPerFood = [65, 130, 260][r.budget] ?? 120;
  const tierPerCafe = [35, 65, 110][r.budget] ?? 60;
  const tierTicket = [25, 45, 70][r.budget] ?? 40;
  let total = 0;
  for (const p of rows) {
    if (p.topic === 'food') total += tierPerFood;
    else if (p.topic === 'cafe') total += tierPerCafe;
    else if (p.topic === 'culture') total += tierTicket;
  }
  return Math.max(80, Math.round(total / 10) * 10);
}

export function mascotSummary(r: Profile, rows: Place[], t: Translate, firstArrival = r.startMinute): string {
  const time = clock(firstArrival);
  const foodStop = rows.find((p) => p.topic === 'food');
  const firstStop = rows[0];
  if (!rows.length) {
    return t(
      'Bạn có thể tự chọn điểm trên bản đồ hoặc bấm Gợi ý AI để mình lên hành trình cho bạn.',
      'Choose places on the map or tap AI picks to let me plan your journey.',
      '在地图上自行选择地点，或点击 AI 推荐，让我为你安排行程。',
    );
  }
  if (foodStop && foodStop !== firstStop)
    return t(
      `Hẹn bạn lúc ${time} ở ${firstStop.name}! Trong ${rows.length} điểm hôm nay, mình sẽ ghé ${foodStop.name} để ăn.`,
      `Meet me at ${firstStop.name} at ${time}. We’ll stop for a bite at ${foodStop.name}.`,
      `${time} 在${firstStop.name}见！途中去${foodStop.name}吃点东西。`,
    );
  return t(
    `Mình ghé ${rows.length} điểm, bắt đầu ở ${firstStop.name} lúc ${time}. Chạm vào giờ từng điểm để đổi lịch nhé!`,
    `Let’s start at ${firstStop.name} at ${time}. Tap a stop’s time to change the plan.`,
    `${time} 从${firstStop.name}出发。点击各站时间即可调整行程。`,
  );
}

export type SpotlightLeg = {
  fromIndex: number;
  toIndex: number;
  from: Place;
  to: Place;
  minutes: number;
  km: number;
  mode: 'walk' | 'tngo' | 'ride';
  hint: string;
  stations?: { startCode: string; endCode: string };
};

export function spotlightLegs(
  rows: Place[],
  schedule: ScheduleRow[],
  r: Profile,
  legs: Record<number, RoadLeg>,
  t: Translate,
): SpotlightLeg[] {
  if (rows.length < 2) return [];
  const candidates: SpotlightLeg[] = [];
  for (let i = 1; i < rows.length; i++) {
    const from = rows[i - 1];
    const to = rows[i];
    const item = schedule[i];
    if (!from.point || !to.point || !item) continue;
    const km = legs[i]?.km ?? item.km ?? distance(from.point, to.point);
    const minutes = legs[i]?.minutes ?? item.minutes;
    const startSt = from.point ? nearestTngoStations(from.point, 1, 1.2)[0] : undefined;
    const endSt = to.point ? nearestTngoStations(to.point, 1, 1.2, startSt?.id)[0] : undefined;
    const canBike = !!(startSt && endSt && km >= 0.7 && km <= 4.5);
    const mode: SpotlightLeg['mode'] =
      r.transport === 0 && km <= 1.2
        ? 'walk'
        : canBike
          ? 'tngo'
          : r.transport === 0
            ? 'walk'
            : 'ride';
    const hint =
      mode === 'tngo' && startSt && endSt
        ? t(
            `Nếu đi xe đạp, nhận xe tại trạm TNGo ${startSt.code} gần ${from.name} và trả tại trạm ${endSt.code} cạnh ${to.name}.`,
            `For a cycling alternative, pick up a TNGo bike at ${startSt.code} near ${from.name} and dock at ${endSt.code} beside ${to.name}.`,
            `在 ${from.name} 旁的 TNGo ${startSt.code} 站取车，骑行至 ${to.name} 旁的 ${endSt.code} 站还车。`,
          )
        : mode === 'walk'
          ? t(
              `Đi bộ từ ${from.name} đến ${to.name}.`,
              `Walk from ${from.name} to ${to.name}.`,
              `沿中心街区步行 ${minutes} 分钟（${Math.round(km * 1000)} 米）。`,
            )
          : t(
              `Nên gọi xe công nghệ khoảng ${minutes} phút (${km.toFixed(1)} km) để giữ sức cho các điểm tiếp theo.`,
              `Take a quick ${minutes}-minute (${km.toFixed(1)} km) ride to save time between districts.`,
              `建议乘车约 ${minutes} 分钟（${km.toFixed(1)} 公里），高效衔接下一站。`,
            );
    candidates.push({
      fromIndex: i,
      toIndex: i + 1,
      from,
      to,
      minutes,
      km,
      mode,
      hint,
      ...(canBike && startSt && endSt
        ? { stations: { startCode: startSt.code, endCode: endSt.code } }
        : {}),
    });
  }
  const tngoLeg = candidates.find((c) => c.mode === 'tngo');
  const longest = [...candidates].sort((a, b) => b.km - a.km)[0];
  const shortestWalk = [...candidates]
    .filter((c) => c.mode === 'walk')
    .sort((a, b) => a.km - b.km)[0];
  const chosen: SpotlightLeg[] = [];
  if (tngoLeg) chosen.push(tngoLeg);
  if (longest && !chosen.includes(longest)) chosen.push(longest);
  if (chosen.length < 2 && shortestWalk && !chosen.includes(shortestWalk))
    chosen.push(shortestWalk);
  if (!chosen.length && candidates[0]) chosen.push(candidates[0]);
  return chosen.slice(0, 2);
}

export function buildGoodToKnow(
  rows: Place[],
  schedule: ScheduleRow[],
  r: Profile,
  t: Translate,
): string[] {
  const tips: string[] = [];
  for (const item of schedule) {
    const rule = hoursById[item.p.id];
    if (rule?.closedDays?.includes(1)) {
      tips.push(
        t(
          `${item.p.name} thường đóng cửa vào Thứ Hai.`,
          `${item.p.name} is typically closed on Mondays.`,
          `${item.p.name} 通常周一闭馆。`,
        ),
      );
    } else if (rule?.windows && rule.windows.length > 1) {
      tips.push(
        t(
          `${item.p.name} nghỉ trưa giữa ${clock(rule.windows[0][1])}–${clock(rule.windows[1][0])}.`,
          `${item.p.name} pauses midday (${clock(rule.windows[0][1])}–${clock(rule.windows[1][0])}).`,
          `${item.p.name} 中午 ${clock(rule.windows[0][1])}–${clock(rule.windows[1][0])} 休息。`,
        ),
      );
    } else if (rule?.lastEntry) {
      tips.push(
        t(
          `${item.p.name} nhận khách vào cổng cuối lúc ${clock(rule.lastEntry)}.`,
          `${item.p.name} stops admitting visitors at ${clock(rule.lastEntry)}.`,
          `${item.p.name} 最晚入场时间为 ${clock(rule.lastEntry)}。`,
        ),
      );
    }
    if (tips.length >= 2) break;
  }
  if (rows.some((p) => p.topic === 'faith')) {
    tips.push(
      t(
        'Nên mặc trang phục lịch sự, kín vai và đầu gối khi vào chùa, nhà thờ hoặc hội quán.',
        'Dress modestly (covered shoulders and knees) for temples, churches, and assembly halls.',
        '参观寺庙、教堂或会馆时请着装得体，遮盖肩部与膝盖。',
      ),
    );
  }
  if (rows.some((p) => p.topic === 'food')) {
    tips.push(
      t(
        'Mang theo ít tiền mặt lẻ cho các quán ăn địa phương hoặc xe đồ uống truyền thống.',
        'Carry small cash notes; many classic street-food stalls do not accept cards.',
        '建议随身带些小额现金，部分地道老店只收现金。',
      ),
    );
  }
  if (avoidMeals(r)) {
    tips.push(
      t(
        'Đang bật chế độ lọc món chưa xác minh thành phần; tuyến đã bỏ qua quán ăn và cà phê.',
        'Ingredient safety mode is on; restaurants and cafés are omitted from auto-planning.',
        '已开启食材过滤模式，自动行程已略过餐饮站点。',
      ),
    );
  }
  if (schedule.some((x) => x.finish >= 1140)) {
    tips.push(
      t(
        'Lịch kéo dài buổi tối; chú ý giữ điện thoại và túi xách gọn gàng tại khu phố đi bộ đông người.',
        'Your route runs into the evening; keep phones and bags secure in busy night streets.',
        '行程延续至夜间，在人多步行街请注意保管随身物品。',
      ),
    );
  } else {
    tips.push(
      t(
        'Nên mang nước uống và nón nhẹ vì thời tiết Sài Gòn nắng nhất khoảng 12:00–14:30.',
        'Bring water and sun protection; Saigon is warmest between 12:00 and 14:30.',
        '12:00–14:30 日照较强，建议携带饮用水与防晒帽。',
      ),
    );
  }
  return tips.slice(0, 4);
}

export type StoryStep = {
  from: number;
  to: number;
  text: string;
};

export function buildStorySteps(rows: Place[], schedule: ScheduleRow[], t: Translate): StoryStep[] {
  if (rows.length < 2) return [];
  return rows.slice(0, -1).map((from, i) => {
    const to = rows[i + 1];
    const nextSched = schedule[i + 1];
    const sameArea = from.area && from.area === to.area;
    let text: string;
    if (to.topic === 'food' && nextSched && nextSched.begin >= 655 && nextSched.begin < 780) {
      text = t(
        `Rời ${from.name}, dừng nạp năng lượng bữa trưa tại ${to.name} ngay ${to.area}.`,
        `Step away from ${from.name} for a timed lunch break at ${to.name} in ${to.area}.`,
        `离开 ${from.name} 后，在 ${to.area} 的 ${to.name} 享用午餐补充体力。`,
      );
    } else if (to.topic === 'food' && nextSched && nextSched.begin >= 1015) {
      text = t(
        `Rời ${from.name}, mình ghé ${to.name} để khám phá ẩm thực buổi tối.`,
        `Wrap up the afternoon at ${from.name} and settle into dinner at ${to.name}.`,
        `结束 ${from.name} 的行程后，前往 ${to.name} 享用晚餐。`,
      );
    } else if (to.topic === 'cafe') {
      text = t(
        `Từ ${from.name}, ghé ${to.name} nghỉ chân nhâm nhi ly cà phê Sài Gòn.`,
        `From ${from.name}, take a slow coffee pause at ${to.name}.`,
        `从 ${from.name} 出发，在 ${to.name} 小憩喝杯西贡咖啡。`,
      );
    } else if (sameArea) {
      text = t(
        `Vẫn ở ${to.area}, mình ghé ${to.name} sau khi rời ${from.name}.`,
        `Stay in ${to.area}, stepping directly from ${from.name} into ${to.name}.`,
        `同在 ${to.area}，从 ${from.name} 顺路衔接 ${to.name}。`,
      );
    } else {
      text = t(
        `Tạm biệt ${from.area || from.name}. Điểm hẹn tiếp theo là ${to.name} ở ${to.area}.`,
        `Cross from ${from.area || from.name} into ${to.area} to explore ${to.name}.`,
        `从 ${from.area || from.name} 前往 ${to.area}，继续探索 ${to.name}。`,
      );
    }
    return { from: i + 1, to: i + 2, text };
  });
}
