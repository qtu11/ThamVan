import type { Theme } from './types';

/**
 * "Vị Sài Gòn" – the Taste discovery theme.
 * Ten questions about flavours, eating habits, food culture and safety.
 */
export const taste: Theme = {
  id: 'taste',
  name: ['Vị Sài Gòn', 'The Taste of Saigon', '西贡味道'],
  intro: [
    'Cùng nếm thử Sài Gòn: khẩu vị của bạn, món muốn thử, văn hóa ẩm thực và những điều cần tránh để ăn uống an toàn.',
    'Taste Saigon with me: your flavours, the dishes you want to try, the food culture, and what to avoid so every meal is safe.',
    '一起品味西贡：你的口味、想尝的菜、饮食文化，以及为了吃得安心需要避开的食材。',
  ],
  questions: [
    {
      id: 't01',
      kind: 'one',
      scene: [
        'Linh vật xuất hiện bên một bàn ăn đầy món Việt; từng món lần lượt hiện ra thật hấp dẫn.',
        'The mascot appears at a table full of Vietnamese dishes, each one appearing in turn.',
        '吉祥物出现在摆满越南菜的餐桌旁，一道道菜诱人地依次出现。',
      ],
      ask: [
        'Ôi, nhắc đến Sài Gòn là mình nghĩ ngay đến đồ ăn! Bữa ăn đầu tiên của cậu ở đây sẽ là món nào? Để mình xem có món nào khiến cậu phải xuýt xoa không nhé!',
        'Oh, Saigon always makes me think of food! If this were your first meal in the city, what would you want most? Let’s see if something makes you go “wow”!',
        '啊，说到西贡我就想到吃的！如果这是你在这里的第一餐，你最想尝什么？看看有没有哪道菜会让你惊叹吧！',
      ],
      reply: [
        'Ôi, món này đúng là một lựa chọn đáng thử! Mình sẽ tìm những quán phù hợp để cậu thưởng thức.',
        'Oh, that is a choice worth trying! I’ll look for the right places for you to enjoy it.',
        '哦，这真是个值得一试的选择！我会帮你找合适的店。',
      ],
      options: [
        {
          id: 't01-a',
          label: ['Phở', 'Phở', '河粉'],
          like: ['food'],
          hours: 45,
        },
        {
          id: 't01-b',
          label: ['Bánh mì', 'Bánh mì (Vietnamese baguette)', '越式法棍三明治'],
          like: ['food'],
          hours: 30,
        },
        {
          id: 't01-c',
          label: ['Cơm tấm', 'Cơm tấm (broken rice)', '碎米饭'],
          like: ['food'],
          hours: 45,
        },
        {
          id: 't01-d',
          label: ['Bún thịt nướng', 'Bún thịt nướng (grilled-pork noodles)', '烤肉米粉'],
          like: ['food'],
          hours: 45,
        },
        {
          id: 't01-e',
          label: ['Hủ tiếu', 'Hủ tiếu (rice-noodle soup)', '粿条汤'],
          like: ['food'],
          hours: 45,
        },
        {
          id: 't01-f',
          label: ['Bánh xèo', 'Bánh xèo (crispy pancake)', '越南煎饼'],
          like: ['food'],
          hours: 40,
        },
        {
          id: 't01-g',
          label: ['Món ăn địa phương khác', 'Another local dish', '其他本地菜'],
          like: ['food', 'local'],
          style: 0,
        },
        {
          id: 't01-h',
          label: ['Mình muốn thử món bất ngờ!', 'Surprise me!', '我想尝点惊喜的！'],
          reply: [
            'Được luôn! Vậy mình sẽ dành một vài bất ngờ ẩm thực cho cậu. Biết đâu cậu lại tìm được món yêu thích mới!',
            'You got it! I’ll save a few food surprises for you. You might just find a new favourite!',
            '没问题！我为你准备几份美食惊喜，说不定你会找到新的最爱！',
          ],
          style: 0,
          pace: 1,
        },
      ],
    },
    {
      id: 't02',
      kind: 'one',
      scene: [
        'Linh vật cầm một chiếc khay; hai khung cảnh hiện ra: một bàn đầy món nhỏ và một bữa ăn thư thả.',
        'The mascot holds a tray as two scenes appear: a table crowded with small dishes, and a leisurely meal.',
        '吉祥物端着一个托盘，眼前浮现两种场景：摆满小碟的桌子和一顿悠闲的饭。',
      ],
      ask: [
        'Cậu thích thử thật nhiều món trong một ngày hay muốn ngồi lại thưởng thức từng bữa thật trọn vẹn? Mỗi kiểu đều có cái thú riêng đấy!',
        'Do you like tasting lots of dishes in one day, or sitting down to enjoy each meal fully? Each has its own charm!',
        '你喜欢一天尝很多道菜，还是坐下来把每一餐慢慢吃完整？两种各有乐趣！',
      ],
      options: [
        {
          id: 't02-a',
          label: [
            'Food tour: thử nhiều món ở nhiều địa điểm',
            'Food tour: many dishes, many stops',
            '美食之旅：多点多尝',
          ],
          reply: [
            'Vậy chúng ta sẽ cần một chiếc bụng thật khỏe đấy! Mình sẽ tìm những món có thể kết hợp thành một tuyến ăn uống.',
            'Then we’ll need a hearty appetite! I’ll find dishes that string together into one food trail.',
            '那我们得有个好胃口！我会把能串成一条美食路线的菜找出来。',
          ],
          like: ['food', 'local'],
          hours: 180,
          pace: 2,
        },
        {
          id: 't02-b',
          label: [
            'Slow dining: thưởng thức từng bữa thư thả',
            'Slow dining: savour each meal',
            '慢食：慢慢享用每一餐',
          ],
          reply: [
            'Mình hiểu rồi, cậu muốn tận hưởng không khí và món ăn chứ không phải chạy đua với thời gian.',
            'I get it: you want to enjoy the atmosphere and the food, not race the clock.',
            '明白了，你想享受氛围和美食，而不是跟时间赛跑。',
          ],
          like: ['food'],
          hours: 90,
          pace: 0,
        },
        {
          id: 't02-c',
          label: [
            'Street food: khám phá hàng quán đường phố',
            'Street food: explore roadside stalls',
            '街头美食：逛路边小摊',
          ],
          reply: [
            'Sài Gòn có rất nhiều hàng quán đường phố thú vị. Mình sẽ ưu tiên những địa điểm gần gũi và đặc trưng.',
            'Saigon is full of great street stalls. I’ll favour the down-to-earth, distinctive ones.',
            '西贡有很多有趣的路边摊，我会优先选择亲切又有特色的小店。',
          ],
          like: ['food', 'local'],
          hours: 120,
          budget: 0,
          pace: 1,
        },
        {
          id: 't02-d',
          label: [
            'Local food: ăn như người dân địa phương',
            'Local food: eat like a local',
            '本地味道：像当地人一样吃',
          ],
          reply: [
            'Vậy mình sẽ tìm những nơi người địa phương thường ghé nhé!',
            'Then I’ll look for the spots locals actually go to!',
            '那我就去找当地人常去的地方！',
          ],
          like: ['food', 'local'],
          hours: 90,
          pace: 1,
        },
        {
          id: 't02-e',
          label: ['Kết hợp tất cả!', 'A bit of everything!', '全都想要！'],
          reply: [
            'Một chuyến đi vừa ăn ngon vừa khám phá được nhiều điều. Nghe hấp dẫn đấy!',
            'A trip that is both delicious and full of discoveries. That sounds great!',
            '一路吃得好又能发现很多，听起来很棒！',
          ],
          like: ['food', 'cafe', 'local'],
          hours: 240,
          pace: 1,
        },
      ],
    },
    {
      id: 't03',
      kind: 'many',
      scene: [
        'Linh vật đưa ra những biểu tượng vị giác, kèm hình nguyên liệu và món ăn tương ứng.',
        'The mascot shows taste icons with matching ingredients and dishes.',
        '吉祥物拿出各种味觉图标，配上对应的食材和菜品。',
      ],
      ask: [
        'Mỗi người lại có một khẩu vị riêng. Có người thích vị thanh nhẹ, có người lại mê món đậm đà. Còn cậu thì sao? Mình muốn tìm những món thật hợp gu cậu.',
        'Everyone has their own taste. Some love light, clean flavours; others crave something rich. What about you? I want to find dishes that really suit you.',
        '每个人口味都不同。有人喜欢清淡，有人偏爱浓郁。你呢？我想找到真正合你口味的菜。',
      ],
      reply: [
        'Đã rõ! Mình sẽ dựa vào khẩu vị này để gợi ý món ăn, nhưng vẫn để dành một chút bất ngờ cho cậu nhé.',
        'Got it! I’ll use these flavours to suggest dishes, while still keeping a little surprise for you.',
        '明白了！我会根据这些口味推荐菜，同时留一点惊喜给你。',
      ],
      options: [
        { id: 't03-a', label: ['Thanh nhẹ', 'Light and clean', '清淡'], like: ['food'] },
        { id: 't03-b', label: ['Đậm đà', 'Rich and savoury', '浓郁'], like: ['food'] },
        { id: 't03-c', label: ['Cay nồng', 'Spicy and bold', '辛辣'], like: ['food'] },
        { id: 't03-d', label: ['Chua ngọt', 'Sweet and sour', '酸甜'], like: ['food'] },
        { id: 't03-e', label: ['Béo thơm', 'Creamy and fragrant', '香浓'], like: ['food'] },
        {
          id: 't03-f',
          label: [
            'Không có khẩu vị cố định, mình thích thử món mới',
            'No fixed taste, I love trying new things',
            '口味不固定，喜欢尝新',
          ],
          like: ['food'],
          style: 0,
        },
      ],
    },
    {
      id: 't04',
      kind: 'one',
      scene: [
        'Linh vật trong một quán cà phê nhỏ, xung quanh là hình ảnh cà phê phin, quán vỉa hè và chung cư cũ.',
        'The mascot sits in a small café surrounded by images of phin coffee, pavement stalls and old apartments.',
        '吉祥物坐在一家小咖啡馆里，周围是滴漏咖啡、路边摊和老公寓的画面。',
      ],
      ask: [
        'Cậu biết không, cà phê ở Sài Gòn không chỉ là một thức uống đâu. Có người thích ngồi vỉa hè ngắm phố, có người lại thích tìm những quán nhỏ trong chung cư cũ. Cậu muốn trải nghiệm kiểu nào?',
        'You know, coffee in Saigon is more than a drink. Some sit on the pavement watching the street; others seek tiny cafés inside old apartments. Which experience do you want?',
        '你知道吗，西贡的咖啡不只是饮料。有人喜欢坐在路边看街景，有人喜欢钻进老公寓里的小店。你想体验哪一种？',
      ],
      reply: [
        'Nghe có vẻ hợp với một buổi dạo phố đấy! Mình sẽ tìm những quán có không gian và trải nghiệm đúng với lựa chọn của cậu.',
        'That sounds perfect for a day of wandering! I’ll find cafés whose space and experience match your choice.',
        '听起来很适合逛街的一天！我会找符合你选择、空间和体验都对的咖啡馆。',
      ],
      options: [
        {
          id: 't04-a',
          label: ['Cà phê vỉa hè', 'Pavement coffee', '路边咖啡'],
          like: ['cafe', 'local'],
          hours: 30,
        },
        {
          id: 't04-b',
          label: ['Cà phê phin truyền thống', 'Traditional phin coffee', '传统滴漏咖啡'],
          like: ['cafe', 'culture'],
          hours: 30,
        },
        {
          id: 't04-c',
          label: [
            'Những quán cà phê trong chung cư cũ',
            'Cafés inside old apartments',
            '老公寓里的咖啡馆',
          ],
          like: ['cafe', 'architecture'],
          hours: 45,
        },
        {
          id: 't04-d',
          label: ['Quán cà phê mang phong cách cổ điển', 'A classic-style café', '复古风咖啡馆'],
          like: ['cafe'],
          hours: 40,
        },
        {
          id: 't04-e',
          label: ['Quán có kiến trúc độc đáo', 'A café with striking architecture', '建筑独特的咖啡馆'],
          like: ['cafe', 'architecture'],
          hours: 45,
        },
        {
          id: 't04-f',
          label: ['Mình không ưu tiên cà phê', 'Coffee isn’t a priority for me', '我不太在意咖啡'],
        },
      ],
    },
    {
      id: 't05',
      kind: 'one',
      scene: [
        'Linh vật mở một cuốn sổ có nhiều hình ảnh không gian quán ăn.',
        'The mascot opens a notebook full of restaurant interiors.',
        '吉祥物翻开一本满是餐厅环境照片的笔记本。',
      ],
      ask: [
        'Giờ đến chuyện chọn quán nhé! Nếu món ăn đều ngon như nhau, cậu sẽ chọn nơi có không gian như thế nào? Mình muốn tìm một địa điểm mà cậu vừa ăn ngon vừa thấy thoải mái.',
        'Now let’s pick a place! If the food were equally good everywhere, what kind of space would you choose? I want somewhere you enjoy both the meal and the mood.',
        '现在来选店吧！如果各家的菜一样好吃，你会选什么样的环境？我想找一个吃得香也坐得舒服的地方。',
      ],
      reply: [
        'Được rồi! Mình sẽ chú ý cả không gian lẫn món ăn khi tìm địa điểm cho cậu. Có vẻ chúng ta đang dần tìm được gu ẩm thực rồi đấy!',
        'Alright! I’ll weigh both the setting and the food when picking places. We’re getting closer to your taste!',
        '好！找地方时我会兼顾环境和菜品。我们越来越懂你的口味了！',
      ],
      options: [
        {
          id: 't05-a',
          label: ['Quán bình dân, gần gũi', 'A friendly, casual eatery', '亲切的平民小店'],
          like: ['food', 'local'],
          budget: 0,
        },
        {
          id: 't05-b',
          label: ['Quán ăn lâu đời', 'A long-standing eatery', '老字号餐馆'],
          like: ['food', 'culture'],
          budget: 1,
        },
        {
          id: 't05-c',
          label: [
            'Quán trong chợ hoặc khu phố ẩm thực',
            'A stall in a market or food street',
            '市场或美食街里的店',
          ],
          like: ['food', 'local'],
          budget: 0,
        },
        {
          id: 't05-d',
          label: ['Nhà hàng đẹp, thoải mái', 'A beautiful, comfortable restaurant', '环境漂亮舒适的餐厅'],
          like: ['food'],
          budget: 2,
        },
        {
          id: 't05-e',
          label: ['Quán có câu chuyện văn hóa riêng', 'A place with its own cultural story', '有独特文化故事的店'],
          like: ['food', 'culture'],
          budget: 1,
        },
        {
          id: 't05-f',
          label: [
            'Không quan trọng không gian, món ăn ngon là được',
            'The setting doesn’t matter, good food is enough',
            '环境不重要，好吃就行',
          ],
          like: ['food'],
          style: 0,
        },
      ],
    },
    {
      id: 't06',
      kind: 'many',
      scene: [
        'Linh vật cầm một chiếc bảng ghi chú, các loại thực phẩm xuất hiện thành biểu tượng.',
        'The mascot holds a notepad as different foods appear as icons.',
        '吉祥物拿着记事板，各种食材化作图标出现。',
      ],
      ask: [
        'Trước khi tìm quán, mình muốn biết có món nào cậu không thích hoặc không muốn ăn không. Mình không muốn đưa cậu đến một nơi toàn những món cậu chẳng muốn thử đâu!',
        'Before we pick places, is there anything you dislike or would rather not eat? I don’t want to take you somewhere full of dishes you don’t want to try!',
        '找店之前，我想知道有没有你不喜欢或不想吃的。我可不想带你去一个全是你不愿尝试的菜的地方！',
      ],
      reply: [
        'Rồi, mình đã hiểu! Mình sẽ phân biệt rõ những món cậu không thích với những món có thể gây dị ứng nhé. Hai điều này không giống nhau đâu.',
        'Got it! I’ll keep what you dislike separate from what might cause an allergy. Those are two different things.',
        '明白了！我会把你不喜欢的和可能引起过敏的分开。这两者并不一样。',
      ],
      options: [
        { id: 't06-a', label: ['Hải sản', 'Seafood', '海鲜'] },
        { id: 't06-b', label: ['Nội tạng', 'Offal', '内脏'] },
        { id: 't06-c', label: ['Đồ sống', 'Raw food', '生食'] },
        { id: 't06-d', label: ['Thịt bò', 'Beef', '牛肉'] },
        { id: 't06-e', label: ['Thịt heo', 'Pork', '猪肉'] },
        { id: 't06-f', label: ['Thịt gà', 'Chicken', '鸡肉'] },
        { id: 't06-g', label: ['Món quá cay', 'Very spicy food', '太辣的菜'] },
        {
          id: 't06-h',
          label: [
            'Không có, mình muốn thử nhiều món',
            'Nothing, I want to try many things',
            '没有，我想多试试',
          ],
          like: ['food', 'local'],
        },
        { id: 't06-i', label: ['Khác', 'Other', '其他'], style: 0 },
      ],
    },
    {
      id: 't07',
      kind: 'one',
      required: true,
      ask: [
        'Bạn có dị ứng thực phẩm không? Khi chưa chắc chắn về thành phần món ăn, mình sẽ bỏ qua các quán ăn và cà phê trong lịch tự động.',
        'Any food allergies? If ingredients are uncertain, I’ll leave restaurants and cafés out of the automatic plan.',
        '你有食物过敏吗？如果食材不确定，我会在自动行程中跳过餐馆和咖啡店。',
      ],
      options: [
        {
          id: 't07-a',
          label: [
            'Tôi không bị dị ứng thực phẩm',
            'I have no food allergies',
            '我没有食物过敏',
          ],
        },
        {
          id: 't07-b',
          label: [
            'Tôi có dị ứng',
            'I have allergies',
            '我有过敏',
          ],
        },
        {
          id: 't07-c',
          label: ['Tôi chưa chắc chắn', 'I’m not sure yet', '我还不确定'],
        },
      ],
    },
    {
      id: 't08',
      kind: 'one',
      scene: [
        'Linh vật mở một chiếc ví nhỏ, các thẻ giá món ăn xuất hiện.',
        'The mascot opens a small wallet as price tags for dishes appear.',
        '吉祥物打开小钱包，菜品的价签浮现出来。',
      ],
      ask: [
        'Mình muốn tìm những quán vừa ngon vừa phù hợp với ngân sách của cậu. Thông thường, cậu muốn dành khoảng bao nhiêu cho một bữa ăn?',
        'I want to find places that are both good and kind to your budget. Roughly how much do you usually want to spend on one meal?',
        '我想找又好吃又符合你预算的店。通常一顿饭你愿意花多少？',
      ],
      reply: [
        'Đã rõ! Mình sẽ ưu tiên những địa điểm nằm trong khoảng này, nhưng vẫn có thể gợi ý một trải nghiệm đặc biệt nếu thật sự đáng thử.',
        'Got it! I’ll favour places in that range, though I may still suggest a special experience if it’s truly worth it.',
        '明白！我会优先推荐这个价位的地方，但若真有值得一试的特别体验，也会推荐给你。',
      ],
      options: [
        {
          id: 't08-a',
          label: ['Dưới 100.000 VNĐ', 'Under 100,000 VND', '10万越南盾以下'],
          budget: 0,
        },
        {
          id: 't08-b',
          label: ['100.000–250.000 VNĐ', '100,000–250,000 VND', '10万–25万越南盾'],
          budget: 1,
        },
        {
          id: 't08-c',
          label: ['250.000–500.000 VNĐ', '250,000–500,000 VND', '25万–50万越南盾'],
          budget: 2,
        },
        {
          id: 't08-d',
          label: ['Trên 500.000 VNĐ', 'Over 500,000 VND', '50万越南盾以上'],
          budget: 2,
        },
        {
          id: 't08-e',
          label: ['Linh hoạt tùy trải nghiệm', 'Flexible, depends on the experience', '看体验而定'],
          style: 0,
        },
      ],
    },
    {
      id: 't09',
      kind: 'one',
      scene: [
        'Linh vật đội nón đầu bếp, các hoạt động ẩm thực xuất hiện thành thẻ hình.',
        'The mascot dons a chef’s hat as food experiences appear as picture cards.',
        '吉祥物戴上厨师帽，各种美食体验变成图片卡片。',
      ],
      ask: [
        'Nếu chỉ ăn thôi thì có lẽ vẫn chưa đủ để hiểu hết văn hóa ẩm thực Sài Gòn. Cậu có muốn thử một hoạt động nào đó ngoài việc thưởng thức món ăn không?',
        'Eating alone may not be enough to understand Saigon’s food culture. Is there an activity beyond tasting dishes you’d like to try?',
        '光是吃可能还不够了解西贡的饮食文化。除了品尝菜品，你想试试什么活动吗？',
      ],
      reply: [
        'Nghe thú vị đấy! Mình sẽ tìm những trải nghiệm có thể giúp cậu không chỉ thưởng thức mà còn hiểu thêm về câu chuyện phía sau món ăn.',
        'That sounds fun! I’ll look for experiences that let you not only taste, but also understand the story behind the food.',
        '听起来很有趣！我会找那些不仅让你品尝，还能了解美食背后故事的体验。',
      ],
      options: [
        {
          id: 't09-a',
          label: ['Food tour bằng xe máy', 'Motorbike food tour', '摩托车美食之旅'],
          like: ['food', 'local'],
          hours: 180,
          pace: 2,
        },
        {
          id: 't09-b',
          label: [
            'Khám phá chợ và thử món địa phương',
            'Explore a market and taste local dishes',
            '逛市场、尝本地菜',
          ],
          like: ['food', 'local'],
          hours: 120,
          budget: 0,
        },
        {
          id: 't09-c',
          label: ['Tham gia lớp học nấu món Việt', 'Join a Vietnamese cooking class', '参加越南菜烹饪课'],
          like: ['food', 'culture'],
          hours: 150,
          style: 1,
        },
        {
          id: 't09-d',
          label: ['Tìm hiểu cách pha cà phê phin', 'Learn to brew phin coffee', '学冲越南滴漏咖啡'],
          like: ['cafe'],
          hours: 60,
        },
        {
          id: 't09-e',
          label: [
            'Thưởng thức ẩm thực trong không gian truyền thống',
            'Dine in a traditional setting',
            '在传统空间用餐',
          ],
          like: ['food', 'culture', 'architecture'],
          hours: 90,
          pace: 0,
        },
        {
          id: 't09-f',
          label: [
            'Mình chỉ muốn tự do khám phá các quán ăn',
            'I just want to wander and discover food spots',
            '我只想自由地逛吃',
          ],
          like: ['food', 'local'],
          pace: 1,
          style: 0,
        },
      ],
    },
    {
      id: 't10',
      kind: 'text',
      scene: [
        'Linh vật cầm một chiếc thực đơn, phía trên có ô tìm kiếm và các hình món ăn gợi ý.',
        'The mascot holds a menu with a search box and suggested dish pictures.',
        '吉祥物拿着菜单，上面有搜索框和推荐菜品图片。',
      ],
      ask: [
        'Trước khi mình khép lại cuốn sổ ẩm thực, có món nào cậu đã nghe tên từ trước nhưng chưa có dịp thử không? Hoặc một quán nào đó cậu từng thấy trên mạng và muốn ghé? Kể mình nghe nhé!',
        'Before I close the food notebook: is there a dish you’ve heard of but never tried? Or a place you saw online and want to visit? Tell me!',
        '在合上美食笔记本之前：有没有听过却没机会尝的菜？或者在网路上看到、想去试试的店？说给我听吧！',
      ],
      hint: [
        'Tên món ăn · Loại đồ uống · Quán ăn cụ thể · Món từng thấy trên mạng xã hội',
        'Dish name · Drink · A specific restaurant · Something you saw on social media',
        '菜名 · 饮品 · 具体某家店 · 在社交媒体上看到的菜',
      ],
      reply: [
        'Để mình tìm thử nhé! Biết đâu chúng ta sẽ tìm được đúng nơi cậu đang mong muốn.',
        'Let me look into it! We might just find exactly what you’re hoping for.',
        '让我找找看！说不定能找到你正想要的。',
      ],
    },
  ],
};
