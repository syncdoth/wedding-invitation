const designs = {
  single: {
    title: 'A moment, <br><em>forever.</em>',
    copy: '함께 걸어온 순간을 한 장에.<br>우리의 봄날에 초대합니다.',
    material: '1단 · 사진 카드 + 반투명 표지 + 작은 황동 핀',
    reference: 'https://www.instagram.com/momentsinink.design/reel/Ddjf43TsFa1/',
    views: ['closed', 'open', 'back'], labels: ['겹쳐 보기', '펼쳐 보기', '뒷면'],
    descriptions: ['사진 위에 포개지는 반투명한 한 장', '작은 핀을 중심으로, 두 사람의 순간이 드러납니다', '봄날의 약속과 찾아오시는 길']
  },
  bifold: {
    title: 'Tied with <br><em>love.</em>',
    copy: '이름을 묶은 다정한 매듭.<br>한 번 펼치면 나타나는 우리의 순간.',
    material: '2단 · 위로 한 번 펼치는 리본 접지',
    reference: 'https://www.instagram.com/p/DRuSGZtj888/',
    views: ['closed', 'unwrapped', 'open'], labels: ['접힌 모습', '리본 풀기', '위로 펼치기'],
    descriptions: ['바깥 표지에는 큰 이름 글자와 아이보리 리본', '리본을 풀었어요. 표지를 위로 펼쳐보세요', '안쪽 윗면은 사진, 아랫면은 날짜·그림·초대 문구']
  },
  trifold: {
    title: 'An open <br><em>heart.</em>',
    copy: '위로 한 번, 아래로 한 번.<br>포개진 마음 사이로 전하는 초대.',
    material: '3단 · 위아래로 펼치는 아치 접지',
    reference: 'https://www.instagram.com/p/DZyrg-xkZr2/',
    views: ['closed', 'top', 'open'], labels: ['접힌 모습', '위 열기', '아래도 펼치기'],
    descriptions: ['위아래 두 곡선이 겹쳐 닫힌 세 면의 청첩장', '윗 덮개를 위로 열었어요. 아랫 덮개도 펼쳐보세요', '위 아치·가운데 내지·아래 아치가 세로로 이어집니다']
  }
};
const drawings = {
  1: {file:'assets/portraits/simple/01-minimal-line.png',name:'최소 선화',letter:'A',description:'꼭 필요한 윤곽선만 남긴 그림'},
  2: {file:'assets/portraits/simple/02-flat-shapes.png',name:'단순 색면',letter:'B',description:'큰 색면과 실루엣만으로 담은 두 사람'},
  3: {file:'assets/portraits/simple/03-soft-doodle.png',name:'작은 캐릭터',letter:'C',description:'둥근 선과 작은 표정으로 남긴 순간'}
};
const tabs = [...document.querySelectorAll('[role="tab"]')];
const panels = [...document.querySelectorAll('[role="tabpanel"]')];
const stepButtons = [...document.querySelectorAll('[data-step]')];
const drawingButtons = [...document.querySelectorAll('[data-drawing]')];
const steps = {single:0,bifold:0,trifold:0};
const selectedDrawings = {bifold:'1',trifold:'1'};
const artDialog = document.getElementById('art-dialog');
const detailDialog = document.getElementById('detail-dialog');
let activeDesign = 'trifold';
let lastFold = 'trifold';
let drawingRequest = 0;
let motionFrame;

function instantForKeyboard(event) {
  if (event?.detail !== 0) return;
  cancelAnimationFrame(motionFrame);
  document.body.classList.add('no-motion');
  motionFrame = requestAnimationFrame(() => {
    motionFrame = requestAnimationFrame(() => document.body.classList.remove('no-motion'));
  });
}
function writeURL() {
  const params = new URLSearchParams(location.search);
  params.set('design', activeDesign);
  if (activeDesign === 'single') params.delete('drawing');
  else params.set('drawing', selectedDrawings[activeDesign]);
  params.set('view', designs[activeDesign].views[steps[activeDesign]]);
  history.replaceState(null, '', `${location.pathname}?${params}${location.hash}`);
}
function renderCombination() {
  const id = selectedDrawings[activeDesign];
  const number = activeDesign === 'single' ? 1 : (activeDesign === 'bifold' ? 1 : 4) + Number(id);
  const label = activeDesign === 'single' ? '1단 · 반투명 표지' : `${activeDesign === 'bifold' ? '2단' : '3단'} × ${drawings[id].name}`;
  document.getElementById('combination-number').textContent = String(number).padStart(2,'0');
  document.getElementById('combination-label').textContent = label;
  document.getElementById('material-note').textContent = designs[activeDesign].material + (id ? ` · 그림 ${drawings[id].letter}` : '');
}
function renderStep() {
  const config = designs[activeDesign];
  const step = steps[activeDesign];
  document.querySelector(`#panel-${activeDesign} .stage`).dataset.view = config.views[step];
  stepButtons.forEach((button,index) => {
    button.hidden = index >= config.views.length;
    button.textContent = config.labels[index] || '';
    button.setAttribute('aria-pressed',String(index === step));
  });
  document.getElementById('view-description').textContent = config.descriptions[step];
  const vellum = document.getElementById('vellum');
  vellum.setAttribute('aria-expanded',String(steps.single === 1));
  vellum.setAttribute('aria-label',steps.single === 1 ? '반투명 표지 닫기' : '반투명 표지 열기');
  vellum.tabIndex = steps.single === 2 ? -1 : 0;
  const bifold = document.getElementById('bifold-book');
  bifold.setAttribute('aria-expanded',String(steps.bifold === 2));
  bifold.setAttribute('aria-label',['2단 청첩장 리본 풀기','2단 청첩장 위로 펼치기','2단 청첩장 접고 리본 묶기'][steps.bifold]);
  const trifold = document.getElementById('trifold-book');
  trifold.setAttribute('aria-expanded',String(steps.trifold > 0));
  trifold.setAttribute('aria-label',['3단 청첩장 위 덮개 열기','3단 청첩장 아래 덮개 펼치기','3단 청첩장 위아래 접기'][steps.trifold]);
}
async function renderDrawing() {
  const design = activeDesign === 'single' ? lastFold : activeDesign;
  const id = selectedDrawings[design];
  const drawing = drawings[id];
  const request = ++drawingRequest;
  drawingButtons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.drawing === id)));
  document.querySelectorAll('[data-choose-drawing]').forEach(button => {
    const selected = button.dataset.chooseDrawing === id;
    button.setAttribute('aria-pressed',String(selected));
    button.textContent = selected ? '선택한 그림 ✓' : '이 그림 사용';
  });
  document.getElementById('drawing-selection').textContent = `${drawing.letter} · ${drawing.description}`;
  const image = new Image();
  image.src = drawing.file;
  try { await image.decode(); } catch { /* Fallback for older browsers without decode(). */ }
  if (request !== drawingRequest) return;
  document.querySelectorAll(`#panel-${design} .portrait-art, #detail-dialog .portrait-art`).forEach(portrait => {
    portrait.src = drawing.file;
    portrait.alt = `세현과 유민의 ${drawing.name}`;
  });
}
function showDesign(id,event,updateURL=true) {
  if (!Object.hasOwn(designs,id)) return;
  instantForKeyboard(event);
  activeDesign = id;
  if (id !== 'single') lastFold = id;
  const config = designs[id];
  document.body.dataset.design = id;
  tabs.forEach(tab => {
    const selected = tab.dataset.design === id;
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  panels.forEach(panel => { panel.hidden = panel.id !== `panel-${id}`; });
  document.getElementById('title').innerHTML = config.title;
  document.getElementById('intro-copy').innerHTML = config.copy;
  document.getElementById('drawing-picker').hidden = id === 'single';
  document.getElementById('single-note').hidden = id !== 'single';
  document.getElementById('detail-link').hidden = id === 'single';
  document.getElementById('pdf-link').hidden = id !== 'single';
  document.getElementById('test-print-link').hidden = id !== 'single';
  const reference = document.getElementById('reference-link');
  reference.hidden = !config.reference;
  if (config.reference) reference.href = config.reference;
  renderCombination();
  renderStep();
  renderDrawing();
  if (updateURL) writeURL();
}
function showStep(step,event,updateURL=true) {
  if (!Number.isInteger(step) || step < 0 || step >= designs[activeDesign].views.length) return;
  instantForKeyboard(event);
  steps[activeDesign] = step;
  renderStep();
  if (updateURL) writeURL();
}
function chooseDrawing(id,event) {
  if (!Object.hasOwn(drawings,id)) return;
  instantForKeyboard(event);
  if (activeDesign === 'single') showDesign(lastFold,event,false);
  selectedDrawings[activeDesign] = String(id);
  // Show the place where the artwork is printed as soon as a style is selected.
  steps[activeDesign] = 2;
  renderCombination();
  renderStep();
  renderDrawing();
  writeURL();
}
function openDialog(dialog) { dialog.showModal(); document.body.classList.add('dialog-open'); }
for (const tab of tabs) {
  tab.addEventListener('click',event => showDesign(tab.dataset.design,event));
  tab.addEventListener('keydown',event => {
    const index = tabs.indexOf(tab);
    const next = {ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].focus();
    showDesign(tabs[next].dataset.design,{detail:0});
  });
}
stepButtons.forEach(button => button.addEventListener('click',event => showStep(Number(button.dataset.step),event)));
drawingButtons.forEach(button => button.addEventListener('click',event => chooseDrawing(button.dataset.drawing,event)));
document.getElementById('vellum').addEventListener('click',event => showStep(steps.single === 1 ? 0 : 1,event));
for (const [id,elementId] of [['bifold','bifold-book'],['trifold','trifold-book']]) {
  document.getElementById(elementId).addEventListener('click',event => showStep((steps[id]+1)%designs[id].views.length,event));
}
document.querySelectorAll('[data-open-gallery]').forEach(button => button.addEventListener('click',() => openDialog(artDialog)));
document.getElementById('detail-link').addEventListener('click',() => openDialog(detailDialog));
document.querySelectorAll('[data-choose-drawing]').forEach(button => button.addEventListener('click',event => {
  chooseDrawing(button.dataset.chooseDrawing,event);
  artDialog.close();
}));
for (const dialog of [artDialog,detailDialog]) {
  dialog.querySelector('.close-dialog').addEventListener('click',() => dialog.close());
  dialog.addEventListener('close',() => { if (!document.querySelector('dialog[open]')) document.body.classList.remove('dialog-open'); });
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  });
}
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && !document.querySelector('dialog[open]')) showStep(0,{detail:0});
});
function restoreURL() {
  const params = new URLSearchParams(location.search);
  const aliases = {vellum:'single',ribbon:'bifold',arch:'trifold'};
  const requested = params.get('design') || (params.has('view') ? 'single' : 'trifold');
  const design = Object.hasOwn(designs,requested) ? requested : (aliases[requested] || 'trifold');
  const rawView = params.get('view');
  const view = designs[design].views.indexOf(rawView === 'peek' ? 'top' : (design === 'single' && rawView === 'front' ? 'closed' : rawView));
  steps[design] = view < 0 ? 0 : view;
  if (design !== 'single') selectedDrawings[design] = Object.hasOwn(drawings,params.get('drawing')) ? params.get('drawing') : '1';
  showDesign(design,{detail:0},false);
}
window.addEventListener('popstate',restoreURL);
restoreURL();
