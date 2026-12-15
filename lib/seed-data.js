// 初始内容：仅使用项目组已提供的资料与“待核实”口径，不编造成果明细、成员或获奖信息。
// 演示图片来自 Unsplash，页面上明确标注为演示素材（非项目实拍），可在后台替换。

export const DEFAULT_ADMIN = {
  username: process.env.ADMIN_USERNAME || 'admin',
  password: process.env.ADMIN_PASSWORD || 'Youth@2026!',
};

export const DEMO_IMAGES = [
  { file: 'hero-01.jpg', title: '地球夜景', tag: '科技 · 全球', category: '首页视觉', alt: '夜晚地球的城市灯光（演示图片）' },
  { file: 'hero-02.jpg', title: '课堂讨论', tag: '教育 · 校园', category: '首页视觉', alt: '学生在课堂中参与讨论（演示图片）' },
  { file: 'hero-03.jpg', title: '学生协作', tag: '青年 · 协作', category: '首页视觉', alt: '学生围桌协作交流（演示图片）' },
  { file: 'hero-04.jpg', title: '团队工作坊', tag: '团队 · 研讨', category: '首页视觉', alt: '团队在工作坊中开展研讨（演示图片）' },
  { file: 'team-01.jpg', title: '图书馆小组', tag: '调研 · 学习', category: '调研掠影', alt: '图书馆内的小组学习场景（演示图片）' },
  { file: 'team-02.jpg', title: '团队讨论', tag: '团队 · 会议', category: '调研掠影', alt: '团队成员围桌讨论（演示图片）' },
  { file: 'team-03.jpg', title: '工作台俯拍', tag: '研究 · 工作台', category: '调研掠影', alt: '工作台上的电脑与资料（演示图片）' },
  { file: 'library-01.jpg', title: '学生围桌交流', tag: '青年 · 交流', category: '媒体图库', alt: '学生围桌交流学习（演示图片）' },
  { file: 'library-02.jpg', title: '讲座课堂', tag: '教育 · 讲座', category: '媒体图库', alt: '讲座课堂现场（演示图片）' },
  { file: 'library-03.jpg', title: '编程协作', tag: '技术 · 学习', category: '媒体图库', alt: '两人在电脑前协作编程（演示图片）' },
  { file: 'library-04.jpg', title: '电路板特写', tag: '科技 · 硬件', category: '媒体图库', alt: '青蓝色电路板特写（演示图片）' },
  { file: 'library-05.jpg', title: '机器人', tag: '科技 · 人工智能', category: '媒体图库', alt: '白色机器人特写（演示图片）' },
  { file: 'library-06.jpg', title: '课堂讨论', tag: '教育 · 校园', category: '媒体图库', alt: '课堂内的师生讨论（演示图片）' },
  { file: 'library-07.jpg', title: '图书馆书架', tag: '学习 · 资料', category: '媒体图库', alt: '图书馆书架间的人影（演示图片）' },
  { file: 'library-08.jpg', title: '毕业典礼', tag: '青年 · 成长', category: '媒体图库', alt: '毕业典礼上的毕业生背影（演示图片）' },
  { file: 'library-09.jpg', title: '演示交流', tag: '会议 · 交流', category: '媒体图库', alt: '会议中演示交流的手部特写（演示图片）' },
];

export const DEFAULT_SETTINGS = {
  site_name: '生成式人工智能青少年模式的多主体协同治理机制研究',
  site_short: '青少年 AI 协同治理研究',
  site_tagline: '大学生科技创新研究项目',
  hero_eyebrow: '大学生科技创新研究项目',
  hero_title_pre: '生成式人工智能青少年模式的',
  hero_title_line1: '多主体协同',
  hero_title_line2: '治理机制研究',
  hero_lead: '聚焦青少年使用行为、心理与社会影响、家庭关系与教育治理，探索面向生成式人工智能的多主体协同治理路径。',
  hero_note: '首页配图为演示素材（非项目实拍）· 后台可替换为项目实拍',
  hero_interval_ms: '6500',
  about_title: '从青少年的真实使用出发',
  about_desc: '生成式人工智能正在重塑青少年的学习、创作与社交方式。如何在保护与发展之间取得平衡，是本项目的研究起点。',
  about_lead: '本项目是一项大学生科技创新研究项目，围绕生成式人工智能发展背景下青少年的使用行为、心理与社会影响、家庭关系、教育治理及多主体协同治理机制展开研究。',
  about_body: '项目组已持续开展调研、研究和项目建设，致力于形成可被研究、可被讨论、也可被实践参考的治理路径。',
  achievements_title: '以真实、可核验的成果\n支撑持续研究',
  achievements_desc: '项目组已积累专利相关成果、学术论文与课题申报等基础。所有成果以“待核实”为初始标记，核实后持续更新。',
  questions_title: '三个问题，\n贯穿研究主线',
  questions_intro: '从使用现状到影响机制，再到协同治理，项目围绕三个核心问题展开。',
  timeline_title: '从已有积累出发，\n把研究一步步做实',
  timeline_desc: '以时间轴记录项目起步、调研推进、成果凝练与机制研究的连续过程。',
  timeline_note: '时间节点与阶段成果以项目组核实为准，可在后台持续补充、调整。',
  video_title: '让项目过程，\n可以被看见',
  video_desc: '项目介绍、调研纪实与团队活动影像将在核实后陆续上传。管理员可在后台添加视频并设置封面与分类。',
  team_title: '研究之外，\n是持续同行的团队',
  team_desc: '团队介绍、成员照片与分工、调研活动、会议记录、实践活动和团队视频，将在资料确认后持续上线。',
  team_gallery_hint: '配图为演示素材 · 非项目实拍 · 可在后台替换',
  letters_title: '见字如面，\n把温度留在纸面上',
  letters_desc: '研究之外，项目组与师友的手写信，是这段旅程里更真诚的注脚。扫描件与公开授权确认后，将在这里陆续展出。',
  updates_title: '持续记录，\n让研究过程可见',
  updates_intro: '项目进度、调研活动与阶段成果，将在这里按时间持续更新。',
  media_title: '影像与资料\n记录研究的现场',
  media_intro: '项目图片、视频与资料集中存放。所有素材均标注分类与说明，视频支持站内播放。',
  research_title: '研究体系\n从问题到机制',
  research_intro: '以真实使用场景为起点，将研究背景、目标、内容、方法与多主体协同治理机制组织为一条清晰的研究路径。',
  contact_email: '待项目组提供',
  contact_phone: '待项目组提供',
  contact_address: '待项目组提供',
  contact_note: '合作与咨询请联系项目组；联系方式将由管理员在后台维护。',
  footer_vision: '让技术发展，\n与青少年成长同频。',
  footer_note: '聚焦生成式人工智能时代青少年的使用行为、心理与社会影响、家庭关系与教育治理，探索多主体协同治理路径。',
  icp_note: '大学生科技创新研究项目 · 阶段性展示',
};

export const DEFAULT_HOME_SECTIONS = [
  { key: 'achievements', label: '项目成果', visible: 1 },
  { key: 'about', label: '项目概述', visible: 1 },
  { key: 'questions', label: '核心研究问题', visible: 1 },
  { key: 'timeline', label: '建设历程', visible: 1 },
  { key: 'video', label: '项目视频', visible: 1 },
  { key: 'team', label: '团队风采', visible: 1 },
  { key: 'letters', label: '手写信', visible: 1 },
  { key: 'updates', label: '项目动态', visible: 1 },
];

export const DEFAULT_STATS = [
  { value: 12, unit: '项', label: '专利相关成果', status_label: '待核实', note: '专利名称、申请号与法律状态待核实。不表述为授权专利。' },
  { value: 1, unit: '篇', label: 'SCI 论文', status_label: '待核实', note: '论文题目、作者与收录信息待核实。' },
  { value: 1, unit: '篇', label: '中文科技期刊数据库收录论文', status_label: '待核实', note: '收录期刊与论文信息待核实。' },
  { value: 1, unit: '项', label: '共青团中央青少年发展课题申报', status_label: '申报阶段 · 待核实', note: '课题申报不等同于已立项，最终状态以正式通知为准。' },
];

export const DEFAULT_QUESTIONS = [
  { question: '青少年如何使用生成式人工智能青少年模式？', description: '关注使用场景、使用习惯与认知体验，把研究建立在青少年的真实使用经验之上。' },
  { question: '技术使用带来哪些心理、社会与教育影响？', description: '将心理与社会影响、家庭关系和教育治理放在同一分析视野中，理解技术进入青少年生活后的连锁变化。' },
  { question: '多主体如何形成可持续的协同治理机制？', description: '围绕政府、平台、学校、家庭、社会等主体，探索权责边界、协作方式与机制保障。' },
];

export const DEFAULT_TIMELINE = [
  {
    phase: '阶段一', time_label: '时间待核实', title: '项目基础',
    description: '梳理项目组已有专利相关成果、学术论文与课题申报等材料，建立项目档案与展示资料的基础清单。',
    outcomes: ['12 项专利相关成果（状态待核实）', '1 篇 SCI 论文（待核实）', '1 篇中文科技期刊数据库收录论文（待核实）', '1 项共青团中央青少年发展课题申报（申报阶段 · 待核实）'],
    mediaFile: null, videoFile: null,
  },
  {
    phase: '阶段二', time_label: '时间待核实', title: '调研开展',
    description: '围绕青少年生成式人工智能使用行为、家庭与学校场景开展持续调研，逐步积累一手资料。',
    outcomes: ['团队调研持续开展', '研究框架与问题清单迭代', '调研资料归档（待补充）'],
    mediaFile: null, videoFile: null,
  },
  {
    phase: '阶段三', time_label: '时间待核实', title: '成果凝练',
    description: '将调研发现与理论分析相结合，凝练研究观点、阶段性报告与学术成果。',
    outcomes: ['阶段性研究整理', '论文与报告撰写（持续推进）', '成果材料核实与归档'],
    mediaFile: null, videoFile: null,
  },
  {
    phase: '阶段四', time_label: '时间待核实', title: '机制深化',
    description: '聚焦政府、平台、学校、家庭、社会与青少年之间的协同关系，形成多主体协同治理机制的研究框架与实践建议。',
    outcomes: ['多主体协同治理机制研究', '实践路径与建议凝练', '后续研究与展示更新'],
    mediaFile: null, videoFile: null,
  },
];

export const DEFAULT_RESEARCH = [
  {
    kind: 'background', title: '研究背景', summary: '生成式人工智能正在成为青少年学习与生活的一部分。',
    body: '生成式人工智能快速发展，正在深刻改变青少年获取信息、学习创作与社交互动的方式。与此同时，使用依赖、内容风险、隐私保护、价值观引导与教育治理等问题也随之出现。\n\n面向青少年的“青少年模式”不能只依赖单一平台或单一主体的技术限制，而需要在政府、平台、学校、家庭、社会与青少年之间建立协同治理机制。',
    items: [
      { label: '技术背景', text: '生成式人工智能能力快速演进，产品形态与使用场景不断扩展。' },
      { label: '现实问题', text: '青少年使用行为、心理与社会影响、家庭关系和教育治理面临新的课题。' },
      { label: '项目起点', text: '从真实使用场景出发，理解问题并探索可落地的协同治理路径。' },
    ],
  },
  {
    kind: 'goals', title: '研究目标', summary: '理解真实使用与影响，形成可讨论、可实践的协同治理路径。',
    body: '项目旨在围绕青少年使用生成式人工智能的真实情境，形成对使用行为、心理与社会影响、家庭关系和教育治理的系统认识，并在此基础上探索多主体协同治理机制。',
    items: [
      { label: '认识现状', text: '刻画青少年使用生成式人工智能的场景、行为与认知。' },
      { label: '解释影响', text: '分析技术使用与心理、社会、家庭及教育因素之间的关联。' },
      { label: '探索机制', text: '研究多元主体之间的权责关系、协作方式与机制保障。' },
    ],
  },
  {
    kind: 'contents', title: '研究内容', summary: '三个相互衔接的研究板块。',
    body: '研究内容围绕“如何使用—带来什么影响—如何协同治理”层层展开。',
    items: [
      { label: '使用行为', text: '关注青少年的使用场景、使用习惯与认知体验，理解青少年与生成式人工智能互动的真实图景。' },
      { label: '影响机制', text: '将心理与社会影响、家庭关系和家庭教育治理放在同一分析视野中，理解技术进入青少年生活后的连锁变化。' },
      { label: '协同治理', text: '探索多主体之间的权责关系、协作方式与机制保障。' },
    ],
  },
  {
    kind: 'framework', title: '理论框架', summary: '以青少年为中心，联结使用行为、影响维度与治理主体。',
    body: '研究以青少年为中心，将个体使用行为置于家庭、学校、平台与社会环境中理解；在分析心理与社会影响的同时，考察不同治理主体的行动逻辑与协作关系。',
    items: [
      { label: '使用维度', text: '场景、频次、目的、能力与依赖等使用行为特征。' },
      { label: '影响维度', text: '心理与社会影响、家庭关系、教育治理。' },
      { label: '治理维度', text: '政府、平台、学校、家庭、社会与青少年之间的协同。' },
      { label: '价值取向', text: '在保护与发展之间取得平衡，促进技术向善。' },
    ],
  },
  {
    kind: 'roadmap', title: '技术路线', summary: '从问题界定到机制验证的连续研究路径。',
    body: '研究按照“问题界定—调研分析—机制构建—验证完善”的路线推进，并根据调研进展持续迭代。',
    items: [
      { label: '01 问题界定', text: '梳理政策与研究进展，明确核心概念与问题清单。' },
      { label: '02 调研分析', text: '围绕青少年、家庭、学校与平台场景开展调研，整理与分析资料。' },
      { label: '03 机制构建', text: '结合调研发现，构建多主体协同治理的分析框架与机制设想。' },
      { label: '04 验证完善', text: '通过持续研讨与反馈完善研究结论，形成阶段性成果与建议。' },
    ],
  },
  {
    kind: 'methods', title: '研究方法', summary: '以规范研究与实证调研相结合。',
    body: '根据研究问题选择适切方法，注重资料的真实性、匿名性与研究伦理。',
    items: [
      { label: '文献研究', text: '梳理青少年模式、生成式人工智能治理与协同治理相关研究。' },
      { label: '问卷调查', text: '了解青少年使用行为、认知与态度（涉及未成年人调研须获得监护人同意）。' },
      { label: '深度访谈', text: '围绕家庭、学校、平台等场景开展访谈，理解不同主体的经验与观点。' },
      { label: '比较分析', text: '比较不同主体、场景与治理工具之间的差异与联系。' },
    ],
  },
  {
    kind: 'innovations', title: '创新点', summary: '问题视角、分析框架与实践导向的结合。',
    body: '项目尝试在研究视角、分析框架与治理机制三个层面形成特色。',
    items: [
      { label: '问题视角', text: '把青少年真实使用体验与多主体治理放在同一研究链条中。' },
      { label: '分析框架', text: '将使用行为、心理与社会影响、家庭关系与教育治理纳入统一视野。' },
      { label: '治理机制', text: '探索面向生成式人工智能青少年模式的多主体协同机制。' },
      { label: '实践导向', text: '在规范研究之外持续开展调研，关注研究发现的现实参考价值。' },
    ],
  },
  {
    kind: 'mechanism', title: '多主体协同治理机制', summary: '以青少年为中心，政府、平台、学校、家庭、社会协同参与。',
    body: '多主体协同治理不是简单的主体叠加，而是围绕青少年保护与发展形成目标一致、权责清晰、信息互通、行动协同的治理格局。各主体的角色为研究框架示意，具体机制将在调研与研讨中持续深化。',
    items: [
      { label: '政府', text: '政策引导 · 通过制度设计与公共政策为青少年模式提供方向与边界。' },
      { label: '平台', text: '技术向善 · 在产品设计与技术能力中落实保护责任，提升青少年模式的有效性。' },
      { label: '学校', text: '教育引导 · 将人工智能素养与网络素养教育融入学校育人过程。' },
      { label: '家庭', text: '陪伴守护 · 通过家庭沟通与日常陪伴支持青少年健康使用技术。' },
      { label: '社会', text: '支持协同 · 发挥专业机构、媒体与公益力量的支持和监督作用。' },
    ],
  },
];

export const DEFAULT_TEAM = [
  { name: '', role: '指导教师', category: '指导教师', bio: '指导教师姓名、研究方向与简介待项目组核实后录入。' },
  { name: '', role: '项目负责人', category: '项目负责人', bio: '项目负责人姓名、年级、分工与简介待录入。' },
  { name: '', role: '核心成员', category: '核心成员', bio: '核心成员姓名、分工与简介待录入。' },
  { name: '', role: '团队活动', category: '团队活动', bio: '调研活动、会议记录与实践活动信息待补充。' },
];

export const DEFAULT_TEAM_GALLERY = [
  { file: 'team-01.jpg', caption: '小组研讨 · 资料查阅' },
  { file: 'team-02.jpg', caption: '团队讨论 · 协作推进' },
  { file: 'team-03.jpg', caption: '桌面工作台 · 资料整理' },
];

export const DEFAULT_ACHIEVEMENTS = [
  {
    category: '专利', title: '专利相关成果（12 项）',
    summary: '项目组初步提供 12 项专利相关成果，具体名称、申请号与法律状态待核实。',
    description: '项目组初步提供 12 项专利相关成果。目前专利名称、申请号、申请/授权状态与权利人等详细信息均待核实，本页不将其表述为授权专利。后续将在后台补全明细并按核实状态更新。',
    date_label: '待核实', status_label: '待核实', status_type: 'pending', verification_status: 'unverified', featured: 1,
  },
  {
    category: '学术论文', title: 'SCI 论文（1 篇）',
    summary: '项目组初步提供 1 篇 SCI 论文，论文信息与发表状态待核实。',
    description: '项目组初步提供 1 篇 SCI 论文。论文题目、作者顺序、期刊名称、发表或录用年份与检索信息均待核实，核实后将在本页展示详情。',
    date_label: '待核实', status_label: '待核实', status_type: 'pending', verification_status: 'unverified', featured: 1,
  },
  {
    category: '学术论文', title: '中文科技期刊数据库收录论文（1 篇）',
    summary: '项目组初步提供 1 篇中文科技期刊数据库收录论文，收录信息待核实。',
    description: '项目组初步提供 1 篇中文科技期刊数据库收录论文。论文题目、作者、收录期刊与收录状态待核实，核实后将在本页展示详情。',
    date_label: '待核实', status_label: '待核实', status_type: 'pending', verification_status: 'unverified', featured: 1,
  },
  {
    category: '科研课题', title: '共青团中央青少年发展课题（申报）',
    summary: '项目组已开展共青团中央青少年发展课题申报工作，是否立项以正式通知为准。',
    description: '项目组已开展共青团中央青少年发展课题申报工作。课题名称、申报批次与是否立项以正式通知为准；本页不将课题申报表述为已立项。',
    date_label: '待核实', status_label: '申报阶段 · 待核实', status_type: 'active', verification_status: 'unverified', featured: 1,
  },
];

export const DEFAULT_UPDATES = [
  {
    category: '项目动态', date_label: '2026-12-15', title: '项目数字展厅网站完成首版建设',
    body: '网站完成首页、项目历程、研究体系、团队风采、项目成果、媒体中心与联系页面的首版建设，并上线内容管理后台。项目成果与团队资料仍在持续核实与录入中。',
  },
  {
    category: '资料核实', date_label: '时间待核实', title: '项目成果资料核实中',
    body: '项目组已积累专利相关成果、学术论文与课题申报等基础资料，正在逐项核实名称、状态与证明材料，核实后将在成果页面更新。',
  },
  {
    category: '调研进展', date_label: '时间待核实', title: '团队调研与研究工作持续开展',
    body: '围绕青少年生成式人工智能使用行为、心理与社会影响、家庭关系与教育治理，团队持续开展调研、研讨与项目建设。',
  },
];

export const DEFAULT_LETTERS = [
  { title: '手写信 · 预留位 01', writer_name: '', writer_relation: '', written_date_label: '待提供', body: '', featured: 1 },
  { title: '手写信 · 预留位 02', writer_name: '', writer_relation: '', written_date_label: '待提供', body: '', featured: 0 },
  { title: '手写信 · 预留位 03', writer_name: '', writer_relation: '', written_date_label: '待提供', body: '', featured: 0 },
];
