(() => {
  'use strict';
  const owns = code => Object.prototype.hasOwnProperty.call(translations,code);
  const map = value => {
    const [root,...parts] = String(value || '').toLowerCase().replaceAll('_','-').split('-');
    if (root === 'zh') {
      if (parts.includes('hans')) return 'zh-Hans';
      return parts.some(p => ['hant','hk','mo','tw'].includes(p)) ? 'zh-Hant' : 'zh-Hans';
    }
    if (root === 'pt') return 'pt-BR';
    return owns(root) ? root : null;
  };
  const url = new URL(location.href);
  const page = document.body.dataset.page;
  const policy = page === 'privacy';
  const prefix = policy ? '../' : './';
  const file = url.protocol === 'file:' ? 'index.html' : '';
  const picker = document.getElementById('lang');
  const apply = lang => {
    const copy = translations[lang];
    document.documentElement.lang = lang;
    document.title = 'SpoolBid · ' + copy[page];
    picker.value = lang;
    document.querySelectorAll('[data-text]').forEach(el => {
      el.textContent = copy[el.dataset.text];
    });
    document.querySelector('meta[name="description"]').content = copy[policy ? 'privacyApp' : 'intro'];
    const query = '?lang=' + lang;
    const hrefs = {home:prefix+file+query,support:prefix+file+query+'#support',privacy:prefix+'privacy/'+file+query};
    document.querySelectorAll('[data-go]').forEach(el => { el.href=hrefs[el.dataset.go]; });
  };
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
  apply(map(url.searchParams.get('lang')) || Array.from(preferences,map).find(Boolean) || 'en');
  document.getElementById('switch').hidden = false;
  picker.addEventListener('change', () => {
    if (!owns(picker.value)) return;
    apply(picker.value);
    if (/^https?:$/.test(url.protocol)) {
      const next = new URL(location.href);
      next.searchParams.set('lang',picker.value);
      history.replaceState(null,'',next.href);
    }
  });
})();
