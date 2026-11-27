// First run: pick a language, then a short guide to the product and every button.
import { LANG_NAMES } from '/shared/i18n.js';
import { esc } from '/shared/receipt.js';
import { t, WRITTEN_LANGS, applyStatic } from './strings.js';

const SEEN = 'bk_onboarded';
// each page: title key, paragraph keys, [button label key, explanation key] pairs
const PAGES = [
  { title: 'obWhatTitle', text: ['obWhat', 'obWhy'] },
  { title: 'obHomeTitle', buttons: [['micIdle', 'obMic'], ['tapMode', 'obTap'], ['later', 'obLater'], ['stop', 'obStop']] },
  { title: 'obConfirmTitle', buttons: [['yes', 'obYes'], ['no', 'obNo'], ['custAbsent', 'obAbsent']] },
  { title: 'obNavTitle', buttons: [['navSpeak', 'obNavSpeak'], ['navDues', 'obNavDues'], ['navPending', 'obNavPending'], ['language', 'obLang'], ['logout', 'obLogout'], ['?', 'obHelp']] },
  { title: 'obCustTitle', buttons: [['addCustomer', 'obAdd'], ['sendWa', 'obSend'], ['upiLink', 'obUpi'], ['speakBal', 'obSpeak']] },
];

/** @param {(code: string) => Promise<void>} setLang */
export function initOnboarding(setLang) {
  const dlg = document.querySelector('#welcome');
  const $ = s => dlg.querySelector(s);
  let page = 0;

  function render() {
    const p = PAGES[page];
    $('#ob-count').textContent = `${page + 1} / ${PAGES.length}`;
    $('#ob-body').innerHTML = `<h2>${esc(t(p.title))}</h2>${(p.text || []).map(k => `<p>${esc(t(k))}</p>`).join('')}
      <dl>${(p.buttons || []).map(([label, what]) => `<div><dt>${esc(t(label))}</dt><dd>${esc(t(what))}</dd></div>`).join('')}</dl>`;
    $('[data-ob="back"]').textContent = t('obBack');
    $('[data-ob="next"]').textContent = t(page === PAGES.length - 1 ? 'obDone' : 'obNext');
    applyStatic(dlg);
    dlg.scrollTop = 0;
  }

  function open({ pickLanguage = false } = {}) {
    page = 0;
    $('#ob-lang').hidden = !pickLanguage;
    $('#ob-guide').hidden = pickLanguage;
    if (!pickLanguage) render();
    dlg.showModal();
  }

  $('#ob-langs').innerHTML = WRITTEN_LANGS.map(c => `<button type="button" class="btn ghost" lang="${c}" data-ob-lang="${c}">${LANG_NAMES[c]}</button>`).join('');

  dlg.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.obLang) {
      await setLang(b.dataset.obLang);
      $('#ob-lang').hidden = true;
      $('#ob-guide').hidden = false;
      return render();
    }
    const action = b.dataset.ob;
    if (action === 'skip' || (action === 'next' && page === PAGES.length - 1)) return dlg.close();
    if (action === 'back' && page === 0) {
      $('#ob-guide').hidden = true;
      $('#ob-lang').hidden = false;
      return;
    }
    page += action === 'next' ? 1 : -1;
    render();
  });
  dlg.addEventListener('close', () => localStorage.setItem(SEEN, '1'));

  document.querySelectorAll('[data-help]').forEach(b => b.addEventListener('click', () => open()));
  if (!localStorage.getItem(SEEN)) open({ pickLanguage: true });
}
