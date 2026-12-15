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
  screenshot.hidden = name !== 'overview';
  body.scrollTop = 0;
  page = name;
  syncReplay();
  scrollToLatest();
 }
 // One fictional record set drives all replay views. No target data is loaded.
 const findings = [
  {id:'F-01', level:'HIGH', title:'프로필 공개 범위'},
  {id:'F-02', level:'MEDIUM', title:'계정 표시 이름'},
  {id:'F-03', level:'LOW', title:'알림 수신 설정'}
 ];
 const find = selector => dialog.querySelector(selector);
 const rowViews = ['review', 'report', 'agent'];
 const filter = find('#review-filter');
 const expand = find('#expand-record');
 const discovered = new Set();
 let selected;
 let severity = 'ALL';
 let reportMode = 'all';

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
  const panel = find('#overview-empty').parentElement;
  for (const item of findings) {
   const row = append(panel, 'span');
   row.hidden = true;
   append(row,'b',item.level,'level '+item.level.toLowerCase());
   row.append(item.id);
   append(row,'i').dataset.status = item.id;
   item.summary = row;
  }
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
   const button = append(find('#severity-options'),'button');
   button.dataset.severity = level;
   if (findings.some(item=>item.level===level)) {
    for (const counts of dialog.querySelectorAll('#phase-counts, #severity-counts')) {
     const chip = append(counts,'b',undefined,'level '+level.toLowerCase());
     chip.dataset.level = level;
    }
   }
  }
 }
 function updateDetails(item) {
  for (const detail of dialog.querySelectorAll('[data-finding-detail]')) {
   detail.hidden = !item;
   if (detail.dataset.id === item?.id) continue;
   detail.replaceChildren();
   if (!item) {
    delete detail.dataset.id;
    continue;
   }
   detail.dataset.id = item.id;
   const heading = append(detail,'h5');
   append(heading,'b',item.level,'level '+item.level.toLowerCase());
   append(heading,'span',item.id+' · '+item.title);
   append(detail,'p','대상 01  /  Decepticon  /  실행 #08');
   append(detail,'p','엔드포인트 · 비공개');
   append(detail,'span').dataset.status = item.id;
  }
 }
 // Only revealed examples count. A filter affects its own table, not the totals.
 function updateRows() {
  const items = findings.filter(item=>discovered.has(item.id));
  const count = items.length;
  const waiting = [], done = [], visible = [];
  const levels = {ALL:count};
  for (const item of items) {
   levels[item.level] = (levels[item.level] || 0)+1;
   const state = item.box.checked ? 'done' : 'waiting';
   (item.box.checked ? done : waiting).push(item.id);
   if ((severity==='ALL'||item.level===severity) && (filter.value==='all'||filter.value===state)) {
    visible.push(item.id);
   }
  }
  if (!discovered.has(selected) || (visible.length && !visible.includes(selected))) {
   selected = visible[0] ?? items[0]?.id;
  }
  for (const item of findings) item.summary.hidden = !discovered.has(item.id);
  for (const row of dialog.querySelectorAll('.record-table tr[data-id]')) {
   const id = row.dataset.id;
   const table = row.parentElement.id;
   row.hidden = !discovered.has(id) ||
    (table==='review-rows' && !visible.includes(id)) ||
    (table==='report-rows' && reportMode==='done' && !done.includes(id));
   if (table==='report-rows') continue;
   row.classList.toggle('chosen',id===selected);
   row.querySelector('button').setAttribute('aria-pressed',String(id===selected));
  }
  updateDetails(items.find(item=>item.id===selected));
  for (const status of dialog.querySelectorAll('[data-status]')) {
   const reviewed = done.includes(status.dataset.status);
   status.textContent = reviewed ? '검토 완료' : '검토 대기';
   status.classList.toggle('complete',reviewed);
  }
  for (const button of dialog.querySelectorAll('[data-severity]')) {
   const level = button.dataset.severity;
   button.textContent = (level==='ALL'?'전체':level)+' '+(levels[level]||0);
  }
  for (const chip of dialog.querySelectorAll('[data-level]')) {
   const level = chip.dataset.level;
   chip.textContent = level+' '+(levels[level]||0);
   chip.classList.toggle('empty',!levels[level]);
  }
  const filtered = severity!=='ALL' || filter.value!=='all';
  find('#awaiting-findings').hidden = count>0 || filtered;
  find('#no-results').hidden = visible.length>0 || (!count && !filtered);
  find('#selected-record').hidden = !visible.length;
  find('#match-count').textContent = visible.length+' / '+count+'건';
  find('#agent-count').textContent = count+'건';
  find('#agent-empty').hidden = count>0;
  find('#agent-review').hidden = !count;
  find('#overview-empty').hidden = count>0;
  find('[data-found]').textContent = two(count);
  find('[data-done]').textContent = two(done.length);
  for (const label of dialog.querySelectorAll('[data-left]')) label.textContent = two(waiting.length);
  for (const label of dialog.querySelectorAll('[data-fraction]')) label.textContent = done.length+' / '+count;
  find('[data-pending-list]').textContent = waiting.join(' · ') || '없음';
  find('[data-done-list]').textContent = done.join(' · ') || '없음';
  for (const meter of dialog.querySelectorAll('[data-reviewed],[data-report-meter]')) {
   meter.max = Math.max(1,count);
   meter.value = done.length;
   meter.setAttribute('aria-valuetext',count ? count+'건 중 '+done.length+'건 검토 완료' : '발견 항목 없음');
  }
  const emptyReport = !count || (reportMode==='done' && !done.length);
  find('#empty-report').hidden = !emptyReport;
  find('#empty-report').textContent = count ? '검토가 완료된 항목이 없습니다.' : '첫 발견 항목부터 보고서에 자동으로 추가됩니다.';
  find('#report-rows').closest('table').hidden = emptyReport;
  find('#classified-count').textContent = count+' / '+count;
  find('#quality-pending').textContent = waiting.length+'건';
  find('#review-rate').textContent = (count ? Math.round(100*done.length/count) : 0)+'%';
  find('[data-report-count]').textContent = '전체 '+count+'건 · 검토 완료 '+done.length+'건 · 대기 '+waiting.length+'건';
  choose('data-severity',severity);
  choose('data-report-view',reportMode);
 }
 function clearFilters() {
  filter.value = 'all';
  severity = 'ALL';
 }

 // Replay the fictional 11:20:00–11:38:24 record on a single clock.
 const durations = [65,75,100,90,120,150,135,85,104,90,90];
 const starts = [0];
 for (const length of durations) starts.push(starts.at(-1) + length);
 const total = starts.at(-1);
 const speed = 30;
 const two = n => String(n).padStart(2,'0');
 const elapsed = seconds => two(Math.floor(seconds/60))+':'+two(seconds%60);
 const clock = seconds => '11:'+elapsed(20*60+seconds);
 const stageLabel = i => two(i+1)+' / '+durations.length;
 const feeds = [...dialog.querySelectorAll('.replay-feed')];
 const tracks = [...dialog.querySelectorAll('.replay-track')];
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const steps = [];
 let position = 0, current = 0, nextEntry = 0;
 let timer, startedAt;
 let paused = false;
 let page = 'overview';
 let pinned = null;
 let stepView = 'log';

 // Messages between stage changes in the recorded demo, in session seconds.
 const entries = [
  [0,'SYSTEM','실행 #08 · 세션 시작'],
  [30,'DECEPTICON','대상 01 · 활동 기록 시작'],
  [105,'DECEPTICON','프로그램 정보 확인 완료'],
  [178,'DECEPTICON','대상 01 · 범위 정보 확인 완료'],
  [210,'SYSTEM','에이전트 기록 동기화'],
  [288,'FINDINGS','발견 항목 1건 추가',0],
  [371,'DECEPTICON','F-01 · 항목 요약 작성 완료'],
  [414,'SYSTEM','진행 기록 저장'],
  [498,'FINDINGS','발견 항목 1건 추가',1],
  [550,'DECEPTICON','F-02 · 항목 요약 작성 완료'],
  [646,'FINDINGS','발견 항목 1건 추가',2],
  [690,'DECEPTICON','F-03 · 항목 요약 작성 완료'],
  [775,'FINDINGS','심각도별 분류 완료 · 총 3건'],
  [857,'DECEPTICON','발견 항목 3건 정리 완료'],
  [891,'SYSTEM','검토 목록 업데이트'],
  [969,'REPORT','보고서 미리보기 준비'],
  [1056,'REPORT','발견 항목 3건 반영 완료'],
  [total,'SYSTEM','실행 #08 완료 · 발견 항목 3건']
 ];
 for (let i=1; i<durations.length; i++) {
  entries.push([starts[i],'PIPELINE',two(i)+'단계 완료 · '+two(i+1)+'단계 시작']);
 }
 entries.sort((a,b)=>a[0]-b[0]);

 function buildSteps() {
  for (const tools of dialog.querySelectorAll('.replay-tools')) {
   append(tools,'span',undefined,'play-state').setAttribute('role','status');
   append(tools,'button',undefined,'play-toggle');
   const restart = append(tools,'button','↺','play-restart');
   restart.title = '처음부터 다시 재생';
   restart.setAttribute('aria-label',restart.title);
  }
  durations.forEach((duration, i) => {
   const button = append(find('#demo-steps'),'button');
   button.dataset.stage = i;
   append(button,'b',two(i+1));
   const label = append(button,'span');
   const time = append(button,'time');
   const part = append(find('#step-timeline'),'i');
   part.style.flexGrow = duration;
   steps.push({button,label,time,part});
  });
 }
 function showStep() {
  const step = pinned ?? current;
  const start = starts[step], end = starts[step+1];
  const playingLog = stepView === 'log' && pinned === null;
  const box = find('#step-record');
  box.hidden = playingLog;
  find('#pipeline-log').hidden = !playingLog;
  find('#follow-step').hidden = pinned === null;
  steps.forEach(({part},i)=>part.classList.toggle('highlight',i===step));
  choose('data-stage',String(step));
  choose('data-step-view',stepView);
  find('#detail-number').textContent = stageLabel(step);
  if (playingLog) return;

  const state = steps[step].label.textContent;
  box.replaceChildren();
  append(box,'h5',two(step+1)+'단계 · '+state);
  const rows = stepView === 'log'
   ? [[clock(start),position<start?'시작 예정':'단계 시작'],[clock(end),position<end?'종료 예정':'단계 완료']]
   : stepView === 'results'
   ? [['실행 기록','#08'],['단계 상태',state],['현재까지 발견한 항목',discovered.size+'건']]
   : [[position<start?'시작 예정':'시작',clock(start)],
      [position<end?'종료 예정':'종료',clock(end)],
      [position<end?'예상 소요 시간':'소요 시간',elapsed(end-start)]];
  const fields = append(box,'dl',undefined,'record-fields');
  for (const [label, value] of rows) {
   const pair = append(fields,'div');
   append(pair,'dt',label);
   append(pair,'dd',value);
  }
 }
 function revealLatest(feed, animate=false) {
  const last = feed.lastElementChild;
  if (!last || !feed.clientHeight) return;
  // A message can wrap in a split pane. Leave only the unused space below
  // the last message so that the oldest visible line starts on a row boundary.
  const height = feed.clientHeight - parseFloat(getComputedStyle(feed).paddingBottom);
  const bottom = last.offsetTop + last.offsetHeight;
  let first = last;
  while (first.previousElementSibling && bottom-first.previousElementSibling.offsetTop<=height) {
   first = first.previousElementSibling;
  }
  const slack = first.previousElementSibling ? height-(bottom-first.offsetTop) : 0;
  feed.style.setProperty('--tail',Math.max(0,slack)+'px');
  feed.scrollTo({top:feed.scrollHeight,behavior:animate&&!reduced.matches?'smooth':'instant'});
 }
 function scrollToLatest() {
  for (const feed of feeds) revealLatest(feed);
 }
 function addEntry([at,source,message,index]) {
  const item = findings[index];
  if (item) {
   discovered.add(item.id);
   message = item.id+' · '+item.level+' · '+item.title;
  }
  find('#agent-latest').textContent = message;
  for (const feed of feeds) {
   // Keep the reader's position when they scroll back through older events.
   const follow = feed.scrollHeight - feed.clientHeight - feed.scrollTop < 10;
   const line = append(feed,'p');
   line.dataset.source = source;
   if (feed.dataset.entries === 'transcript') {
    append(append(line,'b',source),'time',clock(at));
   } else {
    append(line,'time',clock(at));
    const stage = at===total ? durations.length : starts.findIndex(t=>t>at);
    append(line,'b',feed.id==='pipeline-log' ? two(stage) : source);
   }
   append(line,'span',message);
   if (follow) revealLatest(feed,true);
  }
 }
 function drawReplay(force=false) {
  const previous = current, previousCount = discovered.size;
  current = 0;
  while (current<durations.length-1 && starts[current+1]<=position) current++;
  const completed = position === total;
  const progress = Math.floor(100*position/total);
  const time = '00:'+elapsed(position);
  find('#report-time').textContent = clock(position);
  for (const el of dialog.querySelectorAll('[data-elapsed]')) el.textContent = time;
  for (const el of dialog.querySelectorAll('[data-percent]')) el.textContent = progress+'%';
  for (const track of tracks) {
   track.setAttribute('aria-valuenow',progress);
   const bounds = track.children.length===1 ? [0,total] : [0,starts[3],starts[8],total];
   [...track.children].forEach((part,i)=>{
    const length = bounds[i+1]-bounds[i];
    part.style.flexGrow = length;
    part.style.setProperty('--fraction',Math.max(0,Math.min(1,(position-bounds[i])/length)));
   });
  }
  while (nextEntry<entries.length && entries[nextEntry][0]<=position) addEntry(entries[nextEntry++]);
  steps[current].time.textContent = elapsed(position-starts[current]);
  if (force || previousCount!==discovered.size) {
   find('#run-count').textContent = two(discovered.size);
   find('#history-count').textContent = discovered.size;
   updateRows();
  }
  if (!force && current===previous && previousCount===discovered.size && !completed) return;

  for (const el of dialog.querySelectorAll('[data-run-stage]')) el.textContent = stageLabel(current);
  find('#agent-stage').textContent = '단계 '+stageLabel(current);
  steps.forEach(({button,label,time,part},i)=>{
   const state = i<current || completed ? '완료' : i===current ? '진행 중' : '대기';
   button.classList.toggle('waiting',i>current);
   button.setAttribute('aria-current',i===current&&!completed?'step':'false');
   button.setAttribute('aria-label',two(i+1)+'단계 · '+state);
   label.textContent = state;
   time.textContent = i>current ? '--:--' : elapsed(i===current ? position-starts[i] : durations[i]);
   part.classList.toggle('passed',i<current||completed);
  });
  showStep();
 }
 function tick() {
  position = Math.min(total,Math.floor((performance.now()-startedAt)*speed/1000));
  drawReplay();
  if (position===total) syncReplay();
 }
 function syncReplay() {
  const completed = position===total;
  const playing = dialog.open && !document.hidden &&
   ['overview','progress','checks','summary','agents'].includes(page) && !completed && !paused;
  if (playing && !timer) {
   startedAt = performance.now()-position*1000/speed;
   timer = setInterval(tick,200);
  } else if (!playing && timer) {
   clearInterval(timer);
   timer = undefined;
  }
  const state = completed?'완료':playing?'실행 중':position?'일시 정지':'준비';
  find('#report-phase').textContent = completed ? '예시 보고서 · 완료' : position===0&&!playing ? '예시 보고서 · 준비' : '예시 보고서 · 초안';
  dialog.classList.toggle('playing',playing);
  for (const el of dialog.querySelectorAll('.play-state,[data-session]')) el.textContent = state;
  for (const button of dialog.querySelectorAll('.play-toggle')) {
   button.textContent = completed?'다시 재생':playing?'일시 정지':position?'이어 재생':'재생';
  }
 }
 function resetReplay(autoplay) {
  clearInterval(timer);
  timer = undefined;
  position = current = nextEntry = 0;
  discovered.clear();
  pinned = null;
  stepView = 'log';
  paused = !autoplay;
  for (const feed of feeds) {
   feed.replaceChildren();
   feed.style.removeProperty('--tail');
  }
  drawReplay(true);
  syncReplay();
 }
 document.addEventListener('visibilitychange',syncReplay);
 reduced.addEventListener('change',()=>{
  if (reduced.matches) {
   paused = true;
   syncReplay();
  }
 });
 function showLog(name) {
  choose('data-log',name);
  for (const group of dialog.querySelectorAll('[data-entries]')) group.hidden = group.dataset.entries !== name;
  scrollToLatest();
 }
 function setExpanded(active) {
  dialog.classList.toggle('expanded',active);
  expand.setAttribute('aria-pressed',String(active));
  expand.textContent = active ? '원래 크기 ↙' : '크게 보기 ⤢';
 }
 function resetViews() {
  for (const item of findings) item.box.checked = item.box.defaultChecked;
  clearFilters();
  reportMode = 'all';
  showLog('transcript');
  resetReplay(!reduced.matches);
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
  if (button.matches('.play-restart,.play-toggle')) {
   if (button.matches('.play-restart') || position===total) resetReplay(true);
   else {
    paused = !paused;
    syncReplay();
   }
  }
  if (stage !== undefined || view || button.id==='follow-step') {
   if (stage !== undefined) {
    pinned = Number(stage);
    if (stepView==='log') stepView = 'times';
   }
   if (view) stepView = view;
   if (button.id==='follow-step') {
    pinned = null;
    stepView = 'log';
    find('[data-step-view="log"]').focus({preventScroll:true});
   }
   showStep();
   if (stepView==='log') scrollToLatest();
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
