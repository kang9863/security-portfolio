// This portfolio demo has no connection to HAUNT or persistent storage.
(() => {
 const dialog = document.querySelector('#screens');
 if (!dialog?.showModal) return;
 const settings = dialog.querySelector('#demo-settings');
 const options = dialog.querySelector('#demo-options');
 const body = dialog.querySelector('.demo-body');
 const tabs = [...dialog.querySelectorAll('.demo-nav button')];
 const checks = [...dialog.querySelectorAll('[data-view="checks"] input')];
 const screenshot = dialog.querySelector('.preview-foot a');

 function changeLayout(layout) {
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
  body.scrollTop = 0;
 }
 function updateReview() {
  for (const check of checks) {
   for (const status of dialog.querySelectorAll('[data-status="' + check.value + '"]')) {
    status.textContent = check.checked ? '검토 완료' : '검토 대기';
    status.classList.toggle('complete',check.checked);
   }
  }
  const pending = checks.filter(check => !check.checked);
  const done = checks.filter(check => check.checked);
  for (const [key, group] of [['left', pending], ['done', done]]) {
   for (const el of dialog.querySelectorAll('[data-' + key + ']')) el.textContent = String(group.length).padStart(2, '0');
  }
  const ids = group => group.map(item => item.value).join(' · ') || '없음';
  dialog.querySelector('[data-pending-list]').textContent = ids(pending);
  dialog.querySelector('[data-done-list]').textContent = ids(done);
  dialog.querySelector('[data-reviewed]').value = done.length;
  for (const el of dialog.querySelectorAll('[data-fraction]')) el.textContent = done.length + ' / ' + checks.length;
  dialog.querySelector('[data-report-count]').textContent = '검토 완료 ' + done.length + '건';
 }

 for (const opener of document.querySelectorAll('[data-preview-open]')) {
  opener.addEventListener('click', event => {
   if (opener.tagName === 'A' && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
   event.preventDefault();
   changeLayout(matchMedia('(max-width: 600px)').matches ? 'split' : 'wide');
   updateReview();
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
 for (const check of checks) check.addEventListener('change', updateReview);
 dialog.addEventListener('close', () => {
  showSettings(false);
  options.reset();
  for (const check of checks) check.checked = check.defaultChecked;
  for (const note of body.querySelectorAll('details')) note.open = note.hasAttribute('data-default-open');
  changePage('overview', false);
 });
})();
