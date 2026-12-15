import type { Theme } from './types';

export const thousand: Theme = {
  id: 'thousand',
  name: ['Sài Gòn Muôn Ngả', 'A Thousand Ways of Saigon', '千面西贡'],
  intro: [
    'Dành cho người muốn trải nghiệm đa dạng, khám phá bất ngờ hoặc chưa biết rõ mình muốn gì.',
    'For anyone who wants a varied experience, unexpected discoveries, or simply does not know yet what they want.',
    '适合想体验多元、喜欢意外发现，或还没想清楚自己想要什么的人。',
  ],
  questions: [
    {
      id: 'm01',
      kind: 'one',
      scene: [
        'Linh vật bay vào giữa màn hình, phía sau là những khung hình về Sài Gòn.',
        'The mascot flies to the centre of the screen, framed by glimpses of Saigon.',
        '吉祥物飞到屏幕中央，身后浮现西贡的各个画面。',
      ],
      ask: [
        'Chào nhà thám hiểm! Nếu mình mở ra một ngày thật đặc biệt ở Sài Gòn, cậu muốn ngày ấy trông như thế nào? Cứ chọn điều đầu tiên khiến cậu hứng thú nhé!',
        'Hi, explorer! If I could open up one truly special day in Saigon, what would it look like? Do not overthink it — pick whatever sparks your interest first!',
        '你好，探险家！如果我能为你在西贡展开特别的一天，你希望那天是什么样子？不用多想，选第一个让你心动的就好！',
      ],
      reply: [
        'Ồ, mình đã có một hình dung đầu tiên về chuyến đi rồi! Nhưng đừng lo, chúng ta còn nhiều điều thú vị để khám phá nữa.',
        'Ooh, I am already picturing your trip! Do not worry, there is plenty more to discover.',
        '哦，我已经对旅程有了第一个画面！别担心，还有更多有趣的东西等着我们。',
      ],
      options: [
        {
          id: 'm01-a',
          label: ['Một ngày khám phá văn hóa.', 'A day of culture and discovery.', '文化探索的一天。'],
          like: ['culture'],
        },
        {
          id: 'm01-b',
          label: ['Một ngày ăn uống và cà phê.', 'A day of food and coffee.', '美食与咖啡的一天。'],
          like: ['food', 'cafe'],
          budget: 1,
        },
        {
          id: 'm01-c',
          label: [
            'Một ngày đi qua những công trình nổi tiếng.',
            'A day among iconic landmarks.',
            '走访著名建筑的一天。',
          ],
          like: ['architecture'],
        },
        {
          id: 'm01-d',
          label: [
            'Một ngày tìm những địa điểm bí mật.',
            'A day hunting hidden spots.',
            '寻找秘密地点的一天。',
          ],
          like: ['local'],
          style: 0,
        },
        {
          id: 'm01-e',
          label: ['Một ngày kết hợp tất cả.', 'A day that combines everything.', '全都来一点的一天。'],
          like: ['culture', 'food', 'architecture', 'local'],
          pace: 1,
        },
      ],
    },
    {
      id: 'm02',
      kind: 'one',
      scene: [
        'Linh vật mở vali, bên trong là các biểu tượng đại diện cho phong cách du lịch.',
        'The mascot opens a suitcase full of icons for different travel styles.',
        '吉祥物打开行李箱，里面是代表各种旅行风格的图标。',
      ],
      ask: [
        'Nếu chuyến đi này có một tính cách riêng, cậu muốn nó mang màu sắc nào nhất? Thư thả, năng động hay đầy bất ngờ?',
        'If this trip had a personality of its own, what colour would it be? Laid-back, energetic, or full of surprises?',
        '如果这趟旅程有自己的性格，你希望它是什么底色？悠闲、活力，还是充满惊喜？',
      ],
      reply: [
        'Rồi! Mình sẽ giữ phong cách này làm định hướng chính khi sắp xếp hành trình. Một chuyến đi phù hợp với nhịp độ của cậu mới là chuyến đi đáng nhớ.',
        'Got it! I will keep this style as the main thread when I shape your route. A trip that matches your rhythm is one you will remember.',
        '好！我会把这个风格作为安排行程的主线。合你节奏的旅程，才最难忘。',
      ],
      options: [
        {
          id: 'm02-a',
          label: ['Nhẹ nhàng và thư thả.', 'Gentle and unhurried.', '轻松从容。'],
          pace: 0,
        },
        {
          id: 'm02-b',
          label: [
            'Năng động và nhiều trải nghiệm.',
            'Energetic and full of experiences.',
            '活力满满，体验丰富。',
          ],
          pace: 2,
        },
        {
          id: 'm02-c',
          label: ['Khám phá văn hóa và lịch sử.', 'Diving into culture and history.', '探索文化与历史。'],
          like: ['culture'],
        },
        {
          id: 'm02-d',
          label: ['Sáng tạo và nghệ thuật.', 'Creative and artistic.', '创意与艺术。'],
          like: ['culture', 'architecture'],
        },
        {
          id: 'm02-e',
          label: ['Phiêu lưu và bất ngờ.', 'Adventure and surprise.', '冒险与惊喜。'],
          pace: 2,
          style: 0,
        },
        {
          id: 'm02-f',
          label: ['Cân bằng giữa mọi thứ.', 'A bit of everything, balanced.', '各方面都均衡。'],
          pace: 1,
        },
      ],
    },
    {
      id: 'm03',
      kind: 'one',
      scene: [
        'Linh vật mở album ảnh: cảnh quan, món ăn, con người và trải nghiệm.',
        'The mascot opens a photo album: landscapes, dishes, people and experiences.',
        '吉祥物翻开相册：风景、美食、人物与体验。',
      ],
      ask: [
        'Khi nhớ về một nơi từng ghé, điều gì ở lại trong ký ức cậu lâu nhất? Một món ăn ngon, một góc phố đẹp hay một cuộc gặp gỡ bất ngờ?',
        'When you remember a place you have visited, what lingers longest? A great dish, a beautiful street corner, or an unexpected encounter?',
        '回想一个去过的地方，什么让你记得最久？一道美味、一个漂亮的街角，还是一次意外的相遇？',
      ],
      reply: [
        'Mình hiểu rồi! Mình sẽ ưu tiên những địa điểm có thể tạo ra kiểu kỷ niệm mà cậu yêu thích nhất.',
        'I see! I will favour places that create the kind of memory you love most.',
        '明白了！我会优先选择能留下你最喜欢的那种回忆的地方。',
      ],
      options: [
        {
          id: 'm03-a',
          label: ['Cảnh quan và kiến trúc.', 'Landscapes and architecture.', '风景与建筑。'],
          like: ['architecture', 'nature'],
        },
        {
          id: 'm03-b',
          label: ['Món ăn và hương vị.', 'Food and flavour.', '美食与味道。'],
          like: ['food'],
        },
        {
          id: 'm03-c',
          label: ['Con người và câu chuyện.', 'People and their stories.', '人与故事。'],
          like: ['local'],
        },
        {
          id: 'm03-d',
          label: ['Những hoạt động trải nghiệm.', 'Hands-on experiences.', '体验活动。'],
          like: ['local', 'culture'],
        },
        {
          id: 'm03-e',
          label: ['Cảm giác và không khí nơi đó.', 'The feeling and atmosphere.', '那里的感觉与氛围。'],
          pace: 0,
        },
        {
          id: 'm03-f',
          label: [
            'Những điều bất ngờ mình tình cờ tìm thấy.',
            'Unexpected things found by chance.',
            '偶然发现的意外惊喜。',
          ],
          style: 0,
        },
      ],
    },
    {
      id: 'm04',
      kind: 'one',
      scene: [
        'Linh vật đứng giữa hai cánh cửa: một dẫn đến nơi nổi tiếng, một dẫn đến góc phố ít người biết.',
        'The mascot stands between two doors: one leads to famous places, the other to corners few people know.',
        '吉祥物站在两扇门之间：一扇通向著名地点，一扇通向少有人知的街角。',
      ],
      ask: [
        'Mình có hai cánh cửa dành cho cậu. Một cánh dẫn đến những địa điểm nổi tiếng mà ai cũng muốn ghé, cánh còn lại dẫn đến những nơi ít người biết hơn. Cậu muốn mở cánh cửa nào?',
        'I have two doors for you. One opens onto famous places everyone wants to see; the other onto corners few people know. Which one do you want to open?',
        '我为你准备了两扇门。一扇通向人人想去的著名地点，另一扇通向少有人知的角落。你想打开哪一扇？',
      ],
      reply: [
        'Được thôi! Mình sẽ cân bằng giữa những nơi đáng ghé và những điểm dừng bất ngờ. Cậu cứ chuẩn bị tinh thần khám phá nhé!',
        'All right! I will balance the must-sees with unexpected stops. Get ready to explore!',
        '没问题！我会在值得一看的地方和意外的小站之间找平衡。准备出发探索吧！',
      ],
      options: [
        {
          id: 'm04-a',
          label: ['Địa điểm nổi tiếng.', 'Famous landmarks.', '著名地点。'],
          like: ['architecture', 'culture'],
        },
        {
          id: 'm04-b',
          label: ['Địa điểm ít người biết.', 'Places few people know.', '少有人知的地方。'],
          like: ['local'],
          style: 0,
        },
        { id: 'm04-c', label: ['Kết hợp hai loại.', 'A mix of both.', '两者结合。'], pace: 1 },
        { id: 'm04-d', label: ['Để mình quyết định!', 'You decide for me!', '你来决定！'], style: 0 },
      ],
    },
    {
      id: 'm05',
      kind: 'many',
      scene: [
        'Linh vật tung lên các biểu tượng trải nghiệm, thẻ hoạt động xuất hiện xung quanh.',
        'The mascot tosses experience icons into the air and activity cards appear around them.',
        '吉祥物抛出体验图标，活动卡片在周围浮现。',
      ],
      ask: [
        'Nếu không bị giới hạn trong một chủ đề, cậu muốn thử những hoạt động nào trong chuyến đi? Mình có một danh sách khá thú vị đây!',
        'If you were not limited to one theme, which activities would you want to try? I have a pretty tempting list!',
        '如果不限于一个主题，你想尝试哪些活动？我这儿有一份相当有趣的清单！',
      ],
      reply: [
        'Chọn được khá nhiều rồi đấy! Mình sẽ thử kết hợp các hoạt động này sao cho chuyến đi đa dạng nhưng không bị quá dày đặc.',
        'That is quite a selection! I will combine them so the trip feels varied without being packed to the brim.',
        '选得不少了！我会把这些活动搭配起来，让旅程丰富但不至于太赶。',
      ],
      options: [
        { id: 'm05-a', label: ['Tour ẩm thực.', 'Food Tour.', '美食之旅。'], like: ['food'] },
        { id: 'm05-b', label: ['Dạo phố.', 'City Walk.', '城市漫步。'], like: ['local'] },
        { id: 'm05-c', label: ['Tour lịch sử.', 'Historical Tour.', '历史之旅。'], like: ['culture'] },
        {
          id: 'm05-d',
          label: ['Tour nhiếp ảnh.', 'Photography Tour.', '摄影之旅。'],
          like: ['architecture'],
        },
        {
          id: 'm05-e',
          label: ['Trải nghiệm văn hóa.', 'Cultural Experience.', '文化体验。'],
          like: ['culture'],
        },
        {
          id: 'm05-f',
          label: ['Bảo tàng và nghệ thuật.', 'Museum & Art Tour.', '博物馆与艺术之旅。'],
          like: ['culture'],
        },
        {
          id: 'm05-g',
          label: [
            'Khám phá đời sống địa phương.',
            'Local Life Discovery.',
            '本地生活探索。',
          ],
          like: ['local'],
        },
        {
          id: 'm05-h',
          label: ['Khám phá nơi ẩn giấu.', 'Hidden Places Exploration.', '隐秘地点探索。'],
          like: ['local'],
          style: 0,
        },
      ],
    },
    {
      id: 'm06',
      kind: 'one',
      scene: [
        'Linh vật chỉ vào một chiếc đồng hồ lớn, cảnh thành phố chuyển từ sáng sớm đến tối.',
        'The mascot points at a giant clock as the city shifts from dawn to night.',
        '吉祥物指着一只大钟，城市景象从清晨流转到夜晚。',
      ],
      ask: [
        'Mỗi thời điểm trong ngày lại có một vẻ đẹp riêng. Buổi sáng có những con phố vừa thức giấc, còn buổi tối lại có một Sài Gòn rất khác. Cậu thích khám phá vào lúc nào?',
        'Every hour has its own beauty: morning streets just waking up, or a very different Saigon at night. When do you like to explore?',
        '一天中每个时刻都有自己的美：清晨是刚醒来的街道，夜晚又是另一个西贡。你喜欢什么时候去探索？',
      ],
      reply: [
        'Đã rõ! Mình sẽ cân nhắc thời gian hoạt động của từng địa điểm để không đưa cậu đến một nơi vào lúc không phù hợp.',
        'Noted! I will check each place’s opening hours so you never arrive at the wrong time.',
        '明白！我会留意每个地点的开放时间，不让你在不合适的时候白跑一趟。',
      ],
      options: [
        { id: 'm06-a', label: ['Sáng sớm.', 'Early morning.', '清晨。'], pace: 0 },
        { id: 'm06-b', label: ['Buổi sáng.', 'Morning.', '上午。'] },
        { id: 'm06-c', label: ['Buổi trưa.', 'Midday.', '中午。'] },
        { id: 'm06-d', label: ['Buổi chiều.', 'Afternoon.', '下午。'] },
        { id: 'm06-e', label: ['Buổi tối.', 'Evening.', '晚上。'] },
        {
          id: 'm06-f',
          label: [
            'Cả ngày, miễn lịch trình hợp lý.',
            'All day, as long as the plan makes sense.',
            '一整天，只要行程安排合理。',
          ],
          pace: 2,
        },
      ],
    },
    {
      id: 'm07',
      kind: 'one',
      scene: [
        'Linh vật cầm một chiếc bản đồ có các dấu hỏi; vài hộp quà bí mật xuất hiện.',
        'The mascot holds a map covered in question marks; a few mystery gift boxes appear.',
        '吉祥物拿着一张布满问号的地图，几个神秘礼盒浮现。',
      ],
      ask: [
        'Cậu có thích những điểm dừng bất ngờ không? Đôi khi một nơi mình chưa từng nghe tên lại trở thành kỷ niệm đáng nhớ nhất đấy! Nhưng mình cũng không muốn làm cậu bất ngờ quá mức đâu.',
        'Do you like surprise stops? Sometimes a place you have never heard of becomes the best memory! But I do not want to spring too much on you.',
        '你喜欢意外的停靠点吗？有时一个从未听过的地方，反而会成为最难忘的回忆！不过我也不想给你太多意外。',
      ],
      reply: [
        'Vậy mình đã biết nên tạo bất ngờ ở mức nào rồi! Mình sẽ giữ những điểm đặc biệt cho cậu, nhưng vẫn đảm bảo cậu nắm được hành trình chính.',
        'Now I know exactly how much surprise to add! I will keep some special stops for you while keeping the main route clear.',
        '现在我知道该加多少惊喜了！我会为你保留特别的小站，同时让你清楚主线行程。',
      ],
      options: [
        {
          id: 'm07-a',
          label: ['Rất thích những bất ngờ!', 'I love surprises!', '非常喜欢惊喜！'],
          style: 0,
        },
        {
          id: 'm07-b',
          label: ['Có, nhưng chỉ một vài điểm.', 'Yes, but just a few stops.', '可以，但只来几个就好。'],
          style: 0,
        },
        {
          id: 'm07-c',
          label: ['Mình muốn biết trước địa điểm.', 'I want to know the places in advance.', '我想提前知道地点。'],
          style: 1,
        },
        {
          id: 'm07-d',
          label: ['Ưu tiên lịch trình rõ ràng.', 'I prefer a clear plan.', '优先清晰的行程。'],
          style: 1,
        },
      ],
    },
    {
      id: 'm08',
      kind: 'scale',
      scene: [
        'Linh vật đứng cạnh con đường nhiều điểm dừng; kéo thanh trượt, số điểm trên bản đồ thay đổi.',
        'The mascot stands by a road with many stops; dragging the slider changes the number of pins on the map.',
        '吉祥物站在一条有许多停靠点的路旁；拖动滑块，地图上的点数随之变化。',
      ],
      ask: [
        'Mình đang tính toán số điểm đến để cậu không bị quá mệt. Có người thích đi thật nhiều nơi trong ngày, có người lại muốn dành thời gian lâu hơn ở từng điểm. Cậu muốn chọn kiểu nào?',
        'I am working out how many stops you can enjoy without wearing yourself out. Some people want to cover a lot in a day; others prefer to linger. Which sounds like you?',
        '我在盘算停几个点才不会让你太累。有人喜欢一天跑很多地方，有人喜欢在一个地方多待一会儿。你选哪种？',
      ],
      reply: [
        'Được rồi! Mình sẽ cân nhắc cả khoảng cách giữa các địa điểm để số lượng điểm đến không khiến cậu phải di chuyển quá vội.',
        'Got it! I will weigh the distances too, so the number of stops never has you rushing.',
        '好的！我也会考虑各点之间的距离，不让停靠数量把你逼得太赶。',
      ],
      options: [
        {
          id: 'm08-a',
          label: ['2–3 điểm: Thư thả.', '2–3 stops: take it easy.', '2–3 个点：慢慢来。'],
          hours: 3,
          pace: 0,
        },
        {
          id: 'm08-b',
          label: ['4–5 điểm: Cân bằng.', '4–5 stops: balanced.', '4–5 个点：刚刚好。'],
          hours: 5,
          pace: 1,
        },
        {
          id: 'm08-c',
          label: ['6–8 điểm: Khám phá nhiều.', '6–8 stops: see a lot.', '6–8 个点：多看看。'],
          hours: 7,
          pace: 2,
        },
        {
          id: 'm08-d',
          label: [
            'Linh hoạt tùy khoảng cách và thời gian.',
            'Flexible, depending on distance and time.',
            '看距离和时间，灵活安排。',
          ],
          style: 0,
        },
      ],
    },
    {
      id: 'm09',
      kind: 'many',
      scene: [
        'Linh vật mở bản đồ lớn; các chủ đề hiện thành thẻ nhỏ có thể kéo thả để phân bổ ưu tiên.',
        'The mascot opens a big map; themes appear as little cards you can drag to set priorities.',
        '吉祥物展开大地图，各个主题变成可拖动排序的小卡片。',
      ],
      ask: [
        'Mình thử kết hợp lịch sử, ẩm thực, kiến trúc và đời sống địa phương vào cùng một chuyến đi nhé! Nhưng phần nào nên được ưu tiên hơn để hành trình thật sự mang dấu ấn của cậu?',
        'Let us blend history, food, architecture and local life into one trip! But which parts should get more priority so the journey truly feels like you?',
        '我们把历史、美食、建筑和本地生活揉进同一趟旅程吧！但哪些部分更该优先，才能让行程真正带上你的印记？',
      ],
      reply: [
        'Ồ, mình đã thấy được phần nào là trọng tâm của chuyến đi rồi! Mình sẽ dựa vào mức ưu tiên này để điều chỉnh số lượng trải nghiệm trong từng chủ đề.',
        'Ooh, I can see where the heart of your trip lies! I will use these priorities to balance how much of each theme we include.',
        '哦，我已经看出这趟旅程的重心了！我会按这些优先顺序来调整各主题的体验数量。',
      ],
      options: [
        { id: 'm09-a', label: ['Lịch sử.', 'History.', '历史。'], like: ['culture'] },
        { id: 'm09-b', label: ['Ẩm thực.', 'Food.', '美食。'], like: ['food'] },
        { id: 'm09-c', label: ['Kiến trúc.', 'Architecture.', '建筑。'], like: ['architecture'] },
        {
          id: 'm09-d',
          label: ['Văn hóa và đời sống.', 'Culture and local life.', '文化与生活。'],
          like: ['culture', 'local'],
        },
        {
          id: 'm09-e',
          label: ['Khám phá bất ngờ.', 'Unexpected discoveries.', '意外探索。'],
          style: 0,
        },
      ],
    },
    {
      id: 'm10',
      kind: 'text',
      scene: [
        'Linh vật bay lên giữa màn hình cùng một chiếc hộp quà; các hình đã chọn ghép thành một bản đồ nhỏ.',
        'The mascot rises to the centre of the screen with a gift box; your chosen images assemble into a little map.',
        '吉祥物带着礼盒飞到屏幕中央；你选过的画面拼成一张小地图。',
      ],
      ask: [
        'Chúng ta đã có khá nhiều ý tưởng cho chuyến đi rồi! Nhưng trước khi bắt đầu, cậu có muốn gửi cho mình một mong muốn đặc biệt nào nữa không? Có thể là một địa điểm, một món ăn hay chỉ đơn giản là một điều cậu muốn trải nghiệm.',
        'We have gathered plenty of ideas! Before we start, is there one special wish you would like to send me? A place, a dish, or simply something you want to experience.',
        '我们已经有不少点子了！出发前，你还有什么特别的心愿想告诉我吗？一个地点、一道菜，或只是想体验的一件事。',
      ],
      hint: [
        'Ví dụ: một địa điểm muốn ghé · một hoạt động muốn trải nghiệm · một món ăn muốn thử · một điều muốn tránh.',
        'For example: a place to visit · an activity to try · a dish to taste · something to avoid.',
        '例如：想去的地点 · 想体验的活动 · 想尝的美食 · 想避开的事情。',
      ],
      reply: [
        'Cảm ơn cậu! Mình sẽ ghép tất cả những mong muốn này lại và chuẩn bị một hành trình mang dấu ấn riêng của cậu nhé!',
        'Thank you! I will weave all of this together and prepare a journey that feels unmistakably yours!',
        '谢谢你！我会把这一切编织起来，为你准备一段带着你独特印记的旅程！',
      ],
    },
  ],
};
