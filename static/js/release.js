const examples = [
  ['01 / Desktop Agent', 'From a request to a result.',
    'MiniSkydive moves between apps and the terminal. It can inspect a project, run a test and check the output before reporting back.',
    'Which test failed in the last build?',
    ['Opened the project in Terminal', 'Read the latest build log', 'Found one failure: test_checkout']],
  ['02 / Streaming voice', 'It starts before you finish.',
    'As soon as MiniSkydive hears the app name, it can start opening it. Change your mind mid-sentence and it follows your correction.',
    'Open Safari and search for… actually, use the local docs.',
    ['“Open Safari” — launching Safari', '“Actually” — paused the search', 'Opened the local docs instead']],
  ['03 / Long-horizon memory', 'Go back to the moment.',
    'Find the screen, conversation and actions behind a past decision. Ask for a time range to search the current session’s recorded history.',
    'What was on my screen just before lunch?',
    ['Searched this session from 11:30 to noon', 'Retrieved the 11:52 screen capture', 'You were reviewing the checkout error.']]
];
const chineseExamples = [
  ['01 / 桌面智能体', '从一句话到执行结果。',
    'MiniSkydive 可以在应用和终端之间切换，检查项目、运行测试，核对输出后再向你汇报。',
    '上一次构建中，哪个测试失败了？',
    ['已在终端打开项目', '已读取最新构建日志', '发现一项失败的测试：test_checkout']],
  ['02 / 流式语音', '话还没说完，操作已经开始。',
    '听到应用名称，MiniSkydive 就能开始打开它。说到一半改了主意？直接说出新的要求即可。',
    '打开 Safari，搜索一下……等等，还是查本地文档吧。',
    ['“打开 Safari”——正在启动浏览器', '“等等”——已暂停搜索', '已改为打开本地文档']],
  ['03 / 长时记忆', '回到刚才的工作现场。',
    '指定时间范围，找回当前会话中的屏幕截图、对话和操作，回顾当时做决定的依据。',
    '午饭前我的屏幕上是什么？',
    ['已检索当前会话中 11:30 至 12:00 的记录', '已找到 11:52 的屏幕截图', '当时你正在查看结账流程的报错。']]
];
const tabs = document.querySelectorAll('.options button');
let selected = 0;
function showExample(index) {
  selected = index;
  tabs.forEach((tab, position) => tab.setAttribute('aria-pressed', position === index));
  const example = (document.documentElement.lang === 'zh-CN' ? chineseExamples : examples)[index];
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
document.getElementById('replay').addEventListener('click', () => showExample(selected));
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
  document.querySelectorAll('#sketch path').forEach(path => {
    path.style.setProperty('--length', Math.ceil(path.getTotalLength()) + 1);
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const section = entry.target;
      section.classList.toggle('in-view', entry.isIntersecting);
      if (entry.isIntersecting && section.matches('#sketch, .timeline article')) {
        observer.unobserve(section);
      }
    });
  }, {threshold: .12});
  document.querySelectorAll('.hero, #workflow, .timeline article, #sketch').forEach(section => observer.observe(section));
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
