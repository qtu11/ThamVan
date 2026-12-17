import type { Translate } from './locale-copy';
export function welcomeText(t: Translate, name = '{name}', edits?: Record<string, string>) {
  const headings = [
    t('Chọn ngôn ngữ', 'Choose your language', '选择语言'),
    t('Bạn muốn gọi mình là gì?', 'What will you call me?', '你想怎么称呼我？'),
    t('Xin chào, mình là ' + name + '!', 'Hi, I’m ' + name + '!', '你好，我是' + name + '！'),
    t('Bạn đến từ đâu?', 'Where are you from?', '你来自哪里？'),
    t('Mình gọi bạn là gì?', 'What should I call you?', '怎么称呼你？'),
    t('Diện mạo của ' + name, 'Make ' + name + ' yours', '定制' + name),
    t('Khám phá Sài Gòn!', 'Let’s discover Saigon!', '一起探索西贡！'),
  ];
  const hints = [
    t(
      'Bạn muốn nghe chuyện Sài Gòn bằng tiếng nào?',
      'Which language should we speak together?',
      '你想用哪种语言和我聊天？',
    ),
    t(
      'Mình là Thám Văn. Bạn có thể đặt biệt danh cho mình nếu thích.',
      'I’m SaiGonPass. You can give me a nickname if you like.',
      '我是 SaiGonPass。你也可以给我取个昵称。',
    ),
    t(
      'Rất vui được đồng hành cùng bạn. Mình sẽ tìm những góc Sài Gòn hợp gu bạn nhất.',
      'I’m glad to be your guide. Let’s find the side of Saigon you’ll love.',
      '很高兴与你同行，一起寻找你喜欢的西贡。',
    ),
    t(
      'Hãy chọn quốc gia hoặc vùng lãnh thổ của bạn nhé!',
      'Pick your country or region!',
      '选择你的国家或地区吧！',
    ),
    t(
      'Chọn cách xưng hô phù hợp với bạn nhé. Bạn cũng có thể tự nhập cách gọi mà mình yêu thích!',
      'Pick how I should address you, or type your own!',
      '选择适合你的称呼，也可以自己输入！',
    ),
    t(
      'Bạn có thể thay đổi tùy thích cho đến khi thật sự hài lòng nhé!',
      'Change anything until you truly love it!',
      '可以一直调整，直到你满意为止！',
    ),
    t(
      'Mình chọn vài điểm dừng cho chuyến đi đầu tiên nhé.',
      'Ready? I can’t wait to start this trip with you!',
      '准备好了吗？我已经迫不及待想和你出发了！',
    ),
  ];
  const bubbles = [
    t(
      'Chào bạn! Chạm tay chào nhau nhé!',
      'Hi there! Tap me to say hello!',
      '你好！点点我打个招呼吧！',
    ),
    t(
      'Đi cùng nhau rồi, bạn gọi mình là gì nhỉ?',
      'What will you call me on our trips?',
      '一起旅行，你想叫我什么？',
    ),
    t(
      'Có tên rồi! Tụi mình làm quen nhé!',
      'I have a name! Let’s get to know each other.',
      '我有名字啦！来认识一下吧！',
    ),
    t(
      'Nhà bạn ở đâu trên quả địa cầu này?',
      'Where on the globe is home for you?',
      '地球上哪个地方是你的家？',
    ),
    t('Còn bạn, mình gọi thế nào cho thân?', 'And what should I call you?', '那我怎么称呼你呢？'),
    '',
    t(
      'Túi đã đầy rồi. Mình đi khám phá Sài Gòn thôi!',
      'Bag packed. Let’s see Saigon together!',
      '行囊收好了，我们一起探索西贡吧！',
    ),
  ];

  const apply = (key: string, values: string[]) =>
    values.map((line, i) => edits?.[i + '.' + key]?.replaceAll('{name}', () => name) ?? line);
  return {
    headings: apply('title', headings),
    hints: apply('hint', hints),
    bubbles: apply('reply', bubbles),
  };
}
export function pageText(t: Translate) {
  return {
    intro: t('Thành phố Hồ Chí Minh', 'Ho Chi Minh City', '胡志明市'),
    cue: t('Cuộn để khám phá', 'Scroll to explore', '滚动探索'),
    footer: t('Sổ tay thực địa Sài Gòn', 'Saigon field guide', '西贡探索指南'),
    journey: t(
      'Chọn một chủ đề rồi trả lời 10 câu để mình xếp lịch cho bạn.',
      'Pick one theme. I’ll use 10 questions to plan your day.',
      '选择一个主题，回答十个问题，我来安排行程。',
    ),
    explore: t('Khám phá', 'Explore', '探索'),
    city: t('Sài Gòn', 'Saigon', '西贡'),
    lens: t('Ống kính AI', 'Lens AI', 'Lens AI'),
    quest: t('Thử thách Sài Gòn', 'Saigon Quest', '西贡挑战'),
    passport: t('Hộ chiếu của tôi', 'My passport', '我的护照'),
    passes: t('Chọn thẻ khám phá', 'Choose a pass', '选择探索卡'),
    group: t('Điểm Giao Thoa', 'Common Ground', '共同兴趣'),
    dashboard: t('Chuyến đi của tôi', 'My trips', '我的旅行'),
    login: t('Đăng nhập', 'Sign in', '登录'),
    register: t('Tạo tài khoản', 'Create account', '注册'),
  };
}
export type PageText = ReturnType<typeof pageText>;
