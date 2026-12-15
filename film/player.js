(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const film = byId('film');
  const status = byId('playback-status');
  const url = new URL(location.href);
  let lang = url.searchParams.get('lang');
  if (!['en', 'zh'].includes(lang)) {
    lang = 'en';
    try { if (localStorage.getItem('cellnet-language') === 'zh') lang = 'zh'; } catch {}
  }

  const t = (en, zh) => lang === 'zh' ? zh : en;
  const staticText = document.querySelectorAll('[data-zh]');
  for (const el of staticText) el.dataset.en = el.textContent;

  // Seconds are shared by both edits. Each description is a text alternative
  // to the visual sequence and links back to the same point in the MP4.
  const chapters = [
    [0, 'One cell, tens of thousands of genes', '一个细胞的星空',
      'A single cell can express tens of thousands of genes. Each point of light in this star field represents a gene.',
      '一个细胞可同时表达数万个基因。星空中的每个光点都代表一个基因。'],
    [4, 'A narrow view', '取景框之外',
      'As the frame narrows, many points fall outside it. Models that select only a subset of genes can miss low-abundance RNAs.',
      '取景框逐渐收窄，许多星点落在框外。模型只选取部分基因时，可能会漏掉低丰度的 RNA。'],
    [8, 'Genes to pixels', 'DNA 序列定位',
      'What if DNA could give every gene a coordinate? Within each species, CellNet uses DNA sequence similarity to assign each gene a unique pixel.',
      '如果 DNA 能给每个基因一个坐标呢？在每个物种内，CellNet 根据 DNA 序列的相似性，为每个基因分配独立的像素位置。'],
    [14, 'The full picture', '转录组全景',
      'CellNet brings all the coding and non-coding RNAs measured in a cell into one image to model the full transcriptome.',
      'CellNet 把一个细胞中测得的所有编码和非编码 RNA 放入同一幅图像，对整个转录组进行建模。'],
    [18, 'Three layers', '三层信息融合',
      'RNA abundance sets pixel brightness. A mask distinguishes a measured zero from a gene the assay did not measure. The third layer identifies each gene from its DNA sequence. CellNet combines these layers in a 384 × 384 image.',
      '第一层用像素亮度表示 RNA 表达量。第二层用测量掩码区分测得的零值和未测量的基因。第三层用 DNA 序列标识每个基因。三层信息融合为一幅 384 × 384 像素的图像。'],
    [26, 'Image patches', '图块与计算量',
      'CellNet divides the image into patches of 16 × 16 pixels. Each non-empty patch becomes one token, giving at most 576 tokens per cell.',
      'CellNet 将图像切成 16 × 16 像素的图块。每个非空图块生成一个标记，每个细胞最多包含 576 个标记。'],
    [30, 'Pretraining', '跨物种预训练',
      'CellNet learned from 231 million cells across 40 species and more than one million gene sequences.',
      'CellNet 的预训练数据涵盖 40 个物种、2.31 亿个细胞和超过 100 万条基因序列。'],
    [34, 'Two readouts', '细胞与基因',
      'The encoder captures the state of a whole cell. For each gene, the decoder combines its DNA identity with information from the entire transcriptome image. The features it assigns to a gene can therefore vary from cell to cell.',
      '编码器概括整个细胞的状态。解码器结合基因的 DNA 身份和整幅转录组图像，提取这个基因在当前细胞中的特征。同一个基因在不同细胞中的特征也会随之变化。'],
    [38, 'Cell states', '识别细胞状态',
      'CellNet distinguishes rare cell populations and states induced by different stimuli, even among cells of the same lineage.',
      'CellNet 能识别稀有细胞群，也能区分同一谱系中由不同刺激诱导的细胞状态。'],
    [42, 'Unmeasured RNA', '推断未测 RNA',
      'Across experimental platforms and species, CellNet uses the RNAs observed in a cell to infer expression levels for genes left unmeasured.',
      '在不同实验平台和物种中，CellNet 都能利用细胞内已测得的 RNA 信息，推断未测 RNA 的表达量。'],
    [46, 'Allelic effects', '预测等位基因效应',
      'CellNet compares reference and alternative DNA sequences in the same cell to predict how a variant may shift expression. The predicted effect can differ between cell states.',
      'CellNet 在相同细胞背景下比较参考与替代等位基因的 DNA 序列，预测变异对基因表达的影响。这种影响可能随细胞状态而变化。'],
    [50, 'RNA partners', '推断 RNA 伙伴',
      'CellNet uses the full transcriptome to infer coding partners for each RNA. For MALAT1, it highlights PF4 in platelets and LYZ in monocytes. These predictions describe functional associations and cannot establish direct physical binding.',
      'CellNet 根据细胞的全转录组推断每条 RNA 的编码伙伴。以 MALAT1 为例，在血小板中突出的是 PF4，在单核细胞中则是 LYZ。连线表示模型推断的功能关联，不能证明分子直接结合。'],
    [54, 'Partner retention', '伙伴保留率',
      'For 15,638 RNAs across 25 human organs, researchers ranked coding partners by the similarity of their CellNet features in each context. Retention is the fraction of the top 30 partners shared between cell types in one organ or between organs for one cell type.',
      '研究人员分析了 25 个人体器官中的 15,638 条 RNA，按 CellNet 在每种细胞环境中提取的特征相似度，为每条 RNA 选出排名前 30 的编码伙伴。比较同一器官内不同细胞类型，或不同器官中的同一细胞类型，两份名单共有的伙伴数除以 30 就是保留率。'],
    [58, 'Stability and plasticity', '稳定性与可塑性',
      'The more partners two lists share, the more stable the network. CellNet revealed a continuous spectrum from stability to plasticity across human organs. A separate analysis confirmed that long non-coding RNAs change partners more often than coding genes in glioblastomas.',
      '两份名单重叠越多，网络越稳定。通过比较伙伴保留率，CellNet 揭示了人体器官中从稳定到可塑的连续谱。对胶质母细胞瘤的独立分析也发现，长链非编码 RNA 比编码基因更常更换伙伴。'],
    [62, 'Stable networks', '稳定的伙伴网络',
      'Ancient, essential coding genes often retain the same partners. Genes at this end of the spectrum more often have broad promoters and show stronger purifying selection.',
      '古老、必需的编码基因往往保留相似的伙伴。在连续谱的稳定端，基因更常具有宽型启动子，也受到更强的纯化选择。'],
    [66, 'Rewiring', '伙伴网络重连',
      'Enhancer-linked genes and many non-coding RNAs change partners more often. These patterns offer clues to how RNA networks vary during development, across species and in cancer.',
      '增强子相关基因和许多非编码 RNA 更常更换伙伴。这一规律为研究发育、进化和癌症中的 RNA 网络变化提供了线索。'],
    [70, 'Open atlases', '开放图谱',
      'Explore three open resources from CellNet’s panoramic modelling of single-cell transcriptomes. The atlases cover transcriptome images across species, human RNA partners and predicted shifts in expression between human alleles.',
      'CellNet 通过单细胞转录组全景建模，构建了三大开放图谱，分别展示多物种转录组图像、人类 RNA 伙伴关系和人类等位基因间的预测表达变化。'],
  ];

  function message(en, zh) {
    status.textContent = t(en, zh);
    status.hidden = false;
  }

  function mediaError() {
    message('The film could not load. Try downloading the MP4 below.', '短片加载失败，请尝试下载下方的 MP4。');
  }

  async function play() {
    try {
      await film.play();
    } catch (error) {
      if (error.name === 'NotAllowedError') {
        message('Press play to start with sound.', '请点击播放，开启有声观看。');
      } else if (error.name !== 'AbortError') {
        mediaError();
      }
    }
  }

  function jump(seconds) {
    film.currentTime = seconds;
    film.focus({ preventScroll: true });
    if (film.getBoundingClientRect().top < 0) film.scrollIntoView({ block: 'center' });
    play();
  }

  function updateChapter() {
    const time = film.currentTime;
    Array.from(byId('chapters').children).forEach((button, i) => {
      const active = chapters[i][0] <= time && (!chapters[i + 1] || time < chapters[i + 1][0]);
      if (active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function element(tag, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  }

  function renderChapters() {
    const nav = byId('chapters');
    const list = byId('transcript-list');
    nav.replaceChildren();
    list.replaceChildren();
    nav.setAttribute('aria-label', t('Film chapters', '短片章节'));
    for (const [seconds, en, zh, summaryEn, summaryZh] of chapters) {
      const stamp = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
      const name = t(en, zh);
      const button = element('button');
      const link = element('button', stamp);
      for (const control of [button, link]) {
        control.type = 'button';
        control.setAttribute('aria-label', t(`Play from ${stamp}, ${name}`, `从 ${stamp} 播放，${name}`));
        control.addEventListener('click', () => jump(seconds));
      }
      button.className = 'chapter';
      button.append(element('span', stamp), element('strong', name));
      nav.append(button);

      const item = element('li');
      const copy = element('div');
      copy.append(element('h2', name), element('p', t(summaryEn, summaryZh)));
      item.append(link, copy);
      list.append(item);
    }
    updateChapter();
  }

  function loadEdition() {
    const position = film.ended ? 0 : film.currentTime;
    const resume = !film.paused && !film.ended;
    film.pause();
    status.hidden = true;
    document.documentElement.lang = t('en', 'zh-CN');
    for (const el of staticText) el.textContent = el.dataset[lang];
    document.title = 'CellNet — ' + byId('film-title').textContent;
    const language = byId('language');
    language.textContent = t('中文', 'EN');
    language.lang = t('zh-CN', 'en');
    language.setAttribute('aria-label', t('切换至中文版', 'Switch to English'));

    const download = byId('video-download');
    download.href = `cellnet-film-${lang}.mp4?v=12`;
    film.poster = t('poster.jpg?v=12', 'poster-zh.jpg?v=12');
    film.src = download.href;
    film.load();
    if (position > 0) film.currentTime = position;
    renderChapters();
    if (resume) play();
  }

  byId('language').addEventListener('click', () => {
    lang = t('zh', 'en');
    url.searchParams.set('lang', lang);
    try { history.replaceState(null, '', url); } catch {}
    try { localStorage.setItem('cellnet-language', lang); } catch {}
    loadEdition();
  });

  byId('replay').addEventListener('click', () => jump(0));
  film.addEventListener('timeupdate', updateChapter);
  film.addEventListener('seeked', updateChapter);
  film.addEventListener('playing', () => { status.hidden = true; });
  film.addEventListener('error', mediaError);

  // Native controls provide space, seeking and fullscreen shortcuts.
  film.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key.toLowerCase();
    if (key === 'k') {
      event.preventDefault();
      if (film.paused) play();
      else film.pause();
    } else if (key === 'm') {
      event.preventDefault();
      film.muted = !film.muted;
    }
  });

  loadEdition();
  for (const id of ['language', 'replay', 'film', 'chapters', 'transcript']) byId(id).hidden = false;
  if (url.searchParams.get('autoplay') === '1' && !matchMedia('(prefers-reduced-motion: reduce)').matches) play();
})();
