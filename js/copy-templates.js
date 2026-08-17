(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SeriesCopyTemplates = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const rows = `
game-01|独立游戏观察室|像素边界|从机制、美术到叙事，拆解那些值得反复体验的独立游戏。
game-02|关卡设计档案|第四面墙研究所|沿着玩家的行动路线，读懂关卡如何制造选择、节奏与惊喜。
game-03|游戏里的另一种人生|存档点之后|走进虚拟世界中的人物与城市，寻找玩法背后的真实情感。
game-04|冷门神作补完计划|手柄收藏家|不追热度，只记录那些被时间忽略、却依然值得玩的作品。
science-01|生活科学说明书|好奇事务所|从每天都会遇到的小问题出发，把复杂原理讲得简单一点。
science-02|身体使用指南|细胞观察员|用可靠的医学常识认识身体，也重新理解习以为常的感受。
science-03|宇宙尺度|深空信号站|从一粒尘埃到遥远星系，建立理解宇宙的尺度与坐标。
science-04|万物为什么|原理放映室|追问日常现象背后的原因，让知识从答案变成新的问题。
interview-01|和创造者聊聊|幕后会客厅|与不同领域的创作者长谈，听见作品之外的选择与坚持。
interview-02|职业的真实一天|工作现场|进入陌生职业的日常，看见岗位名称之外真实而具体的人。
interview-03|人生转弯处|慢谈编辑部|记录那些改变方向的时刻，以及做出选择之后发生的故事。
interview-04|城市里的普通人|街角采访局|把镜头交给生活在城市中的人，听他们讲述自己的坐标。
music-01|一张专辑的诞生|声场笔记|从创作、编曲到录音，追踪一张专辑从想法走向成品。
music-02|听见年代|旧唱片俱乐部|循着旋律回到不同年代，理解音乐与时代如何彼此塑造。
music-03|耳机里的世界|频率漫游者|分享值得认真聆听的声音，也拆解听感背后的制作细节。
music-04|现场之后|安可记录员|从舞台、观众到城市，保存每一次现场演出留下的余温。
travel-01|沿着铁路去旅行|慢车窗口|用一段段铁路连接城市与小镇，记录途中真实的风景。
travel-02|城市散步地图|转角指南|避开热门清单，在步行能够抵达的范围里重新认识城市。
travel-03|住进远方|临时居民|用更长的停留观察一座地方，理解旅行之外的日常生活。
travel-04|岛屿来信|海岸邮局|从海风、食物与居民故事里，拼出一座岛屿的真实样子。
film-01|电影结构课|银幕拆解局|从镜头与叙事结构入手，看懂一部电影如何建立情绪。
film-02|被忽略的好电影|散场以后|重新发现没有成为热门，却值得被更多人看见的电影。
film-03|剧集人物志|长镜头档案馆|跟随角色走过完整故事，分析人物变化为何令人相信。
film-04|幕后电影史|片尾名单|从制作现场与时代背景出发，补全经典影像背后的故事。
culture-01|博物馆不开门以后|夜游策展人|从一件藏品开始，连接历史、工艺和曾经生活过的人。
culture-02|汉字里的旧世界|字里研究所|沿着文字的形状与变化，寻找古老观念留下的痕迹。
culture-03|民间故事采集册|山海记录局|保存仍在人群中流传的故事、传说与地方记忆。
culture-04|设计如何改变生活|日常设计史|观察器物、字体和空间，理解设计怎样参与我们的生活。
food-01|一口地方|风味考察队|从一道食物进入一座城市，认识味道背后的土地与人。
food-02|家庭厨房档案|灶台边编辑部|记录代代相传的家常做法，也保存属于一家人的味觉记忆。
food-03|食材的一生|市场观察员|从产地到餐桌，追踪常见食材经历的时间与路程。
food-04|认真吃早餐|清晨食堂|寻找城市醒来时的第一口热气，以及早餐摊背后的日常。
tech-01|技术正在发生|未来日常社|不追逐概念，观察新技术如何真正进入普通人的生活。
tech-02|产品为什么这样设计|交互显微镜|拆解熟悉产品中的关键决定，理解体验背后的取舍。
tech-03|旧科技考古|设备博物志|重看曾经改变世界的设备，理解技术进步并非一条直线。
tech-04|人工智能练习册|模型观察站|用具体实验认识人工智能的能力、限制与使用边界。
art-01|看懂一幅画|画框之外|从颜色、构图和时代入手，让观看艺术变得更有线索。
art-02|艺术家的工作台|创作现场|进入艺术家的日常实践，看作品如何在反复尝试中形成。
art-03|城市公共艺术地图|开放画廊|寻找街道与广场上的作品，观察艺术如何改变公共空间。
art-04|手艺仍在继续|工坊记录者|拜访仍在工作的手艺人，记录材料、工具与时间留下的经验。
sport-01|比赛之外|终场观察|从训练、心理与团队关系出发，理解比分之外的体育。
sport-02|跑者的城市|下一公里|用脚步丈量不同街区，也记录普通跑者与城市的关系。
sport-03|动作拆解课|身体实验室|把复杂动作拆成可以理解的细节，找到更安全的练习方式。
sport-04|小众运动入门|场地探索局|认识不常见的运动项目，以及第一次参与需要知道的事。
life-01|住得更舒服|空间整理局|从真实居住问题出发，寻找不昂贵也能改善生活的方法。
life-02|普通人的工具箱|实用主义频道|测试真正解决问题的工具，也说明哪些功能并不必要。
life-03|慢一点生活实验|星期日研究所|尝试重新安排时间、物品与注意力，找回生活的节奏。
life-04|城市生存小事|日常问题部|解决租房、通勤与消费中的具体问题，让生活轻松一点。
nature-01|身边的自然课|野外十分钟|从窗边与街角开始，认识与我们共同生活的植物和动物。
nature-02|四季观察日志|物候记录站|跟随天气与生命的细微变化，重新建立对季节的感受。
  `.trim().split('\n');
  const templates = rows.map(row => {
    const [id, title, author, intro] = row.split('|');
    return { id, title, author, intro };
  });

  function introDisplayUnits(value) {
    return [...value].reduce((total, character) => {
      if (/\s/.test(character)) return total + 0.5;
      if (/[\x00-\x7F]/.test(character)) return total + 0.55;
      return total + 1;
    }, 0);
  }

  function classifyIntro(value) {
    const units = introDisplayUnits(value);
    if (units <= 25) return 'one';
    if (units <= 50) return 'two';
    return 'overflow';
  }

  function createTemplateDeck(random = Math.random) {
    let pool = [];
    let lastId = '';
    return function draw() {
      if (!pool.length) pool = templates.map((_, index) => index);
      let position = Math.floor(random() * pool.length);
      if (templates[pool[position]].id === lastId && pool.length > 1) position = (position + 1) % pool.length;
      const template = templates[pool.splice(position, 1)[0]];
      lastId = template.id;
      return { ...template };
    };
  }
  return { templates, createTemplateDeck, classifyIntro };
});
