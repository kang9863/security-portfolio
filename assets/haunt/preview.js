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
  screenshot.href = 'assets/haunt/dashboard-' + layout + '.png';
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
    status.textContent = check.checked ? '검토 완료' : '확인 필요';
    status.classList.toggle('complete',check.checked);
   }
  }
  const left = checks.filter(check => !check.checked).length;
  for (const el of dialog.querySelectorAll('[data-left]')) el.textContent = String(left).padStart(2, '0');
 }

 document.querySelector('[data-preview-open]').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  changeLayout(matchMedia('(max-width: 600px)').matches ? 'split' : 'wide');
  updateReview();
  dialog.showModal();
 });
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
  if (button?.dataset.size) {
   changeLayout(button.dataset.size);
   changePage('overview');
  }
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
  for (const check of checks) check.checked = false;
  for (const note of body.querySelectorAll('details')) note.open = note.hasAttribute('data-default-open');
  changePage('overview', false);
 });
})();
