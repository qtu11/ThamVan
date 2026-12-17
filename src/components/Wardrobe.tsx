'use client';
import { useState, useRef, useEffect } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Shirt,
  Undo2,
  Rotate3D,
  Sparkles,
  Shuffle,
  Smile,
  Scissors,
  Glasses,
  Wind,
  RotateCcw,
  X,
} from 'lucide-react';
import type { Profile } from '@/lib/journey';
import { brand, translator } from '@/lib/locale-copy';
import {
  cheeks,
  cloth,
  hairDye,
  originalLook,
  shuffleLook,
  skin,
  type LookKey,
} from '@/lib/wardrobe';
import MascotArt, { type Pose } from './MascotArt';
import May3D from './May3D';
import s from './Wardrobe.module.css';

type Props = { user: Profile; update: (change: Partial<Profile>) => void };
const captions = {
  outfit: [
    'Thám Văn|Thám Văn|探文',
    'Bà ba|Bà ba|巴巴衫',
    'Tứ thân|Four panels|四身衣',
    'Gấm|Brocade|锦缎',
    'Hội xuân|Spring fair|春会',
    'Sơ mi|Shirt|衬衫',
    'Dạo phố|Streetwear|街头',
    'Hoa đào|Peach bloom|桃花',
    'Hoàng bào|Imperial|宫廷',
    'Thổ cẩm|Woven|织锦',
  ],
  hair: [
    'Không tóc|Bare|光头',
    'Mái lệch|Side part|偏分',
    'Mái bằng|Bangs|平刘海',
    'Tóc bay|Tousled|碎发',
    'Hai búi|Twin buns|双丸子',
    'Đuôi ngựa|Ponytail|马尾',
    'Búi cao|Topknot|丸子',
    'Dài thẳng|Straight|长直发',
    'Gợn sóng|Waves|卷发',
    'Tết đôi|Braids|双辫',
    'Vuốt cao|Quiff|背头',
  ],
  hat: [
    'Nón lá|Nón lá|斗笠',
    'Không nón|No hat|无帽',
    'Mũ cói|Straw|草帽',
    'Tai bèo|Bucket|渔夫帽',
    'Len tuyết|Beanie|毛线帽',
    'Noel|Santa|圣诞帽',
  ],
  accessory: [
    'Không|None|无',
    'Kính tròn|Round|圆眼镜',
    'Hoa cài|Flower|花饰',
    'Túi da|Satchel|皮包',
    'Kính râm|Shades|墨镜',
    'Túi vải|Tote|布袋',
    'Khăn đỏ|Berry scarf|红围巾',
    'Khăn xanh|Ice scarf|蓝围巾',
    'Khăn vàng|Honey scarf|黄围巾',
  ],
  prop: [
    'Tay không|Empty|空手',
    'Quạt giấy|Fan|折扇',
    'Đèn lồng|Lantern|灯笼',
    'Tò he|Figurine|面人',
    'Cờ nhỏ|Flag|小旗',
    'Máy ảnh|Camera|相机',
  ],
  face: ['Tự nhiên|Natural|自然', 'Hồng|Pink|粉色', 'Nâu|Bronze|古铜', 'Đào|Peach|桃色'],
  skin: [
    'Sứ|Porcelain|瓷白',
    'Kem|Cream|奶油',
    'Be|Beige|米色',
    'Mật ong|Honey|蜂蜜',
    'Caramen|Caramel|焦糖',
    'Hạt dẻ|Chestnut|栗色',
    'Ca cao|Cocoa|可可',
    'Đào|Peach|桃色',
    'Bạc hà|Mint|薄荷',
    'Tử đinh hương|Lilac|丁香',
  ],
  coat: [
    'Ngọc bích|Jade|翡翠',
    'Son|Vermilion|朱红',
    'Lam|Blue|蓝色',
    'Vàng|Gold|金色',
    'Tím|Violet|紫色',
    'Hồng|Rose|玫瑰',
    'Biển|Sea|海蓝',
    'Nâu|Chestnut|栗色',
    'Chàm|Indigo|靛蓝',
    'Rêu|Moss|苔绿',
  ],
  dye: [
    'Đen|Black|黑色',
    'Nâu|Brown|棕色',
    'Đồng|Copper|铜色',
    'Vàng|Blonde|金色',
    'Chàm|Indigo|靛蓝',
    'Khói|Smoke|烟灰',
  ],
};
const poses: Pose[] = [
  'stand',
  'wave',
  'jump',
  'love',
  'fly',
  'map',
  'walk',
  'camera',
  'star',
  'think',
  'happy',
  'pho',
  'coffee',
  'guitar',
  'lantern',
  'lotus',
  'coconut',
  'banhmi',
  'kite',
  'laptop',
  'flag',
  'point',
  'book',
  'phone',
  'travel',
  'sleep',
];
const looks = [
  { outfit: 0, coat: 0, hat: 0, prop: 0, accessory: 3, label: ['Du khảo', 'Explorer', '探险家'] },
  { outfit: 7, coat: 1, hat: 0, prop: 2, accessory: 0, label: ['Hội đèn', 'Lanterns', '灯会'] },
  { outfit: 5, coat: 8, hat: 2, prop: 5, accessory: 1, label: ['Nhiếp ảnh', 'Camera', '摄影师'] },
  { outfit: 3, coat: 4, hat: 1, prop: 1, accessory: 2, label: ['Gấm hoa', 'Silk', '锦花'] },
  { outfit: 9, coat: 6, hat: 3, prop: 0, accessory: 5, label: ['Dạo phố', 'Stroll', '散步'] },
] as const;
type Snapshot = Pick<Profile, LookKey | 'motion' | 'size'>;
function snapshot(r: Profile) {
  return Object.fromEntries(
    [...Object.keys(originalLook), 'motion', 'size'].map((k) => [k, r[k as keyof Snapshot]]),
  ) as Snapshot;
}
export default function Wardrobe({ user: r, update: apply }: Props) {
  const [past, remember] = useState<Snapshot[]>([]);
  const [angle, rotate] = useState(0);
  const [three, available] = useState(false);
  const drag = useRef<{ x: number; start: number; slid: boolean } | null>(null);
  const options = useRef<HTMLDivElement>(null);
  function update(change: Partial<Profile>) {
    remember((h) => [...h.slice(-19), snapshot(r)]);
    apply(change);
  }
  function resetPose() {
    show(0);
    rotate(0);
  }
  function undo() {
    const last = past.at(-1);
    if (!last) return;
    remember(past.slice(0, -1));
    apply(last);
    resetPose();
  }
  const [tab, select] = useState(0),
    [pose, show] = useState(0),
    [gear, setGear] = useState<'hat' | 'accessory' | 'prop'>('hat');
  const t = translator(r.lang);
  const name = (k: LookKey, i: number) =>
    captions[k][i].split('|')[{ vi: 0, en: 1, zh: 2 }[r.lang]];
  const tabs = [
    [Shirt, t('Áo', 'Outfit', '服装')],
    [Scissors, t('Tóc', 'Hair', '发型')],
    [Smile, t('Da & má', 'Face', '肤色')],
    [Glasses, t('Phụ kiện', 'Gear', '配饰')],
    [Wind, t('Bay', 'Motion', '动态')],
  ] as const;
  function choose(k: LookKey, i: number) {
    const extra: Partial<Profile> = {};
    if (k === 'hair' && i > 0) extra.hat = 1;
    if (k === 'dye' && !r.hair) {
      extra.hair = 1;
      extra.hat = 1;
    }
    update({ ...extra, [k]: i });
    resetPose();
  }
  function swatches(k: 'coat' | 'skin' | 'face' | 'dye', label: string) {
    const palette = { coat: cloth, skin, face: cheeks, dye: hairDye }[k];
    return (
      <div className={s.palette}>
        <div className={s.caption}>
          <b>{label}</b>
          <span>{name(k, r[k])}</span>
        </div>
        <div className={'swatches ' + s.dots} role="group" aria-label={label}>
          {palette.map((color, i) => (
            <button
              key={color}
              type="button"
              aria-pressed={r[k] === i}
              title={name(k, i)}
              aria-label={name(k, i)}
              onClick={() => choose(k, i)}
            >
              <span style={{ backgroundColor: color }}>
                {color === 'transparent' && <X size={14} />}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  function tiles(k: 'hair' | 'outfit' | 'hat' | 'accessory' | 'prop') {
    return (
      <div className={s.grid} data-kind={k}>
        {captions[k].map((_, i) => {
          const option = { ...r, [k]: i, prop: k === 'prop' ? i : 0 };
          if (k === 'hair') {
            option.hat = 1;
            option.accessory = 0;
          }
          if (k === 'outfit') option.accessory = 0;
          const crop = k === 'hair' || k === 'hat' ? 'head' : k === 'outfit' ? 'body' : 'full';
          return (
            <button type="button" key={i} aria-pressed={r[k] === i} onClick={() => choose(k, i)}>
              <span>
                <MascotArt profile={option} crop={crop} still />
              </span>
              <small>{name(k, i)}</small>
              {r[k] === i && (
                <i>
                  <Check size={11} strokeWidth={3} />
                </i>
              )}
            </button>
          );
        })}
      </div>
    );
  }
  const poseNames = [
    t('Đứng', 'Stand', '站立'),
    t('Vẫy tay', 'Wave', '挥手'),
    t('Nhảy', 'Jump', '跳跃'),
    t('Thả tim', 'Love', '爱心'),
    t('Bay', 'Fly', '飞行'),
    t('Bản đồ', 'Map', '地图'),
    t('Đi bộ', 'Walk', '步行'),
    t('Chụp ảnh', 'Photo', '拍照'),
    t('Ngôi sao', 'Star', '星星'),
    t('Suy nghĩ', 'Think', '思考'),
    t('Vui vẻ', 'Cheer', '开心'),
    t('Ăn phở', 'Phở', '河粉'),
    t('Cà phê', 'Coffee', '咖啡'),
    t('Gảy đàn', 'Guitar', '吉他'),
    t('Đèn lồng', 'Lantern', '灯笼'),
    t('Hoa sen', 'Lotus', '莲花'),
    t('Dừa tươi', 'Coconut', '椰子'),
    t('Bánh mì', 'Bánh mì', '面包'),
    t('Thả diều', 'Kite', '放风筝'),
    t('Laptop', 'Laptop', '电脑'),
    t('Cờ nhỏ', 'Flag', '旗子'),
    t('Chỉ lối', 'Point', '指路'),
    t('Đọc sách', 'Read', '阅读'),
    t('Điện thoại', 'Phone', '手机'),
    t('Du lịch', 'Travel', '旅行'),
    t('Ngủ', 'Sleep', '睡觉'),
  ];
  const motions = [
    [
      'lively',
      t('Tung tăng', 'Lively', '活泼'),
      t(
        'Bay theo khi cuộn, nhảy và đổi dáng.',
        'Fly with the page, hop and change poses.',
        '随滚动飞行、跳跃并变换姿势。',
      ),
    ],
    [
      'soft',
      t('Nhẹ nhàng', 'Gentle', '轻柔'),
      t(
        'Ở gần mép trang, ít đổi dáng.',
        'Stay near the edge with fewer gestures.',
        '靠近边缘，减少动作。',
      ),
    ],
    [
      'still',
      t('Đứng yên', 'Still', '静止'),
      t(
        'Dừng hoạt ảnh, vẫn có thể tương tác.',
        'Pause animation and keep tap controls.',
        '暂停动画，仍可点击。',
      ),
    ],
    [
      'hidden',
      t('Ẩn khi lướt', 'Hide while browsing', '隐藏悬浮伙伴'),
      t('Chỉ hiện trong các hình minh họa.', 'Only show in illustrations.', '仅在插图中显示。'),
    ],
  ] as const;
  return (
    <div className={s.studio} data-wardrobe="">
      <div className={s.stage}>
        <div className={s.stamp}>
          {brand(r.lang)} · {three ? '3D' : '2D'}
        </div>
        {three && (
          <button
            className={s.reset}
            type="button"
            onClick={() => rotate(0)}
            aria-label={t('Nhìn thẳng', 'Face forward', '正面')}
          >
            <Rotate3D size={19} />
            360°
          </button>
        )}
        <button
          type="button"
          className={s.preview}
          data-motion={tab === 4 ? r.motion : undefined}
          data-size={tab === 4 ? r.size : undefined}
          aria-label={t('Thử dáng khác', 'Try another pose', '试试其他姿势')}
          onPointerDown={(e) => {
            if (!three || !e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, start: angle, slid: false };
          }}
          onPointerMove={(e) => {
            if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const dx = e.clientX - drag.current.x;
            if (Math.abs(dx) > 4) drag.current.slid = true;
            if (drag.current.slid)
              rotate(drag.current.start + (dx * 360) / e.currentTarget.clientWidth);
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onKeyDown={(e) => {
            if (three && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
              e.preventDefault();
              rotate(angle + (e.key === 'ArrowRight' ? 30 : -30));
            }
          }}
          onClick={(e) => {
            if (!e.detail || !drag.current?.slid) show((pose + 1) % poses.length);
            drag.current = null;
          }}
        >
          <May3D profile={r} pose={poses[pose]} angle={angle} studio onReady={available} />
        </button>
        {three && (
          <label className={s.turn}>
            <span>{t('Kéo để xoay', 'Drag to turn', '拖动旋转')}</span>
            <input
              type="range"
              min={-180}
              max={180}
              value={Math.round(
                Math.abs(angle) <= 180 ? angle : (((angle % 360) + 540) % 360) - 180,
              )}
              onChange={(e) => rotate(+e.target.value)}
              aria-label={t('Góc xoay', 'Rotation', '旋转角度')}
            />
          </label>
        )}
        <div className={s.poses} data-pose-controls="">
          <button
            type="button"
            aria-label={t('Dáng trước', 'Previous pose', '上一个姿势')}
            onClick={() => show((pose + poses.length - 1) % poses.length)}
          >
            <ChevronLeft size={17} />
          </button>
          <span>
            {poseNames[pose]} · {pose + 1}/{poses.length}
          </span>
          <button
            type="button"
            aria-label={t('Dáng tiếp', 'Next pose', '下一个姿势')}
            onClick={() => show((pose + 1) % poses.length)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div className={s.picker}>
        <div
          className={s.tabs}
          data-look-tabs=""
          role="group"
          aria-label={t('Tùy chỉnh', 'Customize', '自定义')}
        >
          {tabs.map(([Icon, label], i) => (
            <button
              type="button"
              key={label}
              onClick={() => {
                select(i);
                options.current?.scrollTo(0, 0);
              }}
              aria-pressed={tab === i}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </div>
        <div className={s.options} ref={options}>
          {tab === 0 && (
            <>
              {swatches('coat', t('Màu áo', 'Fabric', '衣服颜色'))}
              {tiles('outfit')}
              <div className={s.collection}>
                <b>
                  <Sparkles size={14} /> {t('Bộ phối sẵn', 'Complete looks', '精选搭配')}
                </b>
                <div>
                  {looks.map(({ label, ...preset }, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={Object.entries(preset).every(([k, v]) => r[k as LookKey] === v)}
                      onClick={() => {
                        update(preset);
                        resetPose();
                      }}
                    >
                      <MascotArt profile={{ ...r, ...preset }} still />
                      <small>{label[{ vi: 0, en: 1, zh: 2 }[r.lang]]}</small>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          {tab === 1 && (
            <>
              {swatches('dye', t('Màu tóc', 'Hair colour', '发色'))}
              {tiles('hair')}
              <small>
                {t(
                  'Chọn kiểu tóc sẽ tháo nón. Bạn có thể đội lại trong Phụ kiện.',
                  'Choosing hair removes the hat. Put it back in Gear.',
                  '选择发型将取下帽子，可在配饰中重新戴上。',
                )}
              </small>
            </>
          )}
          {tab === 2 && (
            <>
              {swatches('skin', t('Tông da', 'Skin tone', '肤色'))}
              {swatches('face', t('Gò má', 'Blush', '腮红'))}
              <div className={s.faces}>
                {[0, 1, 2, 3].map((i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={name('face', i)}
                    aria-pressed={r.face === i}
                    onClick={() => choose('face', i)}
                  >
                    <MascotArt profile={{ ...r, face: i }} crop="head" still />
                  </button>
                ))}
              </div>
            </>
          )}
          {tab === 3 && (
            <>
              <div className={s.pills} data-gear-tabs="">
                {(
                  [
                    ['hat', t('Nón', 'Hats', '帽子')],
                    ['accessory', t('Đeo', 'Wear', '佩戴')],
                    ['prop', t('Cầm tay', 'Hold', '手持')],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={gear === k}
                    onClick={() => setGear(k)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {tiles(gear)}
            </>
          )}
          {tab === 4 && (
            <>
              <div className={s.caption}>
                <b>{t('Kích thước khi bay', 'Flight size', '飞行大小')}</b>
              </div>
              <div className={s.pills}>
                {(
                  [
                    ['small', t('Nhỏ', 'Small', '小')],
                    ['medium', t('Vừa', 'Medium', '中')],
                    ['large', t('Lớn', 'Large', '大')],
                  ] as const
                ).map(([size, label]) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={r.size === size}
                    onClick={() => update({ size })}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className={s.motions}>
                {motions.map(([motion, label, hint]) => (
                  <button
                    key={motion}
                    type="button"
                    aria-pressed={r.motion === motion}
                    onClick={() => update({ motion })}
                  >
                    <span>
                      {label}
                      <small>{hint}</small>
                    </span>
                    {r.motion === motion && <Check size={15} />}
                  </button>
                ))}
              </div>
              <small className={s.reduce}>
                {t(
                  'Thiết bị đang bật giảm chuyển động.',
                  'Your device has reduced motion enabled.',
                  '设备已开启减少动态效果。',
                )}
              </small>
            </>
          )}
        </div>
        <div className={s.tools}>
          <button type="button" disabled={!past.length} onClick={undo}>
            <Undo2 size={16} />
            {t('Hoàn tác', 'Undo', '撤销')}
          </button>
          <button
            type="button"
            onClick={() => {
              update(shuffleLook());
              resetPose();
            }}
          >
            <Shuffle size={16} />
            {t('Phối ngẫu nhiên', 'Shuffle', '随机搭配')}
          </button>
          <button
            type="button"
            onClick={() => {
              update(originalLook);
              resetPose();
            }}
          >
            <RotateCcw size={15} />
            {t('Bộ gốc', 'Original look', '初始装扮')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DressingRoom({ user, update, close }: Props & { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [patch, setPatch] = useState<Partial<Profile>>({});
  const t = translator(user.lang);
  useEffect(() => {
    const modal = ref.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-labelledby="wardrobe-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <header>
          <h2 id="wardrobe-title">{t('Tủ đồ của ', 'Dress up ', '衣橱 · ') + user.name}</h2>
          <button className="circle" aria-label={t('Đóng', 'Close', '关闭')} onClick={close}>
            <X size={20} />
          </button>
        </header>
        <Wardrobe
          user={{ ...user, ...patch }}
          update={(p) => setPatch((previous) => ({ ...previous, ...p }))}
        />
        <footer>
          <button className="plain" onClick={close}>
            {t('Hủy', 'Cancel', '取消')}
          </button>
          <button
            className="primary"
            onClick={() => {
              update(patch);
              close();
            }}
          >
            <Check size={18} />
            {t('Lưu thay đổi', 'Save changes', '保存更改')}
          </button>
        </footer>
      </section>
    </dialog>
  );
}
