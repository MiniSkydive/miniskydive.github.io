const examples = [
  ['01 / Complex instructions', 'Turn a poem into a video.',
    'MiniSkydive turns a single request into a video explaining a classical Chinese poem. Follow each step on screen, from drafting the commentary to assembling the final cut.',
    'Make a video explaining this poem line by line. Show me each step as you work.',
    ['Outlined the meaning of each line', 'Paired the commentary with visuals', 'Assembled the finished video']],
  ['02 / Real-time voice', 'From drawing a flower to explaining a paper.',
    'Give MiniSkydive voice commands in quick succession. It draws a flower, opens a research paper, then walks you through the main ideas and explains what the figures and tables show.',
    'Draw a flower. Now open this paper. Walk me through it and explain the figures and tables.',
    ['Drew a flower', 'Opened the research paper', 'Explained the main ideas, figures and tables']],
  ['03 / Long-term memory', 'Which cup hides the ball?',
    'In the Chinese shell game San Xian Gui Dong, the final frame alone gives no answer. MiniSkydive recalls earlier moves to track the ball and pick the right cup.',
    'Remember where the ball started. Which cup is it under now?',
    ['Recalled the starting position', 'Traced the swaps across earlier frames', 'Picked the correct cup and cleared the level']]
];
const chineseExamples = [
  ['01 / 复杂指令', '把一首古诗做成讲解视频。',
    '一句话交代任务，MiniSkydive 就会拆解制作流程。从逐句撰写解说词、搭配画面到合成视频，屏幕上实时显示每一步的进度。',
    '把这首古诗做成逐句讲解的视频，边做边在屏幕上显示步骤。',
    ['逐句梳理诗意，撰写解说词', '为每句解说搭配画面', '合成古诗讲解视频']],
  ['02 / 实时语音', '从画一朵花到讲解一篇论文。',
    '连续说出几条指令，MiniSkydive 逐条快速响应：先画一朵花，再打开论文，介绍论文的主要内容，讲解图表展示了什么。',
    '画一朵花。现在打开这篇论文。给我介绍一下论文，再讲讲里面的图表。',
    ['画出一朵花', '打开论文', '介绍论文的主要内容并讲解图表']],
  ['03 / 长程记忆', '记住每次换位，通关三仙归洞。',
    '只看最后一帧，很难猜出球藏在哪个碗下。MiniSkydive 能回忆之前的画面，追踪每次换位，选对藏球的碗。',
    '记住球一开始的位置。现在它在哪个碗下面？',
    ['回忆小球最初的位置', '结合之前的画面，追踪每次换位', '选中藏球的碗，成功过关']]
];
const introVideo = document.querySelector('.intro-film iframe');
const tabs = document.querySelectorAll('.options button');
const video = document.getElementById('demo-video');
const simulation = document.querySelector('.stage .window');
const replay = document.getElementById('replay');
function setVideo(videoId) {
  const source = videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : '';
  if (source === (video.getAttribute('src') || '')) return;
  if (source) video.src = source;
  else video.removeAttribute('src');
  video.hidden = !source;
  simulation.hidden = replay.hidden = Boolean(source);
  video.parentElement.classList.toggle('has-video', Boolean(source));
}
let selected = 0;
function showExample(index) {
  selected = index;
  const isZh = document.documentElement.lang === 'zh-CN';
  setVideo((isZh && tabs[index].dataset.videoZh) || tabs[index].dataset.video);
  tabs.forEach((tab, position) => tab.setAttribute('aria-pressed', position === index));
  const example = (isZh ? chineseExamples : examples)[index];
  video.title = example[1];
  ['label', 'headline', 'description', 'prompt'].forEach((id, position) => {
    document.getElementById(id).textContent = example[position];
  });
  const list = document.querySelector('ol');
  list.textContent = '';
  example[4].forEach(step => {
    const entry = document.createElement('li');
    entry.textContent = step;
    list.appendChild(entry);
  });
  const audio = document.getElementById('audio');
  audio.textContent = '';
  for (let bar = 0; bar < 36; bar++) {
    const line = document.createElement('span');
    line.style.height = 4 + 22 * Math.abs(Math.sin(bar * .43) * Math.cos(bar * 1.87)) + 'px';
    line.style.animationDelay = -(bar % 8) / 10 + 's';
    audio.appendChild(line);
  }
}
tabs.forEach((tab, index) => tab.addEventListener('click', () => showExample(index)));
replay.addEventListener('click', () => showExample(selected));
const languageButton = document.getElementById('language');
const localized = Array.from(document.querySelectorAll('[data-zh]'), element => ({
  element, english: element.innerHTML
}));
const diagram = document.querySelector('.architecture img');
const englishAlt = diagram.alt;
const accessibleLabels = Array.from(document.querySelectorAll('[data-label-zh]'), element => ({
  element, english: element.getAttribute('aria-label')
}));
function setLanguage(chinese) {
  document.documentElement.lang = chinese ? 'zh-CN' : 'en';
  languageButton.textContent = chinese ? 'EN' : '中文';
  languageButton.lang = chinese ? 'en' : 'zh-CN';
  languageButton.setAttribute('aria-label', chinese ? 'Switch to English' : '切换到中文');
  localized.forEach(({element, english}) => {
    element.innerHTML = chinese ? element.dataset.zh : english;
  });
  accessibleLabels.forEach(({element, english}) => {
    element.setAttribute('aria-label', chinese ? element.dataset.labelZh : english);
  });
  if (introVideo) {
    const introId = (chinese && introVideo.dataset.videoZh) || introVideo.dataset.video;
    const introSrc = introId ? `https://www.youtube-nocookie.com/embed/${introId}` : '';
    if (introSrc && introSrc !== (introVideo.getAttribute('src') || '')) {
      introVideo.src = introSrc;
    }
  }
  diagram.src = chinese ? 'static/images/workflow.zh.svg' : 'static/images/workflow.svg';
  diagram.alt = chinese ? '流式语音转写后，智能体规划下一步，由执行器操作 Mac。屏幕变化反馈给智能体，会话记忆保存并检索历史操作和截图。' : englishAlt;
  showExample(selected);
}
let savedLanguage;
try { savedLanguage = localStorage.getItem('miniskydive.language'); } catch (error) {}
setLanguage(savedLanguage === 'zh-CN');
languageButton.addEventListener('click', () => {
  setLanguage(document.documentElement.lang !== 'zh-CN');
  try { localStorage.setItem('miniskydive.language', document.documentElement.lang); } catch (error) {}
});

const canvas = document.querySelector('canvas');
function drawWave() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext('2d');
  context.scale(scale, scale);
  const gradient = context.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, '#345aff');
  gradient.addColorStop(.4, '#38c7fc');
  gradient.addColorStop(.75, '#3976ff');
  gradient.addColorStop(1, '#7f53ff');
  context.fillStyle = context.strokeStyle = gradient;
  const amplitude = Math.min(width * .22, height * .53);
  for (let row = 0; row < 92; row++) {
    const depth = row / 92;
    context.beginPath();
    for (let pixel = 0; pixel <= width + 4; pixel += 4) {
      const offset = pixel / width - .5;
      const crest = Math.pow(Math.abs(offset * 2), 2) * (.72 + .32 * Math.sin(offset * 17 + depth * 4));
      const ripple = Math.sin(offset * 14 + depth * 5) * .08;
      const level = height * .83 + depth * 63 - amplitude * (crest + ripple);
      context.lineTo(pixel, level);
      context.globalAlpha = .25 + .52 * Math.pow(Math.sin(depth * 6), 2);
      if (row % 2 === 0) context.fillRect(pixel, level, 1.4, 1.4);
    }
    context.globalAlpha = row % 8 === 0 ? .39 : .11;
    context.stroke();
  }
}
drawWave();
window.addEventListener('resize', drawWave);

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const section = entry.target;
      section.classList.toggle('in-view', entry.isIntersecting);
    });
  }, {threshold: .12});
  observer.observe(document.querySelector('.hero'));
}

const stage = document.querySelector('.stage');
const interactive = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
stage.addEventListener('pointermove', event => {
  if (!interactive.matches) return;
  const bounds = stage.getBoundingClientRect();
  const horizontal = (event.clientX - bounds.left) / bounds.width;
  const vertical = (event.clientY - bounds.top) / bounds.height;
  stage.style.setProperty('--light-x', horizontal * 100 + '%');
  stage.style.setProperty('--light-y', vertical * 100 + '%');
  stage.style.setProperty('--yaw', (horizontal - .5) * 6 + 'deg');
  stage.style.setProperty('--pitch', (.5 - vertical) * 6 + 'deg');
});
stage.addEventListener('pointerleave', () => {
  ['--yaw', '--pitch', '--light-x', '--light-y'].forEach(name => stage.style.removeProperty(name));
});
