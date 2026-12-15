import type { Theme } from './types';

export const footprints: Theme = {
  id: 'footprints',
  name: ['Dấu Chân Sài Thành', 'The Footprints of Saigon', '西贡足迹'],
  intro: [
    'Khám phá Sài Gòn qua các giai đoạn lịch sử, công trình, nhân vật và những câu chuyện đã tạo nên thành phố.',
    'Explore Saigon through the eras, landmarks, people and stories that shaped the city.',
    '透过历史阶段、建筑、人物与故事，探索塑造了这座城市的西贡。',
  ],
  questions: [
    {
      id: 'f01',
      kind: 'one',
      scene: [
        'Linh vật mở chiếc đồng hồ bỏ túi; hình ảnh Sài Gòn qua từng thời kỳ lần lượt hiện ra.',
        'The mascot opens a pocket watch; images of Saigon from each era appear one by one.',
        '吉祥物打开怀表，各个时期的西贡影像依次浮现。',
      ],
      ask: [
        'Cậu có bao giờ tò mò Sài Gòn ngày xưa trông như thế nào không? Nếu được chọn một cánh cửa thời gian, cậu muốn bước vào thời kỳ nào trước?',
        'Ever wonder what old Saigon looked like? If you could pick one time door, which era would you step into first?',
        '你有没有好奇过从前的西贡是什么样子？如果能选一扇时光之门，你想先进哪个时代？',
      ],
      options: [
        {
          id: 'f01-a',
          label: ['Sài Gòn những ngày đầu hình thành', 'Saigon in its earliest days', '西贡初建之时'],
          reply: [
            'Một lựa chọn thú vị! Mình sẽ đưa cậu về những ngày Sài Gòn còn mang dáng dấp của một đô thị mới hình thành nhé.',
            'What a fun choice! I will take you back to the days when Saigon was still a young, forming town.',
            '有趣的选择！我带你回到西贡还是一座初生城市的日子。',
          ],
          like: ['culture'],
        },
        {
          id: 'f01-b',
          label: ['Sài Gòn thời Pháp thuộc', 'Saigon under French rule', '法属时期的西贡'],
          reply: [
            'Ồ, vậy là cậu thích những dấu ấn của một Sài Gòn xưa với nhiều công trình kiến trúc đặc biệt rồi!',
            'Oh, so you like the traces of old Saigon and its distinctive architecture!',
            '哦，看来你喜欢老西贡的印记和那些独特的建筑！',
          ],
          like: ['architecture', 'culture'],
        },
        {
          id: 'f01-c',
          label: ['Sài Gòn trước năm 1975', 'Saigon before 1975', '1975 年前的西贡'],
          reply: [
            'Có rất nhiều câu chuyện đáng khám phá trong giai đoạn này. Mình sẽ giúp cậu tìm những dấu tích còn được lưu giữ nhé.',
            'There are so many stories worth exploring in this period. I will help you find the traces still kept today.',
            '这个时期有太多值得探索的故事。我会帮你找到留存至今的遗迹。',
          ],
          like: ['culture', 'local'],
        },
        {
          id: 'f01-d',
          label: ['Sài Gòn sau năm 1975', 'Saigon after 1975', '1975 年后的西贡'],
          reply: [
            'Vậy mình sẽ cùng nhìn lại cách thành phố thay đổi và phát triển qua từng giai đoạn nhé!',
            'Then let us look at how the city changed and grew, stage by stage!',
            '那我们一起看看这座城市如何一步步变化与发展吧！',
          ],
          like: ['local', 'culture'],
        },
        {
          id: 'f01-e',
          label: ['Sài Gòn hiện đại', 'Modern Saigon', '现代西贡'],
          reply: [
            'Một Sài Gòn năng động với nhiều đổi thay đang chờ cậu đấy!',
            'A lively, ever-changing Saigon is waiting for you!',
            '一个充满活力、不断变化的西贡在等你！',
          ],
          like: ['local'],
        },
        {
          id: 'f01-f',
          label: ['Mình muốn khám phá tất cả!', 'I want to explore it all!', '我想全都探索！'],
          reply: [
            'Tham vọng ghê! Vậy mình sẽ thử kết nối các giai đoạn thành một chuyến du hành xuyên thời gian nhé!',
            'Ambitious! Let me try to weave all the eras into one trip through time!',
            '好大的野心！那我试着把各个时代串成一趟穿越时光的旅程吧！',
          ],
          like: ['culture', 'architecture', 'local'],
        },
      ],
    },
    {
      id: 'f02',
      kind: 'many',
      scene: [
        'Linh vật mở cuốn album ảnh; những công trình lịch sử hiện ra thành các tấm ảnh có thể vuốt qua.',
        'The mascot opens a photo album; historic landmarks appear as swipeable photos.',
        '吉祥物翻开相册，历史建筑化作一张张可滑动的照片。',
      ],
      ask: [
        'Mình vừa tìm được vài địa điểm lưu giữ dấu ấn rất đặc biệt của Sài Gòn. Có nơi ai cũng biết, cũng có nơi ít được nhắc đến. Cậu muốn ghé thăm những đâu?',
        'I just found some places that hold very special traces of Saigon. Some are famous, others rarely mentioned. Which would you like to visit?',
        '我刚找到几个保存着西贡独特印记的地方。有些家喻户晓，有些很少被提起。你想去哪几个？',
      ],
      options: [
        {
          id: 'f02-a',
          label: ['Dinh Độc Lập', 'Independence Palace', '独立宫'],
          reply: [
            'Những địa điểm này đúng là dấu mốc đáng nhớ của thành phố. Mình sẽ ưu tiên tìm hiểu câu chuyện phía sau từng nơi cho cậu.',
            'These are truly memorable milestones of the city. I will dig into the story behind each one for you.',
            '这些确实是城市难忘的里程碑。我会优先为你挖掘每个地方背后的故事。',
          ],
          like: ['culture', 'architecture'],
        },
        {
          id: 'f02-b',
          label: ['Bưu điện Trung tâm Sài Gòn', 'Saigon Central Post Office', '西贡中央邮局'],
          reply: [
            'Những địa điểm này đúng là dấu mốc đáng nhớ của thành phố. Mình sẽ ưu tiên tìm hiểu câu chuyện phía sau từng nơi cho cậu.',
            'These are truly memorable milestones of the city. I will dig into the story behind each one for you.',
            '这些确实是城市难忘的里程碑。我会优先为你挖掘每个地方背后的故事。',
          ],
          like: ['architecture'],
        },
        {
          id: 'f02-c',
          label: ['Nhà thờ Đức Bà', 'Notre-Dame Cathedral', '圣母大教堂'],
          reply: [
            'Những địa điểm này đúng là dấu mốc đáng nhớ của thành phố. Mình sẽ ưu tiên tìm hiểu câu chuyện phía sau từng nơi cho cậu.',
            'These are truly memorable milestones of the city. I will dig into the story behind each one for you.',
            '这些确实是城市难忘的里程碑。我会优先为你挖掘每个地方背后的故事。',
          ],
          like: ['faith', 'architecture'],
        },
        {
          id: 'f02-d',
          label: ['Bảo tàng Chứng tích Chiến tranh', 'War Remnants Museum', '战争遗迹博物馆'],
          reply: [
            'Những địa điểm này đúng là dấu mốc đáng nhớ của thành phố. Mình sẽ ưu tiên tìm hiểu câu chuyện phía sau từng nơi cho cậu.',
            'These are truly memorable milestones of the city. I will dig into the story behind each one for you.',
            '这些确实是城市难忘的里程碑。我会优先为你挖掘每个地方背后的故事。',
          ],
          like: ['culture'],
        },
        {
          id: 'f02-e',
          label: ['Bảo tàng Thành phố Hồ Chí Minh', 'Ho Chi Minh City Museum', '胡志明市博物馆'],
          reply: [
            'Những địa điểm này đúng là dấu mốc đáng nhớ của thành phố. Mình sẽ ưu tiên tìm hiểu câu chuyện phía sau từng nơi cho cậu.',
            'These are truly memorable milestones of the city. I will dig into the story behind each one for you.',
            '这些确实是城市难忘的里程碑。我会优先为你挖掘每个地方背后的故事。',
          ],
          like: ['culture'],
        },
        {
          id: 'f02-f',
          label: [
            'Những công trình lịch sử ít được biết đến',
            'Little-known historic buildings',
            '鲜为人知的历史建筑',
          ],
          reply: [
            'Ồ, cậu có vẻ thích những điều ít người để ý nhỉ! Mình cũng rất thích kiểu khám phá này. Đôi khi những câu chuyện hay nhất lại nằm ở những nơi không quá đông khách.',
            'Oh, you like the details others overlook! I love that kind of exploring. Sometimes the best stories sit where the crowds are thin.',
            '哦，你似乎偏爱别人不留意的细节！我也很喜欢这种探索。有时候最精彩的故事就藏在人不多的地方。',
          ],
          like: ['local', 'architecture'],
        },
      ],
    },
    {
      id: 'f03',
      kind: 'one',
      scene: [
        'Linh vật mở cuốn sách 3D; sáu quyển sách nhỏ với biểu tượng riêng hiện ra.',
        'The mascot opens a 3D book; six little volumes with their own icons appear.',
        '吉祥物打开一本 3D 书，六本各有图标的小书浮现。',
      ],
      ask: [
        'Giả sử Sài Gòn là một cuốn sách thật lớn, mỗi chương kể về một điều khác nhau. Cậu muốn đọc chương nào trước?',
        'Imagine Saigon is one big book, each chapter about something else. Which chapter would you read first?',
        '假设西贡是一本大书，每一章讲一件不同的事。你想先读哪一章？',
      ],
      reply: [
        'Mình tò mò không biết điều gì khiến cậu muốn tìm hiểu nhất. Mình sẽ theo mạch đó để chọn câu chuyện và địa điểm phù hợp nhé!',
        'I am curious what draws you most. I will follow that thread when picking stories and places!',
        '我很好奇什么最吸引你。我会顺着这条线去挑选故事和地点！',
      ],
      options: [
        {
          id: 'f03-a',
          label: [
            'Những sự kiện lịch sử quan trọng',
            'Major historical events',
            '重要的历史事件',
          ],
          reply: [
            'Vậy mình sẽ tìm những câu chuyện giúp cậu hiểu vì sao Sài Gòn có diện mạo như ngày hôm nay.',
            'Then I will look for stories that explain why Saigon looks the way it does today.',
            '那我会寻找能解释西贡为何是今日模样的故事。',
          ],
          like: ['culture'],
        },
        {
          id: 'f03-b',
          label: [
            'Cuộc sống của người dân qua từng thời kỳ',
            'Daily life across the eras',
            '各时期人们的生活',
          ],
          reply: [
            'Mình thích lựa chọn này! Lịch sử không chỉ nằm trong sách vở mà còn được lưu giữ trong cuộc sống của từng người.',
            'I like this choice! History lives not only in books but in the everyday lives of people.',
            '我喜欢这个选择！历史不仅在书本里，也藏在每个人的生活中。',
          ],
          like: ['local'],
        },
        {
          id: 'f03-c',
          label: [
            'Các nhân vật nổi tiếng trong lịch sử',
            'Famous historical figures',
            '历史上著名的人物',
          ],
          reply: [
            'Hay đấy! Mỗi nhân vật đều có thể mở ra một góc nhìn khác về thành phố.',
            'Nice! Every figure can open a different view of the city.',
            '不错！每个人物都能打开看这座城市的一个新视角。',
          ],
          like: ['culture'],
        },
        {
          id: 'f03-d',
          label: ['Những câu chuyện về các công trình', 'Stories behind the buildings', '建筑背后的故事'],
          reply: [
            'Vậy chúng ta sẽ thử đọc lịch sử qua những bức tường, mái nhà và kiến trúc nhé!',
            'Then let us read history through walls, roofs and architecture!',
            '那我们就透过墙壁、屋顶和建筑来读历史吧！',
          ],
          like: ['architecture'],
        },
        {
          id: 'f03-e',
          label: [
            'Sự thay đổi của Sài Gòn qua thời gian',
            'How Saigon changed over time',
            '西贡随时间的变迁',
          ],
          like: ['culture'],
        },
        {
          id: 'f03-f',
          label: [
            'Những giai thoại và câu chuyện ít người biết',
            'Anecdotes and little-known stories',
            '轶事与鲜为人知的故事',
          ],
          reply: [
            'Cậu thích những câu chuyện bất ngờ phải không? Mình có thể tìm những câu chuyện ít được kể hơn đấy!',
            'You like surprising stories, right? I can find ones that are rarely told!',
            '你喜欢意外的故事，对吧？我能找到那些少有人讲的！',
          ],
          like: ['local'],
        },
      ],
    },
    {
      id: 'f04',
      kind: 'many',
      scene: [
        'Linh vật cầm một tấm ảnh cũ, kéo thanh trượt để hình ảnh chuyển từ quá khứ sang hiện tại.',
        'The mascot holds an old photo and drags a slider to shift the image from past to present.',
        '吉祥物拿着一张旧照片，拖动滑块让画面从过去切换到如今。',
      ],
      ask: [
        'Cậu thử nhìn bức ảnh này xem! Cùng một góc phố nhưng qua thời gian, mọi thứ có thể đã thay đổi rất nhiều. Nếu được dạo quanh Sài Gòn xưa, cậu muốn khám phá những không gian nào?',
        'Look at this photo! The same street corner, but over time so much may have changed. If you could wander old Saigon, which spaces would you explore?',
        '看看这张照片！同一个街角，随时间推移可能已变了很多。若能漫步老西贡，你想探索哪些空间？',
      ],
      reply: [
        'À, mình bắt đầu hình dung được kiểu không gian cậu thích rồi! Mình sẽ tìm những nơi còn lưu giữ dấu vết của thời gian, đặc biệt là những địa điểm có tư liệu hình ảnh để cậu so sánh.',
        'Ah, I am starting to picture the kind of space you like! I will look for places that still hold traces of time, especially ones with photo archives you can compare.',
        '啊，我开始明白你喜欢什么样的空间了！我会寻找仍留有时间痕迹的地方，尤其是那些有影像资料可供你对照的地点。',
      ],
      options: [
        {
          id: 'f04-a',
          label: ['Những con đường lâu đời', 'Old streets', '老街'],
          like: ['local'],
        },
        {
          id: 'f04-b',
          label: ['Những khu nhà và chung cư cũ', 'Old houses and apartment blocks', '老房子与老公寓'],
          like: ['architecture', 'local'],
        },
        {
          id: 'f04-c',
          label: ['Những khu chợ truyền thống', 'Traditional markets', '传统市场'],
          like: ['food', 'local'],
        },
        {
          id: 'f04-d',
          label: ['Những con hẻm mang dấu ấn lịch sử', 'Alleys marked by history', '带着历史印记的小巷'],
          like: ['local'],
        },
        {
          id: 'f04-e',
          label: [
            'Những địa điểm từng xuất hiện trong tư liệu xưa',
            'Places that appear in old records',
            '曾在旧资料中出现的地点',
          ],
          like: ['culture'],
        },
      ],
    },
    {
      id: 'f05',
      kind: 'one',
      scene: [
        'Linh vật cầm micro; phía sau lần lượt xuất hiện các nhân vật minh họa.',
        'The mascot holds a microphone; illustrated characters appear behind, one after another.',
        '吉祥物拿着麦克风，身后依次浮现插画人物。',
      ],
      ask: [
        'Mình có thể kể về Sài Gòn bằng nhiều cách lắm. Nhưng nghe câu chuyện từ một người từng sống qua những thời kỳ ấy chắc chắn sẽ có cảm giác rất khác. Cậu muốn nghe từ góc nhìn nào?',
        'I can tell the story of Saigon in many ways. But hearing it from someone who lived through those eras feels different. Whose view would you like?',
        '我可以用很多方式讲西贡。但听经历过那些年代的人亲口讲述，感觉一定不同。你想听谁的视角？',
      ],
      reply: [
        'Mỗi góc nhìn đều mở ra một Sài Gòn khác nhau. Mình sẽ chọn cách kể phù hợp nhất với cậu!',
        'Each view opens a different Saigon. I will pick the way of telling that fits you best!',
        '每个视角都打开一个不同的西贡。我会挑最适合你的讲述方式！',
      ],
      options: [
        {
          id: 'f05-a',
          label: [
            'Một người dân Sài Gòn sống lâu năm',
            'A longtime Saigon resident',
            '一位久居西贡的本地人',
          ],
          reply: [
            'Những ký ức đời thường đôi khi quý giá lắm. Mình sẽ ưu tiên những câu chuyện gần gũi, chân thật.',
            'Everyday memories can be precious. I will favor warm, honest stories.',
            '日常记忆有时格外珍贵。我会优先选择亲切而真实的故事。',
          ],
          like: ['local'],
        },
        {
          id: 'f05-b',
          label: ['Một nhân vật lịch sử', 'A historical figure', '一位历史人物'],
          reply: [
            'Vậy mình sẽ đưa cậu đến gần hơn với những con người đã góp phần tạo nên lịch sử.',
            'Then I will bring you closer to the people who helped make history.',
            '那我会带你更近距离地认识那些书写历史的人。',
          ],
          like: ['culture'],
        },
        {
          id: 'f05-c',
          label: [
            'Một kiến trúc sư hoặc nhà nghiên cứu',
            'An architect or researcher',
            '一位建筑师或研究者',
          ],
          reply: [
            'Cậu thích tìm hiểu có chiều sâu nhỉ! Mình sẽ ưu tiên thông tin có nguồn tư liệu rõ ràng.',
            'You like going deep! I will prioritize information with clear sources.',
            '你喜欢深入探究！我会优先选择有清晰来源的信息。',
          ],
          like: ['architecture', 'culture'],
        },
        {
          id: 'f05-d',
          label: [
            'Một người từng chứng kiến sự thay đổi của thành phố',
            'Someone who witnessed the city change',
            '一位见证过城市变化的人',
          ],
          like: ['local'],
        },
        {
          id: 'f05-e',
          label: [
            'Những câu chuyện được ghi lại qua tư liệu lịch sử',
            'Stories recorded in historical archives',
            '通过历史资料记录下来的故事',
          ],
          reply: [
            'Một lựa chọn rất cẩn thận! Mình sẽ chú trọng những câu chuyện có hình ảnh và tài liệu để cậu dễ kiểm chứng.',
            'A careful choice! I will focus on stories backed by images and documents you can check.',
            '很谨慎的选择！我会侧重有图像和文献、便于你查证的故事。',
          ],
          like: ['culture'],
        },
      ],
    },
    {
      id: 'f06',
      kind: 'scale',
      scene: [
        'Linh vật cầm đồng hồ cát; một thanh thời gian xuất hiện và linh vật di chuyển theo mốc thời gian.',
        'The mascot holds an hourglass; a time bar appears and the mascot moves along it.',
        '吉祥物拿着沙漏，一条时间轴出现，它随刻度移动。',
      ],
      ask: [
        'Khi ghé một địa điểm lịch sử, có người chỉ muốn nghe câu chuyện chính rồi đi tiếp, nhưng cũng có người thích dành thật nhiều thời gian để khám phá từng chi tiết. Cậu thuộc kiểu nào?',
        'At a historic site, some just want the main story and move on, while others love to spend a long time on every detail. Which are you?',
        '参观历史景点时，有人只想听主线故事就继续前行，也有人愿意花很长时间探索每个细节。你是哪一种？',
      ],
      reply: [
        'Được rồi! Mình sẽ dựa vào khoảng thời gian này để chọn địa điểm và sắp xếp nội dung khám phá vừa đủ, tránh khiến cậu phải vội vàng.',
        'Got it! I will use this to pick places and pace the content so you never have to rush.',
        '明白了！我会据此挑选地点、安排探索内容，让你不必匆匆忙忙。',
      ],
      options: [
        {
          id: 'f06-a',
          label: ['5–10 phút · Nghe câu chuyện chính', '5–10 min · Just the main story', '5–10 分钟 · 只听主线故事'],
          hours: 1,
        },
        {
          id: 'f06-b',
          label: ['15–30 phút · Tìm hiểu thêm chi tiết', '15–30 min · A few more details', '15–30 分钟 · 多了解一些细节'],
          hours: 2,
        },
        {
          id: 'f06-c',
          label: ['30–60 phút · Khám phá sâu', '30–60 min · Deep exploration', '30–60 分钟 · 深入探索'],
          hours: 4,
        },
        {
          id: 'f06-d',
          label: [
            'Trên 60 phút · Mình muốn dành thời gian thật lâu',
            'Over 60 min · I want to take my time',
            '60 分钟以上 · 我想慢慢待很久',
          ],
          hours: 6,
        },
      ],
    },
    {
      id: 'f07',
      kind: 'one',
      scene: [
        'Linh vật ghé sát màn hình, đưa ngón tay lên miệng như đang bật mí bí mật; trên bản đồ hiện những điểm sáng chưa được mở khóa.',
        'The mascot leans close and raises a finger to its lips; unopened glowing points appear on a map.',
        '吉祥物凑近屏幕，竖起手指放在嘴边，地图上浮现尚未解锁的光点。',
      ],
      ask: [
        'Suỵt… mình biết một vài nơi không quá nổi tiếng nhưng lại có những câu chuyện rất hay. Cậu có muốn cùng mình khám phá những góc Sài Gòn ít người biết không?',
        'Shh… I know a few places that are not famous but hold great stories. Want to explore the quieter corners of Saigon with me?',
        '嘘……我知道几个不太出名、却很有故事的地方。想和我一起去探索西贡少有人知的角落吗？',
      ],
      reply: [
        'Nếu vậy, mình sẽ không chỉ tìm những địa điểm nổi tiếng mà còn thử mở ra một vài điểm dừng bất ngờ cho cậu nữa nhé!',
        'Then I will look beyond the famous spots and open up a few surprise stops for you too!',
        '那么我不仅会找著名景点，还会为你开启几个意外的停留点！',
      ],
      options: [
        {
          id: 'f07-a',
          label: ['Chỉ những địa điểm nổi tiếng', 'Only the famous places', '只去著名景点'],
          like: ['culture'],
        },
        {
          id: 'f07-b',
          label: ['Kết hợp nổi tiếng và ít người biết', 'A mix of famous and hidden', '著名与冷门混合'],
          like: ['culture', 'local'],
        },
        {
          id: 'f07-c',
          label: ['Ưu tiên những nơi ít khách du lịch', 'Prefer places with few tourists', '优先少有游客的地方'],
          like: ['local'],
          pace: 0,
        },
        {
          id: 'f07-d',
          label: [
            'Cứ chọn nơi nào có câu chuyện thú vị nhất!',
            'Whatever has the best story!',
            '哪里的故事最有趣就去哪！',
          ],
          style: 0,
        },
      ],
    },
    {
      id: 'f08',
      kind: 'many',
      scene: [
        'Linh vật đứng trước một bảo tàng; các biểu tượng trải nghiệm lần lượt xuất hiện.',
        'The mascot stands before a museum; experience icons pop up one by one.',
        '吉祥物站在博物馆前，各种体验图标依次出现。',
      ],
      ask: [
        'Nếu đến một địa điểm lịch sử, cậu muốn chỉ ngắm nhìn hay còn muốn thử thêm những hoạt động khác? Mình có vài ý tưởng đây!',
        'At a historic site, do you just want to look around, or try other activities too? I have a few ideas!',
        '到访历史景点时，你是只想看看，还是想尝试更多活动？我有几个点子！',
      ],
      reply: [
        'Hay quá! Mình sẽ tìm những nơi có hoạt động phù hợp. Nếu có audio guide hoặc triển lãm thú vị, mình sẽ ưu tiên giới thiệu cho cậu.',
        'Great! I will look for places with the right activities. If there is a good audio guide or exhibition, I will put it first.',
        '太好了！我会寻找活动合适的地方。若有不错的语音导览或展览，我会优先推荐给你。',
      ],
      options: [
        {
          id: 'f08-a',
          label: ['Tham quan không gian bên trong', 'Tour the interior', '参观内部空间'],
        },
        {
          id: 'f08-b',
          label: ['Nghe thuyết minh hoặc audio guide', 'Listen to a guide or audio tour', '听讲解或语音导览'],
        },
        {
          id: 'f08-c',
          label: ['Xem hình ảnh và tư liệu lịch sử', 'See photos and historical documents', '观看图像与历史资料'],
        },
        {
          id: 'f08-d',
          label: [
            'Tham gia triển lãm hoặc hoạt động trải nghiệm',
            'Join an exhibition or hands-on activity',
            '参加展览或体验活动',
          ],
        },
        {
          id: 'f08-e',
          label: ['Chụp ảnh và lưu lại kỷ niệm', 'Take photos to remember it', '拍照留念'],
        },
        {
          id: 'f08-f',
          label: [
            'Đọc câu chuyện chuyên sâu về địa điểm',
            'Read the in-depth story of the place',
            '阅读该地点的深度故事',
          ],
        },
      ],
    },
    {
      id: 'f09',
      kind: 'one',
      scene: [
        'Linh vật trải một tấm bản đồ lớn; ba đến bốn tuyến đường hiện ra, mỗi tuyến có hình minh họa riêng.',
        'The mascot spreads a big map; three or four routes appear, each with its own illustration.',
        '吉祥物铺开一张大地图，三四条路线浮现，各有专属插画。',
      ],
      ask: [
        'Giờ thử tưởng tượng nhé: nếu dành riêng một ngày cho lịch sử Sài Gòn, cậu muốn chuyến đi của mình diễn ra như thế nào? Mình đã phác thảo vài hành trình rồi.',
        'Now imagine: if you gave a whole day to Saigon history, how would you like the trip to unfold? I have sketched a few routes.',
        '现在想象一下：若把一整天交给西贡的历史，你希望旅程怎样展开？我已经草拟了几条路线。',
      ],
      reply: [
        'Vậy là chúng ta đã có một hướng đi khá rõ rồi! Mình sẽ ưu tiên những địa điểm có thể kết nối thành tuyến đường thuận tiện.',
        'Now we have a clear direction! I will favor places that link into a convenient route.',
        '现在我们方向很清楚了！我会优先选择能串成顺路路线的地点。',
      ],
      options: [
        {
          id: 'f09-a',
          label: [
            'Hành trình những công trình biểu tượng',
            'A route of iconic landmarks',
            '标志建筑路线',
          ],
          like: ['architecture', 'culture'],
          pace: 1,
        },
        {
          id: 'f09-b',
          label: [
            'Hành trình những con phố và dấu tích xưa',
            'A route of old streets and traces',
            '老街与旧迹路线',
          ],
          like: ['local', 'architecture'],
          pace: 0,
        },
        {
          id: 'f09-c',
          label: [
            'Hành trình bảo tàng và tư liệu lịch sử',
            'A route of museums and archives',
            '博物馆与史料路线',
          ],
          like: ['culture'],
          pace: 0,
        },
        {
          id: 'f09-d',
          label: [
            'Hành trình kết hợp nhiều thời kỳ',
            'A route across many eras',
            '跨越多个时代的路线',
          ],
          like: ['culture', 'local'],
          pace: 1,
        },
      ],
    },
    {
      id: 'f10',
      kind: 'text',
      scene: [
        'Linh vật chuẩn bị đóng cuốn sách lịch sử nhưng dừng lại, quay sang người dùng.',
        'The mascot is about to close the history book but stops and turns to you.',
        '吉祥物正要合上历史书，却停下来转向你。',
      ],
      ask: [
        'Trước khi khép lại chuyến du hành thời gian, mình muốn hỏi thêm một điều. Có nhân vật, công trình hay câu chuyện nào cậu nhất định muốn khám phá mà mình chưa nhắc đến không?',
        'Before we close this trip through time, one more thing: is there a person, building or story you must explore that I have not mentioned?',
        '在结束这趟时光之旅前，我还想问一句：有没有哪个人物、建筑或故事是你一定要探索、而我还没提到的？',
      ],
      hint: [
        'Một nhân vật cụ thể · Một công trình cụ thể · Một câu chuyện hoặc sự kiện · Một địa điểm đã nghe qua · Một mong muốn khác',
        'A specific person · A specific building · A story or event · A place you have heard of · Something else you wish for',
        '某个人物 · 某座建筑 · 某个故事或事件 · 听说过的地方 · 其他愿望',
      ],
      reply: [
        'Cảm ơn cậu đã chia sẻ! Mình sẽ ghi lại mong muốn này để tìm những địa điểm phù hợp nhất nhé.',
        'Thanks for sharing! I will note this wish and look for the places that fit it best.',
        '谢谢你的分享！我会记下这个愿望，去找最合适的地点。',
      ],
    },
  ],
};
