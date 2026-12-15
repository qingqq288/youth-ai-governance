/* ==========================================================================
   生成式人工智能青少年模式的多主体协同治理机制研究 · 项目数字展厅
   演示内容存储（prototype/shared/store.js）

   说明：
   - 本文件仅用于“可交互原型”的演示后台：内容保存在浏览器 localStorage，
     不是服务器数据库，不是正式安全认证，也不跨设备同步。
   - 首页与演示后台同源时共享同一份内容；请用本地 HTTP 服务访问 prototype/。
   - 图片路径统一写成“相对 prototype/home 页面的路径”（如 ../home/assets/...），
     这样 home/ 与 admin/ 两个同级目录都能正确解析。
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'yag_demo_content_v1';
  var IMAGE_ROOT = '../home/assets/demo/';

  function image(name) {
    return IMAGE_ROOT + name;
  }

  /* 演示图库：全部为 Unsplash 图片，仅用于展示版式效果，不代表项目实拍。 */
  var DEMO_LIBRARY = [
    { id: 'hero-01', label: '地球夜景', tag: '科技 · 全球', src: image('hero-01.jpg') },
    { id: 'hero-02', label: '课堂讨论', tag: '教育 · 校园', src: image('hero-02.jpg') },
    { id: 'hero-03', label: '学生协作', tag: '青年 · 协作', src: image('hero-03.jpg') },
    { id: 'hero-04', label: '团队工作坊', tag: '团队 · 研讨', src: image('hero-04.jpg') },
    { id: 'team-01', label: '图书馆小组', tag: '调研 · 学习', src: image('team-01.jpg') },
    { id: 'team-02', label: '团队讨论', tag: '团队 · 会议', src: image('team-02.jpg') },
    { id: 'team-03', label: '工作台俯拍', tag: '研究 · 工作台', src: image('team-03.jpg') },
    { id: 'library-01', label: '学生围桌交流', tag: '青年 · 交流', src: image('library-01.jpg') },
    { id: 'library-02', label: '讲座课堂', tag: '教育 · 讲座', src: image('library-02.jpg') },
    { id: 'library-03', label: '编程协作', tag: '技术 · 学习', src: image('library-03.jpg') },
    { id: 'library-04', label: '电路板特写', tag: '科技 · 硬件', src: image('library-04.jpg') },
    { id: 'library-05', label: '机器人', tag: '科技 · 人工智能', src: image('library-05.jpg') },
    { id: 'library-06', label: '课堂讨论', tag: '教育 · 校园', src: image('library-06.jpg') },
    { id: 'library-07', label: '图书馆书架', tag: '学习 · 资料', src: image('library-07.jpg') },
    { id: 'library-08', label: '毕业典礼', tag: '青年 · 成长', src: image('library-08.jpg') },
    { id: 'library-09', label: '演示交流', tag: '会议 · 交流', src: image('library-09.jpg') }
  ];

  var DEFAULT_CONTENT = {
    version: 1,
    hero: {
      titlePre: '生成式人工智能青少年模式的',
      titleLine1: '多主体协同',
      titleLine2: '治理机制研究',
      lead: '聚焦青少年使用行为、心理与社会影响、家庭关系与教育治理，探索面向生成式人工智能的多主体协同治理路径。',
      mediaNote: '当前为演示图片（非项目实拍）· 可在演示后台替换',
      intervalMs: 6500,
      autoplay: true,
      slides: [
        { src: image('hero-01.jpg'), alt: '夜晚地球的城市灯光（演示图片）' },
        { src: image('hero-02.jpg'), alt: '学生在课堂中参与讨论（演示图片）' },
        { src: image('hero-03.jpg'), alt: '学生围桌协作交流（演示图片）' },
        { src: image('hero-04.jpg'), alt: '团队在墙面上张贴便签开展研讨（演示图片）' }
      ]
    },
    achievements: {
      title: '以真实、可核验的成果\n支撑持续研究',
      desc: '项目组已积累专利相关成果、学术论文与课题申报等基础，均已纳入项目档案。所有成果状态以下方“待核实”为初始标记，核实后持续更新。'
    },
    stats: [
      { value: 12, unit: '项', label: '专利相关成果', status: '待核实', note: '不预设为授权专利，具体状态以核实结果为准。' },
      { value: 1, unit: '篇', label: 'SCI 论文', status: '待核实', note: '论文信息与收录状态待核实。' },
      { value: 1, unit: '篇', label: '中文科技期刊数据库收录论文', status: '待核实', note: '收录信息与论文信息待核实。' },
      { value: 1, unit: '项', label: '共青团中央青少年发展课题申报', status: '申报阶段 · 待核实', note: '课题申报不等同于已立项，最终状态待核实。' }
    ],
    about: {
      title: '从青少年的真实使用出发',
      desc: '生成式人工智能正在重塑青少年的学习、创作与社交方式。如何在保护与发展之间取得平衡，是项目研究的起点。',
      lead: '本项目是一项大学生科技创新研究项目，围绕生成式人工智能发展背景下青少年的使用行为、心理与社会影响、家庭关系、教育治理及多主体协同治理机制展开研究。',
      body: '项目以持续开展的调研、研究和项目建设为依托，尝试连接理论研究与治理实践，为青少年模式的完善与多主体协同治理提供研究支撑。',
      pillars: [
        { title: '使用行为', text: '关注青少年如何接触、理解与使用生成式人工智能青少年模式。' },
        { title: '影响机制', text: '将心理与社会影响、家庭关系、教育治理纳入同一研究视野。' },
        { title: '协同治理', text: '探索多主体之间的权责关系、协作方式与机制保障。' }
      ]
    },
    questions: {
      title: '三个问题，\n贯穿研究主线',
      intro: '从使用图景到影响机制，再到协同治理，项目尝试在连续的问题链中理解生成式人工智能与青少年成长的关系。',
      items: [
        { title: '青少年如何使用生成式人工智能青少年模式？', text: '关注使用场景、使用行为与认知理解，勾勒青少年与生成式人工智能互动的真实图景。' },
        { title: '技术使用带来哪些心理、社会与教育影响？', text: '将心理与社会影响、家庭关系和教育治理放在同一分析视野中，理解技术进入青少年生活后的连锁变化。' },
        { title: '多主体如何形成可持续的协同治理机制？', text: '围绕政府、平台、学校、家庭与社会等主体，探索权责边界、协作方式与机制保障。' }
      ]
    },
    timeline: {
      title: '从已有积累出发，\n把研究一步步做实',
      desc: '以时间轴记录项目起步、调研推进、成果凝练与机制研究的连续过程。每一个阶段，都可在后台继续补充图片、视频与相关文件。',
      stages: [
        {
          phase: '阶段一',
          time: '时间待核实',
          title: '项目基础',
          desc: '梳理项目已有的专利相关成果、学术论文与课题申报材料，建立项目档案与展示资料的基础清单。',
          outcomes: [
            '12 项专利相关成果（状态待核实）',
            '1 篇 SCI 论文',
            '1 篇中文科技期刊数据库收录论文',
            '1 项共青团中央青少年发展课题申报（申报阶段）'
          ]
        },
        {
          phase: '阶段二',
          time: '时间待核实',
          title: '调研开展',
          desc: '围绕青少年使用行为、心理与社会影响、家庭关系、教育治理等议题，团队持续开展调研与研讨，逐步形成一手资料与分析基础。',
          outcomes: [
            '持续开展调研与研讨',
            '关注真实使用场景与影响',
            '为机制研究积累一手资料'
          ]
        },
        {
          phase: '阶段三',
          time: '时间待核实',
          title: '成果凝练',
          desc: '在持续研究的基础上梳理专利相关成果、学术论文与课题申报材料，按成果类别建立可核验的项目档案。',
          outcomes: [
            '梳理专利相关成果与状态',
            '整理学术论文与收录信息',
            '归集课题申报与阶段性材料'
          ]
        },
        {
          phase: '阶段四',
          time: '时间待核实',
          title: '机制深化',
          desc: '围绕政府、平台、学校、家庭、社会等主体，探索权责边界、协作方式与机制保障，推动多主体协同治理机制研究走向深入。',
          outcomes: [
            '多主体协同治理机制分析',
            '权责关系与协作方式探索',
            '形成可展示、可持续更新的研究成果'
          ]
        }
      ]
    },
    video: {
      title: '让项目过程，\n可以被看见',
      desc: '项目介绍、调研纪实与团队活动影像将在核实后陆续上传。正式站点支持 HTML5 播放器与视频封面，当前视频位暂留空。'
    },
    team: {
      title: '研究之外，\n是持续同行的团队',
      desc: '团队介绍、成员照片与分工、调研活动、会议记录、实践活动和团队视频，将在资料确认后陆续上线。',
      dossiers: [
        { title: '指导教师', text: '姓名、照片与简介待录入' },
        { title: '项目负责人', text: '姓名、照片与分工待录入' },
        { title: '核心成员', text: '成员信息与分工待录入' },
        { title: '团队活动', text: '调研、会议与实践记录待补充' }
      ],
      gallery: [
        { src: image('team-01.jpg'), caption: '小组研讨 · 资料查阅', alt: '学生在图书馆围坐讨论（演示图片）' },
        { src: image('team-02.jpg'), caption: '项目讨论 · 协作推进', alt: '团队围桌使用电脑讨论（演示图片）' },
        { src: image('team-03.jpg'), caption: '桌面工作台 · 资料整理', alt: '俯拍的笔记本电脑与工作桌面（演示图片）' }
      ]
    },
    letters: {
      title: '见字如面，\n把温度留在纸面上',
      desc: '研究之外，项目组与师友的手写信，是这段旅程里更真诚的注脚。扫描件与公开授权确认后，将在这里陆续展出。'
    },
    updates: {
      title: '持续记录，\n让研究过程可见',
      intro: '项目进展、调研活动与阶段性成果，将在这里按时间持续更新。',
      items: [
        {
          cat: '项目建设',
          time: '当前阶段',
          title: '项目数字展厅首页视觉方案形成',
          text: '首页信息架构与视觉规范持续迭代，已加入轮播主视觉、成果前置、项目视频与手写信等版块；后续将逐步实现完整页面、内容管理与数据持久化。'
        },
        {
          cat: '项目档案',
          time: '进行中',
          title: '项目成果资料核实中',
          text: '12 项专利相关成果、1 篇 SCI 论文、1 篇中文科技期刊数据库收录论文及共青团中央青少年发展课题申报信息，均以待核实状态持续整理。'
        },
        {
          cat: '研究进展',
          time: '持续推进',
          title: '团队调研与研究工作持续开展',
          text: '围绕青少年使用行为、心理与社会影响、家庭关系、教育治理及多主体协同治理机制，团队持续开展调研、研讨与项目建设。'
        }
      ]
    },
    contact: {
      footerDesc: '大学生科技创新研究项目数字展厅。面向评委、专家、合作单位与团队自身，持续记录研究过程与项目档案。',
      infoText: '项目介绍、指导教师与联系方式，将由管理员在“关于项目”页面统一维护。',
      contactText: '联系方式：待项目组提供'
    }
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /* 以默认结构为骨架做深度合并；数组整体采用已保存值（避免逐项合并造成脏数据）。 */
  function merge(base, saved) {
    if (Array.isArray(base)) {
      return Array.isArray(saved) ? clone(saved) : clone(base);
    }
    if (base && typeof base === 'object') {
      var out = clone(base);
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        Object.keys(base).forEach(function (key) {
          if (Object.prototype.hasOwnProperty.call(saved, key)) {
            out[key] = merge(base[key], saved[key]);
          }
        });
      }
      return out;
    }
    return saved === undefined ? base : saved;
  }

  function getDefault() {
    return clone(DEFAULT_CONTENT);
  }

  /* 返回合并后的内容；读取失败或数据损坏时回退默认值，不向页面抛异常。 */
  function load() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefault();
      return merge(DEFAULT_CONTENT, JSON.parse(raw));
    } catch (error) {
      return getDefault();
    }
  }

  function save(content) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error };
    }
  }

  function clear() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error };
    }
  }

  function reset() {
    clear();
    return getDefault();
  }

  /* 检测 localStorage 是否真的可写（file://、隐私模式或配额满时返回 false）。 */
  function isPersistent() {
    try {
      var testKey = STORAGE_KEY + '__test';
      global.localStorage.setItem(testKey, '1');
      global.localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      return false;
    }
  }

  function getByPath(obj, path) {
    if (!obj || !path) return undefined;
    return path.split('.').reduce(function (acc, key) {
      if (acc === undefined || acc === null) return undefined;
      return acc[key];
    }, obj);
  }

  function setByPath(obj, path, value) {
    if (!obj || !path) return;
    var keys = path.split('.');
    var target = obj;
    for (var i = 0; i < keys.length - 1; i += 1) {
      if (target[keys[i]] === undefined || target[keys[i]] === null) target[keys[i]] = {};
      target = target[keys[i]];
    }
    target[keys[keys.length - 1]] = value;
  }

  function getLibraryItem(id) {
    for (var i = 0; i < DEMO_LIBRARY.length; i += 1) {
      if (DEMO_LIBRARY[i].id === id) return DEMO_LIBRARY[i];
    }
    return null;
  }

  global.YagContent = {
    STORAGE_KEY: STORAGE_KEY,
    DEMO_LIBRARY: DEMO_LIBRARY,
    getDefault: getDefault,
    load: load,
    save: save,
    clear: clear,
    reset: reset,
    isPersistent: isPersistent,
    getByPath: getByPath,
    setByPath: setByPath,
    getLibraryItem: getLibraryItem
  };
})(window);
