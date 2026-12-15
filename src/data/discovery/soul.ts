import type { Theme } from './types';

export const soul: Theme = {
  id: 'soul',
  name: ['Hồn Phố', 'The Soul of the City', '城市之魂'],
  intro: [
    'Khám phá con người, văn hóa, phong tục, nghệ thuật và nhịp sống địa phương của Sài Gòn.',
    'Meet the people, culture, customs, art and everyday rhythm of Saigon.',
    '走进西贡的人、文化、习俗、艺术与日常生活节奏。',
  ],
  questions: [
    {
      id: 's01',
      kind: 'one',
      scene: [
        'Linh vật đứng giữa khu phố đông người; ảnh đời sống, lễ hội, nghệ thuật và thủ công lần lượt hiện ra.',
        'The mascot stands in a busy street as images of daily life, festivals, art and crafts appear.',
        '吉祥物站在热闹的街区中，生活、节庆、艺术与手工艺的画面依次浮现。',
      ],
      ask: [
        'Muốn hiểu một thành phố thì không thể chỉ nhìn tòa nhà hay con đường. Phải cảm nhận cuộc sống của những người đang sống ở đó nữa. Cậu muốn khám phá Sài Gòn qua những điều gì?',
        'You cannot understand a city by its buildings and streets alone. You have to feel the life of the people who live there. What would you like to discover Saigon through?',
        '想了解一座城市，不能只看建筑和街道。还要感受生活在那里的人。你想通过哪些方面认识西贡？',
      ],
      reply: [
        'Hay đấy! Mỗi lựa chọn đều mở ra một cách nhìn khác về thành phố. Mình sẽ tìm những trải nghiệm giúp cậu cảm nhận được nét riêng của Sài Gòn.',
        'Nice! Each choice opens a different view of the city. I will look for experiences that let you feel what makes Saigon itself.',
        '真好！每个选择都打开一种不同的视角。我会寻找让你感受西贡独特气质的体验。',
      ],
      options: [
        {
          id: 's01-a',
          label: ['Cuộc sống thường ngày của người dân', 'Daily life of local people', '当地人的日常生活'],
          like: ['local'],
        },
        {
          id: 's01-b',
          label: ['Phong tục và tập quán', 'Customs and traditions', '风俗与传统'],
          like: ['culture', 'local'],
        },
        {
          id: 's01-c',
          label: ['Tín ngưỡng và lễ hội', 'Beliefs and festivals', '信仰与节庆'],
          like: ['faith', 'culture'],
        },
        {
          id: 's01-d',
          label: ['Nghệ thuật và biểu diễn', 'Art and performance', '艺术与表演'],
          like: ['culture'],
        },
        {
          id: 's01-e',
          label: ['Nghề thủ công truyền thống', 'Traditional crafts', '传统手工艺'],
          like: ['culture', 'local'],
        },
        {
          id: 's01-f',
          label: ['Chợ và không gian cộng đồng', 'Markets and community spaces', '市场与社区空间'],
          like: ['local', 'food'],
        },
      ],
    },
    {
      id: 's02',
      kind: 'many',
      scene: [
        'Linh vật mở bản đồ khu phố, các địa điểm được đánh dấu bằng biểu tượng văn hóa.',
        'The mascot unfolds a neighbourhood map dotted with cultural icons.',
        '吉祥物展开街区地图，地点以文化图标标记。',
      ],
      ask: [
        'Mình có một tấm bản đồ nhỏ dành riêng cho những không gian văn hóa đây. Nếu có thời gian dạo quanh Sài Gòn, cậu muốn mình dẫn đến những nơi nào?',
        'I have a little map of cultural spaces here. If you have time to wander Saigon, where should I take you?',
        '我这里有一张小地图，专门标出文化空间。如果有时间在西贡逛逛，你想让我带你去哪里？',
      ],
      reply: [
        'Mình sẽ ghi lại những khu vực cậu thích. Biết đâu trên đường đi mình còn bắt gặp nhiều câu chuyện thú vị!',
        'I will note the areas you like. We may run into plenty of good stories along the way!',
        '我会记下你喜欢的区域。说不定路上还会遇到许多有趣的故事！',
      ],
      options: [
        {
          id: 's02-a',
          label: [
            'Chợ Bến Thành và các chợ truyền thống',
            'Ben Thanh and traditional markets',
            '滨城市场与传统市场',
          ],
          like: ['local', 'food'],
        },
        {
          id: 's02-b',
          label: ['Các khu phố người Hoa', 'Chinatown neighbourhoods', '华人街区'],
          like: ['culture', 'local'],
        },
        {
          id: 's02-c',
          label: [
            'Đình, chùa và miếu',
            'Temples, shrines and community houses',
            '寺庙、祠堂与庙宇',
          ],
          like: ['faith', 'architecture'],
        },
        {
          id: 's02-d',
          label: ['Không gian nghệ thuật', 'Art spaces', '艺术空间'],
          like: ['culture'],
        },
        {
          id: 's02-e',
          label: ['Khu phố và con hẻm địa phương', 'Local streets and alleys', '本地街巷'],
          like: ['local'],
        },
        {
          id: 's02-f',
          label: [
            'Những không gian sinh hoạt cộng đồng',
            'Community gathering spaces',
            '社区活动空间',
          ],
          like: ['local', 'culture'],
        },
      ],
    },
    {
      id: 's03',
      kind: 'one',
      scene: [
        'Linh vật vẫy tay chào các nhân vật minh họa, mỗi người mang một câu chuyện riêng.',
        'The mascot waves at illustrated characters, each with a story of their own.',
        '吉祥物向插画人物挥手，每个人都有属于自己的故事。',
      ],
      ask: [
        'Mỗi người dân đều có một câu chuyện riêng. Nếu có cơ hội tìm hiểu cuộc sống địa phương, cậu muốn nghe câu chuyện của ai nhất?',
        'Everyone has a story. If you could learn about local life, whose story would you most like to hear?',
        '每个人都有故事。如果有机会了解当地生活，你最想听谁的故事？',
      ],
      reply: [
        'Mình sẽ tìm người phù hợp để cậu trò chuyện và hiểu thêm về Sài Gòn.',
        'I will find the right person for you to talk with and learn more about Saigon.',
        '我会找到合适的人，让你聊聊，更了解西贡。',
      ],
      options: [
        {
          id: 's03-a',
          label: [
            'Người dân sinh sống lâu năm tại Sài Gòn',
            'Long-time Saigon residents',
            '长期居住在西贡的市民',
          ],
          reply: [
            'Những ký ức đời thường đôi khi là cách tuyệt vời nhất để hiểu một thành phố.',
            'Everyday memories are sometimes the best way to understand a city.',
            '平凡的记忆，有时是了解一座城市最好的方式。',
          ],
          like: ['local'],
        },
        {
          id: 's03-b',
          label: [
            'Nghệ nhân và người làm nghề truyền thống',
            'Artisans and traditional craftworkers',
            '手艺人与传统工匠',
          ],
          reply: [
            'Mình thích lựa chọn này! Có rất nhiều câu chuyện thú vị đằng sau những nghề truyền thống.',
            'I like this one! Traditional crafts carry so many good stories.',
            '我喜欢这个选择！传统手艺背后有许多有趣的故事。',
          ],
          like: ['culture', 'local'],
        },
        {
          id: 's03-c',
          label: ['Người bán hàng ở chợ', 'Market vendors', '市场上的摊贩'],
          reply: [
            'Một khu chợ không chỉ có hàng hóa mà còn có cả nhịp sống và câu chuyện của người bán.',
            'A market is not just goods; it holds the rhythm of life and the stories of the vendors.',
            '市场不只有货物，还有生活的节奏和摊贩的故事。',
          ],
          like: ['local', 'food'],
        },
        {
          id: 's03-d',
          label: ['Người làm nghệ thuật', 'Artists', '艺术工作者'],
          reply: [
            'Vậy mình sẽ tìm những không gian nơi cậu có thể cảm nhận sự sáng tạo của người Sài Gòn.',
            'Then I will find spaces where you can feel the creativity of Saigon.',
            '那我会找一些空间，让你感受西贡人的创造力。',
          ],
          like: ['culture'],
        },
        {
          id: 's03-e',
          label: [
            'Những người lưu giữ lịch sử địa phương',
            'People who keep local history',
            '保存地方历史的人',
          ],
          like: ['culture', 'local'],
        },
        {
          id: 's03-f',
          label: [
            'Mình muốn gặp gỡ nhiều người khác nhau',
            'A mix of different people',
            '想结识不同的人',
          ],
          like: ['local', 'culture'],
        },
      ],
    },
    {
      id: 's04',
      kind: 'one',
      scene: [
        'Linh vật cầm một chiếc vé trải nghiệm; các hoạt động hiện ra như những tấm vé nhỏ.',
        'The mascot holds an experience ticket as activities appear like little tickets.',
        '吉祥物拿着一张体验票，各种活动像小票一样出现。',
      ],
      ask: [
        'Nếu không chỉ đứng nhìn mà còn được trực tiếp tham gia, cậu muốn thử điều gì? Mình nghĩ có những trải nghiệm sẽ khiến chuyến đi đáng nhớ hơn nhiều đấy!',
        'If you could join in rather than just watch, what would you try? Some experiences make a trip far more memorable!',
        '如果不只是旁观，而是亲自参与，你想尝试什么？我觉得有些体验会让旅程难忘得多！',
      ],
      reply: [
        'Nghe hấp dẫn đấy! Mình sẽ ưu tiên những hoạt động mà cậu có thể trực tiếp tham gia thay vì chỉ đứng quan sát.',
        'Sounds great! I will favour hands-on activities over watching from the side.',
        '听起来很棒！我会优先安排你能亲自参与的活动，而不只是旁观。',
      ],
      options: [
        {
          id: 's04-a',
          label: [
            'Tham gia hoạt động văn hóa truyền thống',
            'Join a traditional cultural activity',
            '参加传统文化活动',
          ],
          like: ['culture'],
          hours: 60,
        },
        {
          id: 's04-b',
          label: ['Xem biểu diễn nghệ thuật', 'Watch an art performance', '观看艺术表演'],
          like: ['culture'],
          hours: 90,
        },
        {
          id: 's04-c',
          label: ['Thử làm đồ thủ công', 'Try a craft workshop', '尝试手工艺'],
          like: ['culture', 'local'],
          hours: 90,
          budget: 1,
        },
        {
          id: 's04-d',
          label: ['Tham gia một lớp học văn hóa', 'Join a culture class', '参加文化课程'],
          like: ['culture'],
          hours: 90,
          budget: 1,
        },
        {
          id: 's04-e',
          label: ['Khám phá đời sống ở chợ', 'Explore market life', '探索市场生活'],
          like: ['local', 'food'],
          hours: 45,
        },
        {
          id: 's04-f',
          label: ['Trò chuyện với người địa phương', 'Chat with locals', '与当地人聊天'],
          like: ['local'],
          hours: 30,
        },
      ],
    },
    {
      id: 's05',
      kind: 'one',
      scene: [
        'Linh vật đứng dưới ánh đèn sân khấu; ảnh và video ngắn về nghệ thuật xuất hiện.',
        'The mascot stands in a spotlight as photos and short clips of art appear.',
        '吉祥物站在舞台灯光下，艺术照片和短片浮现。',
      ],
      ask: [
        'Sài Gòn có nhiều loại hình nghệ thuật thú vị lắm! Từ sân khấu truyền thống đến không gian sáng tạo hiện đại. Cậu có muốn dành thời gian khám phá chúng không?',
        'Saigon has so many kinds of art! From traditional stages to modern creative spaces. Want to spend some time exploring them?',
        '西贡有很多有趣的艺术形式！从传统舞台到现代创意空间。想花些时间去探索吗？',
      ],
      reply: [
        'Được rồi! Mình sẽ tìm cả những địa điểm nghệ thuật cố định lẫn sự kiện diễn ra đúng thời điểm cậu đến nhé.',
        'All right! I will look for both fixed art venues and events running while you are here.',
        '好的！我会同时找固定的艺术场所，以及你到来期间正在举办的活动。',
      ],
      options: [
        {
          id: 's05-a',
          label: ['Nghệ thuật cải lương', 'Cai luong opera', '改良剧'],
          like: ['culture'],
          hours: 90,
          budget: 1,
        },
        {
          id: 's05-b',
          label: ['Âm nhạc truyền thống', 'Traditional music', '传统音乐'],
          like: ['culture'],
          hours: 60,
        },
        {
          id: 's05-c',
          label: ['Biểu diễn đường phố', 'Street performance', '街头表演'],
          like: ['culture', 'local'],
          hours: 30,
        },
        {
          id: 's05-d',
          label: ['Nghệ thuật đương đại', 'Contemporary art', '当代艺术'],
          like: ['culture'],
          hours: 60,
        },
        {
          id: 's05-e',
          label: ['Triển lãm và không gian sáng tạo', 'Exhibitions and creative spaces', '展览与创意空间'],
          like: ['culture'],
          hours: 60,
        },
        {
          id: 's05-f',
          label: [
            'Những hoạt động đang diễn ra trong thời gian mình đến',
            'Whatever is on while I am here',
            '我到来期间正在进行的活动',
          ],
          like: ['culture'],
          style: 1,
        },
      ],
    },
    {
      id: 's06',
      kind: 'many',
      scene: [
        'Linh vật cầm một cuốn sổ ghi chép, các biểu tượng văn hóa xuất hiện xung quanh.',
        'The mascot holds a notebook as cultural symbols appear around.',
        '吉祥物拿着笔记本，文化符号在四周浮现。',
      ],
      ask: [
        'Có những nét văn hóa đã tồn tại từ rất lâu nhưng đôi khi ta ít có dịp tìm hiểu. Trong những điều dưới đây, điều gì khiến cậu tò mò nhất?',
        'Some cultural threads have been around forever, yet we rarely get to learn about them. Which of these makes you most curious?',
        '有些文化存在已久，却常常少有机会了解。下面这些，哪一项最让你好奇？',
      ],
      reply: [
        'Mình hiểu rồi! Mình sẽ tìm những địa điểm hoặc hoạt động giúp cậu tiếp cận chủ đề này một cách gần gũi và dễ hiểu nhất.',
        'Got it! I will find places or activities that bring this topic to you in the easiest, most approachable way.',
        '明白了！我会寻找地点或活动，让你最轻松、最亲切地接触这个主题。',
      ],
      options: [
        {
          id: 's06-a',
          label: ['Tết và những ngày lễ truyền thống', 'Tet and traditional holidays', '春节与传统节日'],
          like: ['culture'],
        },
        {
          id: 's06-b',
          label: ['Tín ngưỡng dân gian', 'Folk beliefs', '民间信仰'],
          like: ['faith'],
        },
        {
          id: 's06-c',
          label: ['Văn hóa thờ cúng', 'Ancestor worship', '祭祀文化'],
          like: ['faith'],
        },
        {
          id: 's06-d',
          label: ['Phong tục cưới hỏi', 'Wedding customs', '婚嫁习俗'],
          like: ['culture'],
        },
        {
          id: 's06-e',
          label: ['Văn hóa gia đình', 'Family culture', '家庭文化'],
          like: ['culture', 'local'],
        },
        {
          id: 's06-f',
          label: ['Văn hóa giao tiếp và ứng xử', 'Communication and manners', '沟通与待人接物'],
          like: ['local'],
        },
        {
          id: 's06-g',
          label: [
            'Các cộng đồng văn hóa tại Sài Gòn',
            'Cultural communities of Saigon',
            '西贡的文化社群',
          ],
          like: ['culture', 'local'],
        },
      ],
    },
    {
      id: 's07',
      kind: 'one',
      scene: [
        'Linh vật ngồi bên góc phố, cảnh vật chuyển dần từ buổi chiều sang tối.',
        'The mascot sits on a street corner as the scene shifts from afternoon to evening.',
        '吉祥物坐在街角，景色从午后渐渐转入夜晚。',
      ],
      ask: [
        'Thử tưởng tượng nhé: một buổi chiều không có lịch trình cố định, không cần phải vội vàng. Cậu muốn tận hưởng Sài Gòn theo cách nào?',
        'Imagine an afternoon with no fixed plan and no rush. How would you enjoy Saigon?',
        '想象一下：一个没有固定行程、无需赶时间的午后。你想怎样享受西贡？',
      ],
      reply: [
        'Nghe thật thư thả! Mình sẽ giữ lại một khoảng thời gian để cậu có thể cảm nhận thành phố mà không phải liên tục di chuyển.',
        'That sounds unhurried! I will leave some open time so you can feel the city without constantly moving.',
        '听起来真悠闲！我会留出一段时间，让你不必不停奔波，也能感受这座城市。',
      ],
      options: [
        {
          id: 's07-a',
          label: [
            'Dạo chợ và thưởng thức món địa phương',
            'Wander a market and taste local food',
            '逛市场，品尝当地美食',
          ],
          like: ['food', 'local'],
          hours: 60,
          pace: 1,
        },
        {
          id: 's07-b',
          label: ['Ngồi ở một quán cà phê vỉa hè', 'Sit at a pavement cafe', '坐在路边咖啡馆'],
          like: ['cafe', 'local'],
          hours: 45,
          pace: 0,
          budget: 0,
        },
        {
          id: 's07-c',
          label: ['Khám phá một con hẻm', 'Explore an alley', '探索一条小巷'],
          like: ['local'],
          hours: 45,
          pace: 1,
        },
        {
          id: 's07-d',
          label: ['Xem biểu diễn nghệ thuật', 'Watch an art show', '看艺术表演'],
          like: ['culture'],
          hours: 90,
          budget: 1,
        },
        {
          id: 's07-e',
          label: ['Đi dạo và quan sát nhịp sống', 'Stroll and watch the city move', '散步，观察生活节奏'],
          like: ['local'],
          hours: 30,
          pace: 0,
        },
        {
          id: 's07-f',
          label: ['Tham gia một hoạt động văn hóa', 'Join a cultural activity', '参加文化活动'],
          like: ['culture'],
          hours: 90,
          pace: 1,
          budget: 1,
        },
      ],
    },
    {
      id: 's08',
      kind: 'one',
      scene: [
        'Linh vật xuất hiện với ba nhóm nhân vật minh họa: một người đi một mình, nhóm nhỏ và gia đình.',
        'The mascot appears with three illustrated groups: someone alone, a small group and a family.',
        '吉祥物与三组插画人物同框：独自一人、小团体和家庭。',
      ],
      ask: [
        'Mình có thể gợi ý những trải nghiệm phù hợp với cách cậu muốn khám phá. Cậu thích đi một mình, gặp gỡ người địa phương hay tham gia cùng một nhóm nhỏ?',
        'I can suggest experiences that fit how you like to explore. Do you prefer going alone, meeting locals, or joining a small group?',
        '我可以根据你想探索的方式推荐体验。你喜欢独自前行、结识当地人，还是加入小团体？',
      ],
      reply: [
        'Đã rõ! Mình sẽ ưu tiên những hoạt động phù hợp với hình thức khám phá này để cậu cảm thấy thoải mái nhất.',
        'Got it! I will favour activities that match this way of exploring so you feel most comfortable.',
        '明白了！我会优先安排符合这种探索方式的活动，让你最自在。',
      ],
      options: [
        {
          id: 's08-a',
          label: ['Tự mình khám phá', 'Explore on my own', '独自探索'],
          party: 0,
        },
        {
          id: 's08-b',
          label: ['Đi cùng người dân địa phương', 'Explore with a local', '与当地人同行'],
          like: ['local'],
          party: 1,
        },
        {
          id: 's08-c',
          label: ['Tham gia tour nhóm nhỏ', 'Join a small-group tour', '参加小团游'],
          party: 3,
        },
        {
          id: 's08-d',
          label: ['Đi cùng bạn bè hoặc gia đình', 'Go with friends or family', '与朋友或家人同行'],
          party: 2,
        },
        {
          id: 's08-e',
          label: [
            'Không quan trọng, miễn là trải nghiệm thú vị',
            'Anything, as long as it is fun',
            '无所谓，只要体验有趣',
          ],
        },
      ],
    },
    {
      id: 's09',
      kind: 'one',
      scene: [
        'Linh vật kéo tấm màn bản đồ để lộ những con hẻm và khu phố ít được biết đến.',
        'The mascot pulls back a map curtain to reveal little-known alleys and neighbourhoods.',
        '吉祥物拉开地图的帷幕，露出鲜为人知的小巷与街区。',
      ],
      ask: [
        'Mình có thể đưa cậu đến những nơi không quá nổi tiếng nhưng rất gần gũi với cuộc sống người dân. Cậu có thích kiểu khám phá này không? Đôi khi điều bình dị lại khiến ta nhớ lâu nhất đấy!',
        'I can take you to places that are not famous but feel close to how people live. Do you like that kind of exploring? Sometimes the simplest things stay with us longest!',
        '我可以带你去不太出名、却贴近当地人生活的地方。你喜欢这种探索方式吗？有时最平凡的事物反而最让人难忘！',
      ],
      reply: [
        'Vậy mình sẽ thử kết hợp những địa điểm nổi tiếng với các góc phố đời thường nhé. Một chút quen thuộc, một chút bất ngờ!',
        'Then I will try mixing well-known spots with everyday street corners. A little familiar, a little unexpected!',
        '那我会试着把著名地点与日常街角结合起来。一点熟悉，一点惊喜！',
      ],
      options: [
        {
          id: 's09-a',
          label: [
            'Rất thích, ưu tiên địa điểm địa phương',
            'Yes, prioritise local spots',
            '很喜欢，优先本地地点',
          ],
          like: ['local'],
          pace: 0,
        },
        {
          id: 's09-b',
          label: [
            'Có, nhưng vẫn muốn ghé nơi nổi tiếng',
            'Yes, but keep the famous ones too',
            '可以，但也想去有名的地方',
          ],
          like: ['local'],
          pace: 1,
        },
        {
          id: 's09-c',
          label: [
            'Mình muốn trải nghiệm văn hóa ở những địa điểm dễ tiếp cận',
            'I want culture at easy-to-reach places',
            '我想在交通方便的地方体验文化',
          ],
          like: ['culture'],
          pace: 0,
        },
        {
          id: 's09-d',
          label: [
            'Hãy chọn những nơi phù hợp nhất giúp mình',
            'Just pick the best places for me',
            '帮我选最合适的地方',
          ],
          pace: 1,
          style: 1,
        },
      ],
    },
    {
      id: 's10',
      kind: 'one',
      scene: [
        'Linh vật cầm một chiếc hộp kỷ niệm, bên trong xuất hiện những biểu tượng trải nghiệm.',
        'The mascot holds a keepsake box filled with symbols of experiences.',
        '吉祥物拿着纪念盒，里面浮现体验的符号。',
      ],
      ask: [
        'Trước khi kết thúc chặng khám phá văn hóa, mình muốn hỏi một điều. Sau chuyến đi, điều gì sẽ khiến cậu cảm thấy mình thực sự hiểu hơn về Sài Gòn?',
        'Before this cultural stretch ends, one question. After the trip, what would make you feel you truly understand Saigon better?',
        '在文化探索结束前，我想问一件事。旅程之后，什么会让你觉得自己真正更了解了西贡？',
      ],
      reply: [
        'Mình thích cách cậu nhìn nhận chuyến đi này. Không chỉ là ghé thăm một nơi, mà còn là mang về những câu chuyện và cảm nhận của riêng mình.',
        'I like how you see this trip: not just visiting a place, but bringing home stories and feelings of your own.',
        '我喜欢你看待这趟旅程的方式。不只是到过一个地方，而是带回属于自己的故事与感受。',
      ],
      options: [
        {
          id: 's10-a',
          label: ['Hiểu hơn về con người địa phương', 'Understand local people better', '更了解当地人'],
          like: ['local'],
        },
        {
          id: 's10-b',
          label: ['Biết thêm những phong tục và câu chuyện', 'Learn customs and stories', '了解风俗与故事'],
          like: ['culture'],
        },
        {
          id: 's10-c',
          label: [
            'Được tham gia trải nghiệm văn hóa',
            'Take part in a cultural experience',
            '参与文化体验',
          ],
          like: ['culture'],
          hours: 60,
        },
        {
          id: 's10-d',
          label: ['Có những kỷ niệm đáng nhớ', 'Bring back memorable moments', '留下难忘回忆'],
        },
        {
          id: 's10-e',
          label: [
            'Có thêm góc nhìn về văn hóa Việt Nam',
            'Gain a new view of Vietnamese culture',
            '对越南文化多一层理解',
          ],
          like: ['culture'],
        },
        {
          id: 's10-f',
          label: ['Tất cả những điều đó!', 'All of those!', '以上全部！'],
          like: ['culture', 'local', 'faith'],
        },
      ],
    },
  ],
};
