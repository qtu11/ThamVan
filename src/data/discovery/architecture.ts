import type { Theme } from './types';

export const architecture: Theme = {
  id: 'architecture',
  name: ['Nếp Nhà Phố', 'The Soul of Saigon Architecture', '西贡建筑'],
  intro: [
    'Khám phá kiến trúc, công trình và không gian đô thị Sài Gòn – từ mái ngói cổ đến hẻm nhỏ bất ngờ – qua con mắt nhiếp ảnh và những dấu ấn văn hóa của từng nơi.',
    'Explore the architecture, buildings and urban spaces of Saigon – from old tiled roofs to surprising alleys – through the eye of a photographer and the cultural traces each place keeps.',
    '从老瓦顶到充满惊喜的小巷，以摄影的目光与每处地方的文化印记，探索西贡的建筑、工程与城市空间。',
  ],
  questions: [
    {
      id: 'a01',
      kind: 'one',
      scene: [
        'Linh vật đội một chiếc kính nhỏ, dùng ống nhòm quan sát thành phố; ảnh các công trình lần lượt hiện ra.',
        'The mascot wears tiny glasses and scans the city through binoculars as photos of buildings appear one by one.',
        '吉祥物戴着小小的眼镜，用望远镜观察城市，一栋栋建筑的图片依次浮现。',
      ],
      ask: [
        'Hey! Cậu đã bao giờ ngắm Sài Gòn qua chính những ngôi nhà chưa? Mỗi công trình ở đây đều có một câu chuyện riêng. Để mình dẫn cậu đi một vòng nhé!',
        'Hey! Have you ever looked at Saigon through its houses rather than its streets? Every building here has its own story. Let me show you around!',
        '嘿！你有没有试过不从街道、而是从一栋栋房子去看西贡？这里每座建筑都有自己的故事。让我带你逛一圈吧！',
      ],
      options: [
        {
          id: 'a01-a',
          label: ['Công trình kiến trúc Pháp', 'French colonial buildings', '法式建筑'],
          reply: [
            'Ồ, cậu thích những công trình mang dấu ấn kiến trúc châu Âu nhỉ! Mình sẽ tìm những địa điểm có mặt tiền, mái vòm và chi tiết kiến trúc đặc trưng.',
            'Oh, you like buildings with a European touch! I will look for places with distinctive facades, domes and architectural details.',
            '哦，你喜欢带有欧洲印记的建筑！我会去找那些有特色立面、穹顶和建筑细节的地方。',
          ],
          like: ['architecture'],
        },
        {
          id: 'a01-b',
          label: ['Biệt thự và nhà cổ', 'Old villas and heritage houses', '老别墅与古宅'],
          reply: [
            'Gu của cậu có vẻ hơi hoài niệm nhỉ! Những ngôi nhà cổ thường có nhiều chi tiết thú vị, từ ban công, cửa sổ đến họa tiết trang trí.',
            'Your taste leans nostalgic! Old houses are full of curious details, from balconies and windows to decorative motifs.',
            '你的品味似乎有些怀旧！老房子里藏着许多有趣的细节，从阳台、窗户到装饰纹样。',
          ],
          like: ['architecture', 'culture'],
        },
        {
          id: 'a01-c',
          label: [
            'Đình, chùa và kiến trúc truyền thống',
            'Temples, shrines and traditional architecture',
            '亭寺与传统建筑',
          ],
          reply: [
            'Vậy mình sẽ cùng cậu khám phá những công trình có kiến trúc truyền thống và các chi tiết mang ý nghĩa văn hóa nhé!',
            'Then let us explore traditional buildings and the details that carry cultural meaning!',
            '那我们就一起去探索传统建筑，以及那些富有文化含义的细节吧！',
          ],
          like: ['faith', 'architecture'],
        },
        {
          id: 'a01-d',
          label: ['Chung cư cũ', 'Old apartment blocks', '老式公寓'],
          reply: [
            'Hay đấy! Những khu chung cư cũ không chỉ có kiến trúc đặc biệt mà còn lưu giữ cả một nhịp sống rất riêng.',
            'Nice! Old apartment blocks have unusual architecture and preserve a rhythm of life all their own.',
            '不错！老式公寓不仅有独特的建筑，还保留着一种独有的生活节奏。',
          ],
          like: ['local', 'architecture'],
        },
        {
          id: 'a01-e',
          label: ['Công trình hiện đại', 'Contemporary buildings', '现代建筑'],
          reply: [
            'Cậu thích sự mới mẻ nhỉ! Mình sẽ tìm những công trình có thiết kế độc đáo và cách sử dụng không gian thú vị.',
            'You like the new and bold! I will find designs with original shapes and clever use of space.',
            '你喜欢新鲜感！我会找那些设计独特、空间运用有趣的建筑。',
          ],
          like: ['architecture'],
        },
        {
          id: 'a01-f',
          label: [
            'Những con hẻm có kiến trúc độc đáo',
            'Alleys with distinctive architecture',
            '建筑独特的小巷',
          ],
          reply: [
            'Mình cũng rất thích những con hẻm như vậy. Có khi chỉ cần rẽ vào một góc nhỏ là lại tìm được một điều bất ngờ!',
            'I love alleys like that too. Sometimes one small turn reveals a complete surprise!',
            '我也很喜欢这样的小巷。有时拐进一个小角落，就会遇见惊喜！',
          ],
          like: ['local', 'architecture'],
        },
      ],
    },
    {
      id: 'a02',
      kind: 'one',
      scene: [
        'Linh vật đặt các mô hình công trình lên bàn, mỗi mô hình một phong cách.',
        'The mascot lines up small building models on a table, each in a different style.',
        '吉祥物把一座座建筑模型摆上桌子，每个模型风格各异。',
      ],
      ask: [
        'Mỗi công trình có một cá tính riêng: cổ điển, hiện đại, hay kết hợp nhiều phong cách. Cậu thích kiểu kiến trúc nào nhất?',
        'Every building has its own character: classic, modern, or a blend of styles. Which kind of architecture do you like most?',
        '每座建筑都有自己的性格：古典、现代，或融合多种风格。你最喜欢哪一种？',
      ],
      reply: [
        'À, mình hiểu gu kiến trúc của cậu hơn rồi! Mình sẽ ưu tiên phong cách này, nhưng vẫn giữ vài địa điểm khác biệt để cậu thêm trải nghiệm.',
        'Now I understand your architectural taste better! I will favour this style, but keep a few contrasting places for variety.',
        '现在我更了解你的建筑品味了！我会优先这个风格，但也会保留几处不同的地方，让你多一些体验。',
      ],
      options: [
        {
          id: 'a02-a',
          label: ['Cổ điển', 'Classical', '古典'],
          like: ['architecture', 'culture'],
        },
        {
          id: 'a02-b',
          label: ['Đông Dương', 'Indochine', '印度支那风格'],
          like: ['architecture', 'culture'],
        },
        {
          id: 'a02-c',
          label: ['Truyền thống Việt Nam', 'Vietnamese traditional', '越南传统'],
          like: ['architecture', 'culture'],
        },
        {
          id: 'a02-d',
          label: ['Hiện đại', 'Modern', '现代'],
          like: ['architecture'],
        },
        {
          id: 'a02-e',
          label: ['Tối giản', 'Minimalist', '极简'],
          like: ['architecture'],
        },
        {
          id: 'a02-f',
          label: [
            'Giao thoa giữa cổ điển và hiện đại',
            'A blend of classic and modern',
            '古典与现代交融',
          ],
          like: ['architecture'],
        },
        {
          id: 'a02-g',
          label: [
            'Mình thích khám phá mọi phong cách',
            'I like exploring every style',
            '我喜欢探索各种风格',
          ],
          like: ['architecture'],
          pace: 1,
        },
      ],
    },
    {
      id: 'a03',
      kind: 'many',
      scene: [
        'Linh vật mở bản đồ; các khu vực hiện lên bằng ảnh toàn cảnh.',
        'The mascot unfolds a map as neighbourhoods appear as panorama photos.',
        '吉祥物展开地图，各个街区以全景照片浮现。',
      ],
      ask: [
        'Nếu được dạo quanh một khu vực có kiến trúc đặc sắc, cậu thích không gian rộng lớn, phố cổ hay hẻm nhỏ đầy bất ngờ hơn?',
        'If you wandered an area with striking architecture, would you prefer grand spaces, old streets or small alleys full of surprises?',
        '若在一处建筑精彩的街区漫步，你更喜欢开阔的空间、老街，还是充满惊喜的小巷？',
      ],
      reply: [
        'Được rồi! Mình sẽ thử kết nối những khu vực có đặc điểm tương tự thành một tuyến đi bộ hoặc khám phá thuận tiện cho cậu.',
        'Got it! I will try to link similar areas into one convenient walking or exploring route for you.',
        '好的！我会试着把特点相近的区域串成一条方便的步行或探索路线。',
      ],
      options: [
        {
          id: 'a03-a',
          label: [
            'Khu trung tâm với những công trình biểu tượng',
            'The centre with landmark buildings',
            '拥有地标建筑的中心区',
          ],
          like: ['architecture'],
          hours: 120,
        },
        {
          id: 'a03-b',
          label: ['Những khu phố cũ', 'Old quarters', '老城区'],
          like: ['architecture', 'local'],
          hours: 90,
          pace: 0,
        },
        {
          id: 'a03-c',
          label: ['Những con hẻm nhỏ', 'Small alleys', '小巷'],
          like: ['local', 'architecture'],
          hours: 60,
          pace: 0,
        },
        {
          id: 'a03-d',
          label: [
            'Khu vực có nhiều công trình tôn giáo',
            'Areas with many religious buildings',
            '宗教建筑密集的区域',
          ],
          like: ['faith', 'architecture'],
          hours: 90,
          pace: 0,
        },
        {
          id: 'a03-e',
          label: [
            'Những khu vực giao thoa kiến trúc cũ và mới',
            'Where old and new architecture meet',
            '新旧建筑交汇的区域',
          ],
          like: ['architecture', 'culture'],
          hours: 90,
          pace: 1,
        },
      ],
    },
    {
      id: 'a04',
      kind: 'one',
      scene: [
        'Linh vật cầm kính lúp; các chi tiết kiến trúc được phóng to trên màn hình.',
        'The mascot holds a magnifying glass while architectural details are enlarged on screen.',
        '吉祥物拿着放大镜，屏幕上的建筑细节被放大。',
      ],
      ask: [
        'Câu hỏi nhỏ nhé! Khi nhìn một công trình, cậu chú ý điều gì đầu tiên: hình dáng tổng thể, ô cửa sổ hay một chi tiết rất nhỏ?',
        'A quick question! When you look at a building, what catches your eye first: its overall shape, the windows, or one tiny detail?',
        '一个小问题！看一座建筑时，你最先注意到什么：整体轮廓、窗子，还是某个很小的细节？',
      ],
      options: [
        {
          id: 'a04-a',
          label: ['Mái nhà và hình dáng tổng thể', 'Roofs and overall shape', '屋顶与整体轮廓'],
          reply: [
            'Cậu thích nhìn tổng thể trước nhỉ! Mình sẽ tìm những công trình có hình khối và bố cục nổi bật.',
            'You like the big picture first! I will look for buildings with strong forms and composition.',
            '你喜欢先看整体！我会找形体与布局都很突出的建筑。',
          ],
          like: ['architecture'],
        },
        {
          id: 'a04-b',
          label: [
            'Cửa sổ, ban công và hành lang',
            'Windows, balconies and corridors',
            '窗户、阳台与走廊',
          ],
          reply: [
            'Những chi tiết này đúng là rất có duyên. Đôi khi một chiếc ban công cũng đủ khiến cả công trình trở nên đặc biệt.',
            'Those details have real charm. Sometimes one balcony is enough to make a whole building special.',
            '这些细节确实很有味道。有时一个阳台就足以让整座建筑与众不同。',
          ],
          like: ['architecture'],
        },
        {
          id: 'a04-c',
          label: ['Hoa văn và họa tiết trang trí', 'Ornament and decorative motifs', '花纹与装饰纹样'],
          reply: [
            'Cậu có đôi mắt quan sát khá tinh đấy! Mình sẽ ưu tiên những nơi có nhiều chi tiết trang trí đáng khám phá.',
            'You have a sharp eye! I will favour places rich in decorative details worth discovering.',
            '你的观察力很敏锐！我会优先那些装饰细节丰富、值得探索的地方。',
          ],
          like: ['architecture', 'culture'],
        },
        {
          id: 'a04-d',
          label: ['Màu sắc và vật liệu', 'Colour and materials', '色彩与材料'],
          reply: [
            'Màu sắc và vật liệu kể rất nhiều về tuổi đời của một công trình. Mình sẽ để ý cả những chi tiết đó.',
            'Colour and materials say a lot about the age of a building. I will keep an eye on those too.',
            '色彩与材料很能说明一座建筑的年代。我也会留意这些细节。',
          ],
          like: ['architecture'],
        },
        {
          id: 'a04-e',
          label: ['Không gian bên trong', 'Interior space', '内部空间'],
          reply: [
            'Vậy mình sẽ ưu tiên những nơi mở cửa để cậu bước vào và cảm nhận không gian bên trong.',
            'Then I will favour places that open their doors so you can step in and feel the interior.',
            '那我会优先那些可以走进去、亲身感受内部空间的地方。',
          ],
          like: ['architecture'],
        },
        {
          id: 'a04-f',
          label: [
            'Câu chuyện phía sau công trình',
            'The story behind the building',
            '建筑背后的故事',
          ],
          reply: [
            'Vậy với cậu, kiến trúc không chỉ là vẻ ngoài mà còn là những gì được lưu giữ bên trong nó.',
            'For you, architecture is not just the outside but what it holds and remembers inside.',
            '对你来说，建筑不只是外观，更是它所保存与承载的东西。',
          ],
          like: ['culture', 'architecture'],
        },
      ],
    },
    {
      id: 'a05',
      kind: 'many',
      scene: [
        'Linh vật mở cuốn sổ kiến trúc; từng lớp thông tin hiện quanh mô hình công trình.',
        'The mascot opens an architecture notebook as layers of information appear around a model building.',
        '吉祥物打开一本建筑笔记，一层层信息围绕建筑模型浮现。',
      ],
      ask: [
        'Mình có thể giúp cậu tìm hiểu cả những chi tiết nhỏ nhất của một công trình. Cậu tò mò điều gì nhất?',
        'I can help you dig into even the smallest details of a building. What are you most curious about?',
        '我能帮你了解一座建筑最细微的细节。你最想弄清什么？',
      ],
      reply: [
        'Rồi! Mình sẽ không chỉ giới thiệu tên công trình đâu. Mình sẽ cố giúp cậu hiểu vì sao nơi đó được xây dựng và điều gì khiến nó đặc biệt.',
        'Great! I will do more than name buildings. I will help you understand why each place was built and what makes it special.',
        '好！我不只会介绍建筑的名字，还会帮你理解它为何而建、又为何特别。',
      ],
      options: [
        {
          id: 'a05-a',
          label: ['Lịch sử xây dựng', 'Construction history', '建造历史'],
          like: ['culture', 'architecture'],
          hours: 60,
        },
        {
          id: 'a05-b',
          label: ['Người thiết kế và kiến trúc sư', 'Designers and architects', '设计师与建筑师'],
          like: ['architecture', 'culture'],
          hours: 45,
        },
        {
          id: 'a05-c',
          label: ['Ý nghĩa của các họa tiết', 'Meaning of the ornaments', '纹样的含义'],
          like: ['culture', 'architecture'],
          hours: 45,
        },
        {
          id: 'a05-d',
          label: ['Công năng ban đầu', 'Original function', '最初的功能'],
          like: ['architecture', 'local'],
          hours: 45,
        },
        {
          id: 'a05-e',
          label: ['Sự thay đổi qua các thời kỳ', 'How it changed over time', '历经各时期的变化'],
          like: ['culture', 'architecture'],
          hours: 60,
        },
        {
          id: 'a05-f',
          label: ['Tất cả những điều trên!', 'All of the above!', '以上全部！'],
          like: ['culture', 'architecture'],
          hours: 90,
          pace: 1,
        },
      ],
    },
    {
      id: 'a06',
      kind: 'one',
      scene: [
        'Linh vật tạo dáng trước một tòa nhà, rồi chuyển sang cầm máy ảnh.',
        'The mascot poses in front of a building, then switches to holding a camera.',
        '吉祥物在一栋楼前摆姿势，随后拿起相机。',
      ],
      ask: [
        'Đến một nơi đẹp thế này, cậu thường muốn làm gì đầu tiên: chụp một bức ảnh thật đẹp, tìm góc độc đáo hay ngồi lại ngắm không gian?',
        'At a place this beautiful, what do you do first: take a great photo, hunt for an unusual angle, or simply sit and take in the space?',
        '来到这么美的地方，你通常先做什么：拍一张好照片、寻找独特角度，还是坐下来静静欣赏空间？',
      ],
      reply: [
        'Vậy mình sẽ tìm những địa điểm mang đến trải nghiệm đúng kiểu cậu thích. Nếu có góc chụp đẹp hay chi tiết đáng chú ý, mình sẽ đánh dấu trên bản đồ nhé!',
        'Then I will find places that match your way of experiencing things. I will mark good photo spots and details worth noticing on the map!',
        '那我会找符合你体验方式的地方。若有好看的拍摄角度或值得留意的细节，我会在地图上标出来！',
      ],
      options: [
        {
          id: 'a06-a',
          label: ['Chụp ảnh toàn cảnh', 'Wide shots', '拍摄全景'],
          like: ['architecture'],
          pace: 1,
        },
        {
          id: 'a06-b',
          label: ['Chụp chi tiết kiến trúc', 'Architectural details', '拍摄建筑细节'],
          like: ['architecture'],
          pace: 0,
        },
        {
          id: 'a06-c',
          label: ['Tìm những góc ảnh độc đáo', 'Hunt unusual angles', '寻找独特角度'],
          like: ['local', 'architecture'],
          pace: 0,
        },
        {
          id: 'a06-d',
          label: ['Ngồi lại tận hưởng không gian', 'Sit and enjoy the space', '坐下来享受空间'],
          like: ['cafe'],
          hours: 45,
          pace: 0,
        },
        {
          id: 'a06-e',
          label: [
            'Tìm hiểu lịch sử và câu chuyện',
            'Learn the history and stories',
            '了解历史与故事',
          ],
          like: ['culture', 'architecture'],
          hours: 60,
        },
        {
          id: 'a06-f',
          label: ['Kết hợp chụp ảnh và khám phá', 'Combine photos and exploring', '拍照与探索兼顾'],
          like: ['architecture', 'culture'],
          pace: 1,
        },
      ],
    },
    {
      id: 'a07',
      kind: 'one',
      scene: [
        'Linh vật đứng trước một công trình có cửa mở; màn hình chia đôi Outside / Inside.',
        'The mascot stands before a building with an open door; the screen splits into Outside / Inside.',
        '吉祥物站在一栋敞开大门的建筑前，屏幕分成“外面／里面”两半。',
      ],
      ask: [
        'Có nơi chỉ ngắm bên ngoài đã rất đẹp, nhưng cũng có không gian bên trong đáng khám phá. Nếu đến một công trình, cậu thích cách nào hơn?',
        'Some places are beautiful from outside, yet others hide interiors worth exploring. When you visit a building, which do you prefer?',
        '有些地方外观就已很美，有些则内里更值得探索。到一座建筑时，你更喜欢哪种方式？',
      ],
      reply: [
        'Mình hiểu rồi! Khi đề xuất địa điểm, mình sẽ chú ý cả khả năng tham quan thực tế, giờ mở cửa và quy định tại nơi đó nhé.',
        'Understood! When suggesting places, I will check whether you can actually go in, opening hours and house rules.',
        '明白了！推荐地点时，我会留意能否实际参观、开放时间和当地规定。',
      ],
      options: [
        {
          id: 'a07-a',
          label: [
            'Chủ yếu ngắm kiến trúc bên ngoài',
            'Mostly admire from outside',
            '主要欣赏外观',
          ],
          like: ['architecture'],
          hours: 25,
          pace: 0,
        },
        {
          id: 'a07-b',
          label: ['Muốn tham quan cả bên trong', 'Go inside as well', '也想入内参观'],
          like: ['architecture'],
          hours: 60,
        },
        {
          id: 'a07-c',
          label: [
            'Tùy quy định và điều kiện tham quan',
            'Depends on rules and conditions',
            '视规定与条件而定',
          ],
          like: ['architecture'],
          style: 1,
        },
        {
          id: 'a07-d',
          label: [
            'Chỉ ghé những nơi có thể trải nghiệm thực tế',
            'Only places I can really experience',
            '只去能实际体验的地方',
          ],
          like: ['local', 'architecture'],
          style: 0,
        },
      ],
    },
    {
      id: 'a08',
      kind: 'one',
      scene: [
        'Linh vật đeo máy ảnh; phía sau là moodboard gồm nhiều phong cách ảnh.',
        'The mascot wears a camera as a moodboard of photo styles appears behind.',
        '吉祥物挂着相机，身后出现一块汇集多种摄影风格的灵感板。',
      ],
      ask: [
        'Thử thách nhỏ nhé! Nếu chọn một phong cách để ghi lại Sài Gòn, cậu muốn những bức hình của mình mang cảm giác như thế nào?',
        'A small challenge! If you picked one style for capturing Saigon, how should your photos feel?',
        '来个小挑战！如果选一种风格记录西贡，你希望自己的照片是什么感觉？',
      ],
      reply: [
        'Ồ, mình bắt đầu hình dung được bộ ảnh Sài Gòn của cậu rồi! Mình sẽ tìm những địa điểm có góc chụp phù hợp với phong cách này.',
        'Oh, I can picture your Saigon photo set already! I will find places with angles that suit this style.',
        '哦，我已经能想象你的西贡照片集了！我会去找适合这种风格的拍摄地点。',
      ],
      options: [
        {
          id: 'a08-a',
          label: ['Cổ điển và hoài niệm', 'Classic and nostalgic', '古典怀旧'],
          like: ['architecture', 'culture'],
        },
        {
          id: 'a08-b',
          label: ['Nghệ thuật và sáng tạo', 'Artistic and creative', '艺术创意'],
          like: ['architecture'],
        },
        {
          id: 'a08-c',
          label: ['Kiến trúc đối xứng', 'Symmetrical architecture', '对称建筑'],
          like: ['architecture'],
        },
        {
          id: 'a08-d',
          label: ['Đường phố và đời sống', 'Streets and daily life', '街道与生活'],
          like: ['local', 'culture'],
        },
        {
          id: 'a08-e',
          label: ['Góc ảnh độc lạ', 'Unusual angles', '奇特角度'],
          like: ['local', 'architecture'],
        },
        {
          id: 'a08-f',
          label: ['Không cần chủ đề, miễn đẹp!', 'No theme needed, just beautiful!', '不需要主题，好看就行！'],
          like: ['architecture'],
        },
      ],
    },
    {
      id: 'a09',
      kind: 'one',
      scene: [
        'Linh vật trải bản đồ kiến trúc; các tuyến đường được vẽ thành những đường nối có hình minh họa.',
        'The mascot spreads out an architecture map; routes appear as illustrated connecting lines.',
        '吉祥物铺开一张建筑地图，一条条路线化作带插图的连线。',
      ],
      ask: [
        'Giờ mình thử ghép những sở thích vừa rồi thành một chuyến khám phá nhé! Nếu có một ngày dành riêng cho kiến trúc Sài Gòn, cậu muốn đi theo hành trình nào?',
        'Now let me turn your tastes into a route! If you had one day for Saigon architecture, which journey would you take?',
        '现在让我把刚才的喜好拼成一段探索吧！若有一整天专为西贡建筑，你想走哪条路线？',
      ],
      reply: [
        'Được rồi! Mình sẽ thử kết nối những địa điểm có thể đi cùng nhau để cậu không phải di chuyển quá nhiều.',
        'Done! I will link places that flow together so you spend less time moving between them.',
        '好的！我会把可以顺路的地点串联起来，让你少走冤枉路。',
      ],
      options: [
        {
          id: 'a09-a',
          label: ['Những công trình biểu tượng', 'Landmark buildings', '地标建筑'],
          like: ['architecture'],
          hours: 120,
          pace: 1,
        },
        {
          id: 'a09-b',
          label: [
            'Một vòng khám phá kiến trúc Pháp',
            'A French architecture loop',
            '法式建筑环线',
          ],
          like: ['architecture', 'culture'],
          hours: 150,
          pace: 0,
        },
        {
          id: 'a09-c',
          label: ['Những chung cư và con hẻm cũ', 'Old apartments and alleys', '老公寓与小巷'],
          like: ['local', 'architecture'],
          hours: 120,
          pace: 0,
        },
        {
          id: 'a09-d',
          label: ['Kiến trúc tôn giáo', 'Religious architecture', '宗教建筑'],
          like: ['faith', 'architecture'],
          hours: 120,
          pace: 0,
        },
        {
          id: 'a09-e',
          label: [
            'Cũ và mới – hai diện mạo Sài Gòn',
            'Old and new – two faces of Saigon',
            '新与旧——西贡的两副面孔',
          ],
          like: ['architecture', 'culture'],
          hours: 150,
          pace: 1,
        },
      ],
    },
    {
      id: 'a10',
      kind: 'text',
      scene: [
        'Linh vật mở một chiếc hộp đựng ảnh, bên trong là những tấm hình công trình chưa được khám phá.',
        'The mascot opens a photo box filled with pictures of buildings not yet explored.',
        '吉祥物打开一只照片盒，里面是从未探访过的建筑照片。',
      ],
      ask: [
        'Trước khi kết thúc chuyến dạo, cậu có địa điểm nào đã thấy trên mạng hoặc trong sách mà luôn muốn tận mắt ghé thăm không? Một ngôi nhà, một công trình hay chỉ một góc phố thôi!',
        'Before we finish, is there a place you have seen online or in a book and always wanted to visit? A house, a building, or even just a street corner!',
        '结束前，有没有你在网上或书里见过、一直想亲眼看看的地方？一栋房子、一座建筑，或只是街角也行！',
      ],
      hint: [
        'Ví dụ: Dinh Độc Lập, một ngôi chùa trong hẻm, hay góc phố bạn từng thấy trong ảnh.',
        'For example: Independence Palace, a pagoda tucked in an alley, or a street corner you saw in a photo.',
        '例如：独立宫、巷子里的一座寺庙，或你在照片里见过的街角。',
      ],
      reply: [
        'Để mình tìm thử địa điểm này nhé! Nếu tìm được, mình sẽ xem nó có thể kết nối với những điểm khác trong hành trình của cậu không.',
        'Let me look that place up! If I find it, I will check whether it connects with other stops on your journey.',
        '让我找找这个地方！若找到，我会看看它能否与你行程中的其他地点相连。',
      ],
    },
  ],
};
