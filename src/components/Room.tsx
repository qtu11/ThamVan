'use client';
import { useRef, useState, useEffect } from 'react';
import { Copy, Users } from 'lucide-react';
import { post, useTrip } from './session';
type Ballot = { self: boolean; ids: string[] };
export type RoomData = { code: string; votes: Ballot[] };
export function useRoom() {
  const { t, account, login, notice } = useTrip();
  const [room, set] = useState<RoomData | null>(null),
    [busy, pending] = useState(false),
    [code, enter] = useState('');
  const lock = useRef(false);
  const key = 'tv:room:' + account?.id;
  async function perform(
    action: 'read' | 'toggle' | 'leave' | 'create' | 'join',
    id?: string,
    invite?: string,
  ) {
    if (!account) {
      login();
      return;
    }
    if (lock.current) return;
    lock.current = true;
    if (action !== 'read') pending(true);
    try {
      const data = await post('group', { action, code: invite || room?.code || undefined, id });
      set(data.left ? null : data);
      try {
        if (data.left) localStorage.removeItem(key);
        else localStorage.setItem(key, data.code);
      } catch {}
    } catch (e) {
      if (action !== 'read')
        notice(
          e instanceof Error && e.message === '503'
            ? t(
                'Phòng trực tuyến chưa được cấu hình. Có thể dùng chung thiết bị.',
                'Online rooms are not configured. Try sharing one device.',
                '在线房间未配置，可共用设备。',
              )
            : t(
                'Không thể cập nhật phòng. Kiểm tra mã, kết nối hoặc giới hạn 5 người.',
                'Check your invite, network and the five-person limit.',
                '请检查邀请码、网络和五人上限。',
              ),
        );
      else if (e instanceof Error && e.message === '409') {
        set(null);
        try {
          localStorage.removeItem(key);
        } catch {}
      }
    } finally {
      lock.current = false;
      pending(false);
    }
  }
  useEffect(() => {
    if (!account) return;
    let last: string | null = null;
    try {
      last = localStorage.getItem(key);
    } catch {}
    if (!room && last) perform('read', undefined, last);
    if (!room) return;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') perform('read');
    }, 6500);
    return () => clearInterval(id);
    // Poll by room identifier, not on each new ballot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.code, key]);
  const controls = room ? (
    <div className="card panel">
      <div className="row">
        <b>
          {t('Mã mời nhóm', 'Group invite', '邀请码')} · {room.votes.length}/5
        </b>
        <button className="plain" disabled={busy} onClick={() => perform('leave')}>
          {t('Rời nhóm', 'Leave', '退出')}
        </button>
      </div>
      <div className="field">
        <input
          readOnly
          value={room.code}
          aria-label={t('Mã nhóm', 'Room code', '房间码')}
          onFocus={(e) => e.target.select()}
        />
        <button
          aria-label={t('Sao chép', 'Copy', '复制')}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(room.code);
              notice(t('Đã sao chép', 'Copied', '已复制'));
            } catch {
              notice(t('Chọn mã để sao chép', 'Select the code to copy', '请选中并复制'));
            }
          }}
        >
          <Copy size={18} />
        </button>
      </div>
      <small>
        {t(
          'Chỉ chia sẻ với bạn đồng hành. Mỗi thành viên tự chọn trên tài khoản của mình.',
          'Share privately with travel companions. Each member uses their own account.',
          '仅与旅伴分享。每位成员使用自己的账号选择。',
        )}
      </small>
    </div>
  ) : (
    <details className="card panel">
      <summary>
        <Users size={18} /> {t('Lập nhóm trên nhiều thiết bị', 'Plan across devices', '跨设备组队')}
      </summary>
      <div className="stack">
        <p>
          {t(
            'Tối đa 5 tài khoản trong 7 ngày. Tạo phòng hoặc nhập mã của bạn bè.',
            'Up to 5 accounts for 7 days. Create a room or enter an invite.',
            '最多五人，有效期七天，创建房间或输入邀请码。',
          )}
        </p>
        <div className="actions">
          <button disabled={busy} className="primary" onClick={() => perform('create')}>
            {t('Tạo nhóm', 'Create room', '创建房间')}
          </button>
          <input
            className="field"
            value={code}
            placeholder={t('Mã mời', 'Invite code', '邀请码')}
            onChange={(e) => enter(e.target.value.trim().toLowerCase())}
          />
          <button
            className="secondary"
            disabled={busy || !/^[a-f0-9]{32}$/.test(code)}
            onClick={() => perform('join', undefined, code)}
          >
            {t('Tham gia', 'Join', '加入')}
          </button>
        </div>
      </div>
    </details>
  );
  return { room, controls, vote: (id: string) => perform('toggle', id) };
}
