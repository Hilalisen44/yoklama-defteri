/* ================= pencereler ================= */
const dlg=$('#dlg'),dform=$('#dlgForm');let onSubmit=null,onClose=null,returnTo=null;
function openDlg(html,submit,close){if(dlg.open&&dform.querySelector('[data-detail]')&&!html.includes('data-detail'))returnTo=detailId;dform.innerHTML=html;onSubmit=submit||null;onClose=close||null;if(!dlg.open)dlg.showModal()}
function closeDlg(){if(dlg.open)dlg.close()}
dlg.addEventListener('close',()=>{stopScan();if(onClose){const f=onClose;onClose=null;f()}if(returnTo){const id=returnTo;returnTo=null;setTimeout(()=>{const c=courseById(id);if(c&&!dlg.open)openDetail(c)},0)}});
dform.addEventListener('submit',e=>{e.preventDefault();if(onSubmit)onSubmit()});
dform.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeDlg()});
const btns=(ok,extra='')=>`<div class="row end">${extra}<button type="button" class="ghost" data-close>${t('Vazgeç')}</button><button class="primary" type="submit">${ok}</button></div>`;

