const examples = [
  ['01 / Agent interaction', 'One request, several steps.',
    'MiniSkydive breaks complex instructions into steps and follows your constraints. Ask for a change midway and it adjusts the plan.',
    'Compare the last two builds and rerun only the new failures. Skip the slow tests.',
    ['Compared both build logs', 'Found two new failures and skipped the slow one', 'Reran test_checkout and reported the result']],
  ['02 / Real-time voice', 'Start speaking. Interrupt anytime.',
    'As soon as MiniSkydive hears the app name, it can start opening it. Change your mind mid-sentence and it follows your correction.',
    'Open Safari and search for… actually, use the local docs.',
    ['“Open Safari” — launching Safari', '“Actually” — paused the search', 'Opened the local docs instead']],
  ['03 / Long-term memory', 'Pick up an earlier task.',
    'Find the screen, conversation and actions behind a past decision. Ask for a time range to search the current session’s recorded history.',
    'Which test was I looking at before lunch? Show me the screenshot.',
    ['Searched this session from 11:30 to noon', 'Retrieved the 11:52 screen capture', 'You were reviewing the checkout error.']]
];
const chineseExamples = [
  ['01 / 智能体交互', '听懂复杂指令，分步完成任务。',
    'MiniSkydive 能拆解多步任务，按你指定的条件执行。中途补充要求，它也会相应调整计划。',
    '对比最近两次构建，只重跑新增的失败用例。慢测试就跳过吧。',
    ['已对比两次构建日志', '发现两个新增失败用例，已跳过其中的慢测试', '已重跑 test_checkout 并汇报结果']],
  ['02 / 实时语音', '开口即响应，随时能打断。',
    '听到应用名称，MiniSkydive 就能开始打开它。说到一半改了主意？直接说出新的要求即可。',
    '打开 Safari，搜索一下……等等，还是查本地文档吧。',
    ['“打开 Safari”——正在启动浏览器', '“等等”——已暂停搜索', '已改为打开本地文档']],
  ['03 / 长时记忆', '找回现场，接着上次的任务继续。',
    '指定时间范围，找回当前会话中的屏幕截图、对话和操作，回顾当时做决定的依据。',
    '午饭前我在看哪个测试？把当时的截图找出来。',
    ['已检索当前会话中 11:30 至 12:00 的记录', '已找到 11:52 的屏幕截图', '当时你正在查看结账流程的报错。']]
];
const tabs = document.querySelectorAll('.options button');
const video = document.getElementById('demo-video');
const simulation = document.querySelector('.stage .window');
const replay = document.getElementById('replay');
function setVideo(source) {
  if (source === (video.getAttribute('src') || '')) return;
  video.pause();
  if (source) video.src = source;
  else video.removeAttribute('src');
  video.hidden = !source;
  simulation.hidden = replay.hidden = Boolean(source);
  video.parentElement.classList.toggle('has-video', Boolean(source));
  video.load();
}
video.addEventListener('error', () => {
  if (video.error) setVideo('');
});
let selected = 0;
function showExample(index) {
  selected = index;
  setVideo(tabs[index].dataset.video);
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
      if (entry.isIntersecting && section.matches('#sketch')) {
        observer.unobserve(section);
      }
    });
  }, {threshold: .12});
  document.querySelectorAll('.hero, #sketch').forEach(section => observer.observe(section));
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
