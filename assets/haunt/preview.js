// This portfolio demo has no connection to HAUNT or persistent storage.
(() => {
 const dialog = document.querySelector('#screens');
 if (!dialog?.showModal) return;
 const settings = dialog.querySelector('#demo-settings');
 const options = dialog.querySelector('#demo-options');
 const body = dialog.querySelector('.demo-body');
 const tabs = [...dialog.querySelectorAll('.demo-nav button')];
 const screenshot = dialog.querySelector('.preview-foot a');

 function changeLayout(layout) {
  setExpanded(false);
  dialog.dataset.layout = layout;
  for (const button of dialog.querySelectorAll('[data-preview]')) {
   button.setAttribute('aria-pressed', String(button.dataset.preview === layout));
  }
  screenshot.href = 'assets/haunt/dashboard-' + layout + '.png?v=4';
 }
 function showSettings(show, restoreFocus = false) {
  settings.setAttribute('aria-expanded', String(show));
  options.hidden = !show;
  if (restoreFocus) settings.focus();
 }
 function changePage(name, focus = true) {
  for (const section of body.querySelectorAll('[data-view]')) section.hidden = section.dataset.view !== name;
  for (const tab of tabs) {
   const active = tab.dataset.page === name;
   tab.setAttribute('aria-pressed', String(active));
   if (focus && active) tab.focus({preventScroll:true});
  }
  const overview = name === 'overview';
  screenshot.hidden = !overview;
  expand.hidden = overview;
  if (overview) setExpanded(false);
  body.scrollTop = 0;
 }
 // One fictional record set drives the three views. No target data is loaded.
 const findings = [
  {id:'F-01', level:'HIGH', title:'프로필 공개 범위'},
  {id:'F-02', level:'MEDIUM', title:'계정 표시 이름'},
  {id:'F-03', level:'LOW', title:'알림 수신 설정'}
 ];
 const find = selector => dialog.querySelector(selector);
 const rowViews = ['review', 'report', 'agent'];
 const filter = find('#review-filter');
 const expand = find('#expand-record');
 let selected = findings[0].id;
 let severity = 'ALL';
 let reportMode = 'all';
 let step = 10;
 let stepView = 'times';

 function append(parent, tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  parent.append(node);
  return node;
 }
 function choose(attribute, value) {
  for (const el of dialog.querySelectorAll('['+attribute+']')) {
   el.setAttribute('aria-pressed', String(el.getAttribute(attribute) === value));
  }
 }
 function buildRows() {
  for (const view of rowViews) {
   const table = find('#'+view+'-rows');
   for (const item of findings) {
    const row = append(table, 'tr');
    row.dataset.id = item.id;
    if (view === 'review') {
     const box = append(append(row, 'td'), 'input');
     box.type = 'checkbox';
     box.value = item.id;
     box.setAttribute('aria-label',item.id+' 검토 완료');
     box.defaultChecked = item.id === 'F-03';
     item.box = box;
    }
    append(append(row, 'td'), 'b', item.level, 'level '+item.level.toLowerCase());
    const title = append(row,'td');
    const name = view === 'report' ? title : append(title, 'button', undefined, 'record-pick');
    append(name, 'b', item.id);
    append(name, 'span', item.title, 'title-part');
    if (view === 'review') append(row,'td','Decepticon','optional');
    append(row,'td').dataset.status = item.id;
   }
  }
  for (const level of ['ALL','CRITICAL','HIGH','MEDIUM','LOW','INFO']) {
   const n = findings.filter(item=>level==='ALL'||item.level===level).length;
   const button = append(find('#severity-options'),'button',(level==='ALL'?'전체':level)+' '+n);
   button.dataset.severity = level;
   if (level !== 'ALL' && n) {
    for (const counts of dialog.querySelectorAll('#phase-counts, #severity-counts')) {
     append(counts,'b',level+' '+n,'level '+level.toLowerCase());
    }
   }
  }
 }
 function updateRows() {
  const waiting = [], done = [];
  const visible = [];
  for (const item of findings) {
   const state = item.box.checked ? 'done' : 'waiting';
   (item.box.checked ? done : waiting).push(item.id);
   if ((severity === 'ALL'||item.level === severity) && (filter.value === 'all'||filter.value === state)) {
    visible.push(item.id);
   }
  }
  if (visible.length && !visible.includes(selected)) selected = visible[0];
  for (const row of dialog.querySelectorAll('.record-table tr[data-id]')) {
   const id = row.dataset.id;
   if (row.parentElement.id === 'report-rows') {
    row.hidden = reportMode === 'done' && !done.includes(id);
    continue;
   }
   if (row.parentElement.id === 'review-rows') row.hidden = !visible.includes(id);
   row.classList.toggle('chosen', id === selected);
   row.querySelector('button').setAttribute('aria-pressed', String(id === selected));
  }
  const item = findings.find(record => record.id === selected);
  for (const detail of dialog.querySelectorAll('[data-finding-detail]')) {
   detail.replaceChildren();
   const heading = append(detail,'h5');
   append(heading,'b',item.level,'level '+item.level.toLowerCase());
   append(heading,'span',item.id+' · '+item.title);
   append(detail,'p','대상 01  /  Decepticon  /  실행 #08');
   append(detail,'p','엔드포인트 · 비공개');
   append(detail,'span').dataset.status = item.id;
  }
  for (const status of dialog.querySelectorAll('[data-status]')) {
   const reviewed = done.includes(status.dataset.status);
   status.textContent = reviewed ? '검토 완료' : '검토 대기';
   status.classList.toggle('complete', reviewed);
  }
  find('#no-results').hidden = visible.length > 0;
  find('#selected-record').hidden = !visible.length;
  find('#match-count').textContent = visible.length+' / '+findings.length+'건';
  const emptyReport = reportMode === 'done' && !done.length;
  find('#empty-report').hidden = !emptyReport;
  find('#report-rows').closest('table').hidden = emptyReport;
  find('#quality-pending').textContent = waiting.length+'건';
  find('#review-rate').textContent = Math.round(100 * done.length / findings.length)+'%';
  find('[data-report-meter]').value = done.length;
  find('[data-report-count]').textContent = '전체 '+findings.length+'건 · 검토 완료 '+done.length+'건 · 대기 '+waiting.length+'건';
  for (const [key, group] of [['left',waiting],['done',done]]) {
   for (const el of dialog.querySelectorAll('[data-'+key+']')) el.textContent = String(group.length).padStart(2,'0');
  }
  find('[data-pending-list]').textContent = waiting.join(' · ') || '없음';
  find('[data-done-list]').textContent = done.join(' · ') || '없음';
  find('[data-reviewed]').value = done.length;
  for (const el of dialog.querySelectorAll('[data-fraction]')) el.textContent = done.length+' / '+findings.length;
  choose('data-severity',severity);
  choose('data-report-view',reportMode);
 }
 function clearFilters() {
  filter.value = 'all';
  severity = 'ALL';
 }

 // Display times for the sample session, 11:20:00–11:38:24.
 const durations = [65,75,100,90,120,150,135,85,104,90,90];
 const two = n => String(n).padStart(2,'0');
 const elapsed = seconds => two(Math.floor(seconds/60))+':'+two(seconds%60);
 const clock = seconds => '11:'+elapsed(20*60+seconds);
 function buildSteps() {
  durations.forEach((duration, i) => {
   const button = append(find('#demo-steps'),'button');
   button.dataset.stage = i;
   button.setAttribute('aria-label',two(i+1)+'단계 · 완료 · '+elapsed(duration));
   append(button,'b',two(i+1));
   append(button,'span','단계 완료');
   append(button,'time',elapsed(duration));
   append(find('#step-timeline'),'i').style.flexGrow = duration;
  });
 }
 function showStep() {
  const start = durations.slice(0,step).reduce((a,b)=>a+b,0);
  const end = start + durations[step];
  const box = find('#step-record');
  box.replaceChildren();
  dialog.querySelectorAll('#step-timeline i').forEach((part,index) => {
   part.classList.toggle('highlight',index === step);
  });
  choose('data-stage',String(step));
  choose('data-step-view',stepView);
  find('#detail-number').textContent = two(step+1)+' / 11';
  append(box,'h5',two(step+1)+'단계 · 완료');
  const rows = stepView === 'log'
   ? [[clock(start),'단계 시작'],[clock(end),'단계 완료']]
   : stepView === 'results'
    ? [['실행 기록','#08'],['단계 상태','완료'],['전체 실행의 발견 항목','3건']]
    : [['시작',clock(start)],['종료',clock(end)],['소요 시간',elapsed(end-start)]];
  const fields = append(box,'dl',undefined,'record-fields');
  for (const [label, value] of rows) {
   const pair = append(fields,'div');
   append(pair,'dt',label);
   append(pair,'dd',value);
  }
 }
 function showLog(name) {
  choose('data-log',name);
  for (const group of dialog.querySelectorAll('[data-entries]')) group.hidden = group.dataset.entries !== name;
 }
 function setExpanded(active) {
  dialog.classList.toggle('expanded',active);
  expand.setAttribute('aria-pressed',String(active));
  expand.textContent = active ? '원래 크기 ↙' : '크게 보기 ⤢';
 }
 function resetViews() {
  for (const item of findings) item.box.checked = item.box.defaultChecked;
  selected = findings[0].id;
  clearFilters();
  reportMode = 'all';
  step = durations.length-1;
  stepView = 'times';
  updateRows();
  showLog('transcript');
  showStep();
 }
 buildRows();
 buildSteps();
 body.addEventListener('change', event => {
  const box = event.target;
  if (box.type === 'checkbox') selected = box.value;
  updateRows();
  if (box.type === 'checkbox' && box.closest('tr').hidden) {
   (find('#review-rows tr:not([hidden]) input') || find('#clear-filters')).focus();
  }
 });
 body.addEventListener('click', event => {
  const button = event.target.closest('button');
  const row = event.target.closest('tr[data-id]');
  if (row && row.querySelector('button') && !event.target.closest('input')) {
   if (row.parentElement.id === 'agent-rows') clearFilters();
   selected = row.dataset.id;
   updateRows();
  }
  if (!button) return;
  const {severity:level, reportView, stage, stepView:view, log} = button.dataset;
  if (level || button.id === 'clear-filters') {
   if (level) severity = level; else clearFilters();
   updateRows();
   if (!level) find('[data-severity="ALL"]').focus();
  }
  if (stage !== undefined || view) {
   if (view) stepView = view; else step = Number(stage);
   showStep();
  }
  if (reportView) {
   reportMode = reportView;
   updateRows();
  }
  if (log) showLog(log);
  if (button.dataset.page === 'checks' && !button.closest('[data-view="checks"]')) {
   clearFilters();
   updateRows();
  }
 });
 expand.addEventListener('click',()=>setExpanded(!dialog.classList.contains('expanded')));

 for (const opener of document.querySelectorAll('[data-preview-open]')) {
  opener.addEventListener('click', event => {
   if (opener.tagName === 'A' && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
   event.preventDefault();
   changeLayout(matchMedia('(max-width: 600px)').matches ? 'split' : 'wide');
   resetViews();
   dialog.showModal();
   changePage(opener.dataset.previewOpen || 'overview');
  });
 }
 settings.addEventListener('click', () => showSettings(options.hidden));
 dialog.querySelector('#demo-done').addEventListener('click', () => showSettings(false, true));
 dialog.addEventListener('cancel', event => {
  if (!options.hidden) {
   event.preventDefault();
   showSettings(false, true);
  }
 });
 dialog.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button?.dataset.preview) changeLayout(button.dataset.preview);
  if (button?.dataset.page) changePage(button.dataset.page);
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
 });
 dialog.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || !options.hidden) return;
  if (/^[1-6]$/.test(event.key)) changePage(tabs[Number(event.key) - 1].dataset.page);
 });
 dialog.addEventListener('close', () => {
  showSettings(false);
  options.reset();
  for (const note of body.querySelectorAll('details')) note.open = note.hasAttribute('data-default-open');
  changePage('overview', false);
 });
})();
