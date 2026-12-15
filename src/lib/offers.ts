import type { Translate } from './locale-copy';
export const quizItems = (t: Translate) => [
  [
    'HCM-0049',
    t(
      'Chợ Bến Thành hiện nay khánh thành vào năm nào?',
      'When did the current Bến Thành Market open?',
      '如今的滨城市场哪年开业？',
    ),
    '1900',
    '1914',
    '1945',
    '1914',
  ],
  [
    'HCM-0051',
    t(
      'Bưu điện Trung tâm được xây dựng vào giai đoạn nào?',
      'When was the Central Post Office built?',
      '中央邮局是什么时候建成的？',
    ),
    '1886–1891',
    '1920–1925',
    '1964–1968',
    '1886–1891',
  ],
  [
    'HCM-0066',
    t(
      'Công trình nào được xây dựng từ năm 1898 đến 1900?',
      'Which landmark was built between 1898 and 1900?',
      '哪座建筑建于 1898 至 1900 年？',
    ),
    'Bến Nhà Rồng',
    'Dinh Độc Lập',
    'Nhà hát Thành phố',
    'Nhà hát Thành phố',
  ],
];
export const passItems = (t: Translate) => [
  [
    t('Người Lữ Hành', 'The First Explorer', '初探者'),
    '0',
    t(
      '1 hành trình trong ngày · 3 lần điều chỉnh · 3 lượt Ống kính AI · thử thách cơ bản',
      'One day journey · 3 changes · 3 Lens AI scans · basic quests',
      '一日行程 · 3 次调整 · 3 次识别 · 基础挑战',
    ),
  ],
  [
    t('Kẻ Du Mục', 'The Wanderer', '漫游者'),
    '7.99',
    t(
      '1 tháng (~199.000đ) · nhiều hành trình cá nhân · khám phá chuyên sâu · thêm lượt Ống kính AI',
      '1 month · multiple journeys · in-depth discovery · more scans',
      '1 个月 · 多条行程 · 深度探索 · 更多识别次数',
    ),
  ],
  [
    t('Đội Khai Phá', 'The Discovery Crew', '探索小队'),
    '24.99',
    t(
      '1 tháng · tối đa 5 thành viên (~$5/người) · Điểm Giao Thoa · cùng bỏ phiếu',
      '1 month · up to 5 members (~$5/person) · Common Ground · voting',
      '1 个月 · 最多 5 人（约$5/人）· 共同兴趣 · 投票',
    ),
  ],
];
