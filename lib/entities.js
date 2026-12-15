// 前后端共用的实体配置：字段白名单、表单结构、选项与排序信息。

export const ACHIEVEMENT_CATEGORIES = ['专利', '学术论文', '科研课题', '调研报告', '技术成果', '竞赛及获奖', '其他'];
export const TEAM_CATEGORIES = ['指导教师', '项目负责人', '核心成员', '团队成员', '团队活动'];
export const RESEARCH_KINDS = [
  ['background', '研究背景'],
  ['goals', '研究目标'],
  ['contents', '研究内容'],
  ['framework', '理论框架'],
  ['roadmap', '技术路线'],
  ['methods', '研究方法'],
  ['innovations', '创新点'],
  ['mechanism', '多主体协同治理机制'],
];
export const STATUS_TYPES = [
  ['pending', '待核实'],
  ['active', '进行中 / 申报'],
  ['done', '已完成 / 已核实'],
  ['muted', '一般说明'],
];
export const VERIFICATION_STATUS = [
  ['unverified', '待核实'],
  ['partial', '部分核实'],
  ['verified', '已核实'],
];
export const MEDIA_CATEGORIES = {
  image: ['首页视觉', '调研掠影', '团队活动', '会议活动', '科研资料', '媒体图库', '项目活动'],
  video: ['项目介绍', '调研纪实', '会议活动', '团队活动', '实践影像'],
  file: ['项目文件', '证明材料', '研究资料', '其他'],
};

const f = (name, label, type = 'text', extra = {}) => ({ name, label, type, ...extra });

export const ADMIN_ENTITIES = {
  hero: {
    label: '首屏轮播', singular: '轮播图', table: 'hero_slides', titleField: 'alt',
    description: '首页首屏轮播图片、顺序与显示状态。列表顺序即首页播放顺序。',
    fields: [
      f('media_id', '轮播图片', 'media', { kind: 'image', required: true }),
      f('alt', '图片说明（替代文本）', 'text', { required: true, max: 160 }),
      f('visible', '在首页显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  stats: {
    label: '项目成果数据', singular: '成果数据', table: 'stats', titleField: 'label',
    description: '首页成果数据板的四项初始成果数据。请保持“待核实/申报阶段”等真实口径。',
    fields: [
      f('value', '数值', 'number', { required: true, min: 0, max: 9999 }),
      f('unit', '单位', 'text', { required: true, max: 12 }),
      f('label', '指标名称', 'text', { required: true, max: 120 }),
      f('status_label', '状态标签', 'text', { required: true, max: 60 }),
      f('note', '口径说明', 'textarea', { max: 400 }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  questions: {
    label: '核心研究问题', singular: '研究问题', table: 'research_questions', titleField: 'question',
    description: '首页与研究体系页面展示的核心研究问题。',
    fields: [
      f('question', '问题', 'textarea', { required: true, max: 300, rows: 2 }),
      f('description', '说明', 'textarea', { max: 700 }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  timeline: {
    label: '项目历程', singular: '历程节点', table: 'timeline_nodes', titleField: 'title',
    description: '时间轴节点，包括阶段、时间、介绍、成果、图片、视频与相关文件。',
    fields: [
      f('phase', '阶段标签', 'text', { required: true, max: 40 }),
      f('time_label', '时间', 'text', { required: true, max: 80, hint: '未核实时可填写“时间待核实”' }),
      f('title', '阶段名称', 'text', { required: true, max: 120 }),
      f('description', '阶段介绍', 'textarea', { max: 3000 }),
      f('outcomes', '阶段成果（每行一条）', 'lines', { maxItems: 20, max: 200 }),
      f('media_id', '阶段图片', 'media', { kind: 'image' }),
      f('video_media_id', '阶段视频', 'media', { kind: 'video' }),
      f('attachments', '相关文件', 'media-multi', { kind: 'file' }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  research: {
    label: '研究体系', singular: '研究板块', table: 'research_sections', titleField: 'title',
    description: '研究背景、目标、内容、理论框架、技术路线、方法、创新点与治理机制。',
    fields: [
      f('kind', '板块类型', 'select', { options: RESEARCH_KINDS, required: true }),
      f('title', '标题', 'text', { required: true, max: 120 }),
      f('summary', '摘要', 'textarea', { max: 600, rows: 2 }),
      f('body', '正文', 'textarea', { max: 8000, rows: 6 }),
      f('items', '要点（每行一条：标签｜说明）', 'pairs', { maxItems: 30 }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  team: {
    label: '团队成员', singular: '成员档案', table: 'team_members', titleField: 'role',
    description: '指导教师、项目负责人、核心成员与团队活动档案。未核实时可保留占位文字。',
    fields: [
      f('name', '姓名', 'text', { max: 60, hint: '留空时页面显示“待录入”' }),
      f('role', '角色 / 分工', 'text', { required: true, max: 80 }),
      f('category', '分类', 'select', { options: TEAM_CATEGORIES, default: '核心成员' }),
      f('bio', '简介', 'textarea', { max: 2000 }),
      f('photo_id', '照片', 'media', { kind: 'image' }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  'team-gallery': {
    label: '团队掠影', singular: '掠影图片', table: 'team_gallery', titleField: 'caption',
    description: '团队页面的调研活动、会议与实践活动掠影。使用图片时请确认项目实拍或可公开授权。',
    fields: [
      f('media_id', '图片', 'media', { kind: 'image', required: true }),
      f('caption', '图片说明', 'text', { max: 160 }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  achievements: {
    label: '项目成果', singular: '成果', table: 'achievements', titleField: 'title',
    description: '专利、论文、课题、报告、技术成果、竞赛获奖与其他阶段性成果。状态与核实情况可分别编辑。',
    fields: [
      f('category', '成果类别', 'select', { options: ACHIEVEMENT_CATEGORIES, required: true }),
      f('title', '成果标题', 'text', { required: true, max: 200 }),
      f('summary', '简介', 'textarea', { max: 1200, rows: 3 }),
      f('description', '详细介绍', 'textarea', { max: 12000, rows: 7 }),
      f('date_label', '时间', 'text', { max: 80, hint: '未核实时可填写“待核实”' }),
      f('status_label', '进展状态', 'text', { required: true, max: 80 }),
      f('status_type', '状态样式', 'select', { options: STATUS_TYPES, default: 'pending' }),
      f('verification_status', '核实状态', 'select', { options: VERIFICATION_STATUS, default: 'unverified' }),
      f('cover_id', '封面图片', 'media', { kind: 'image' }),
      f('attachments', '附件', 'media-multi', { kind: 'file' }),
      f('featured', '在首页突出显示', 'checkbox', { default: 0 }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  updates: {
    label: '项目动态', singular: '动态', table: 'updates', titleField: 'title',
    description: '项目进展、调研活动与阶段记录。列表顺序即首页展示顺序。',
    fields: [
      f('title', '标题', 'text', { required: true, max: 160 }),
      f('category', '分类', 'text', { max: 40, default: '项目动态' }),
      f('date_label', '日期 / 时间说明', 'text', { max: 60, default: '时间待核实' }),
      f('body', '正文', 'textarea', { required: true, max: 4000 }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  letters: {
    label: '手写信', singular: '手写信', table: 'letters', titleField: 'title',
    description: '手写信扫描件与文字转录。公开前需确认写信人授权，涉及未成年人信息须脱敏。',
    fields: [
      f('title', '标题', 'text', { required: true, max: 120 }),
      f('writer_name', '写信人（可选）', 'text', { max: 60 }),
      f('writer_relation', '与项目的关系（可选）', 'text', { max: 80 }),
      f('written_date_label', '日期', 'text', { max: 60 }),
      f('body', '文字转录', 'textarea', { max: 4000 }),
      f('scan_id', '扫描件图片', 'media', { kind: 'image' }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: true, canDelete: true,
  },
  media: {
    label: '媒体资料库', singular: '媒体', table: 'media', titleField: 'title',
    description: '图片、视频与文件的元数据。上传、替换与删除请使用媒体面板。',
    fields: [
      f('title', '标题', 'text', { required: true, max: 160 }),
      f('alt', '替代文本 / 说明', 'text', { max: 200 }),
      f('category', '分类', 'text', { max: 40 }),
      f('poster_media_id', '视频封面（图片）', 'media', { kind: 'image' }),
      f('visible', '在媒体中心显示', 'checkbox', { default: 1 }),
    ],
    canCreate: false, canDelete: true, isMedia: true,
  },
  'home-sections': {
    label: '首页版块顺序', singular: '首页版块', table: 'home_sections', titleField: 'label',
    description: '调整首页各内容版块的显示顺序与可见性。首屏轮播固定在最上方。',
    fields: [
      f('label', '版块名称', 'text', { max: 80, readOnly: true }),
      f('visible', '显示', 'checkbox', { default: 1 }),
    ],
    canCreate: false, canDelete: false, fixedOrder: true,
  },
};

export const PUBLIC_PAGE_NAV = [
  { href: '/', label: '首页' },
  { href: '/timeline', label: '项目历程' },
  { href: '/research', label: '研究体系' },
  { href: '/team', label: '团队风采' },
  { href: '/achievements', label: '项目成果' },
  { href: '/media', label: '媒体中心' },
  { href: '/about', label: '关于联系' },
];
