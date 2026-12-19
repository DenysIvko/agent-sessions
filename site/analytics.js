(() => {
  const id = 'G-H8VV4T6H2V';
  const site = location.hostname;
  const path = location.pathname.replace(/index\.html$/, '');
  const pages = {
    'ai.kivdra.com': ['/']
  };
  if (!Object.hasOwn(pages, site) || !pages[site].includes(path)) return;
  const prefix = 'kv' + site.split('.')[0];
  const key = 'kivdra-site-consent-v1';
  const days = 180 * 86400;
  let active = false;
  function gtag() { window.dataLayer.push(arguments); }
  function start() {
    if (active) return;
    active = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    const config = {
      cookie_domain: site, cookie_prefix: prefix, cookie_expires: days,
      cookie_update: false, cookie_flags: 'SameSite=Lax;Secure',
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + path, page_referrer: ''
    };
    try { config.page_referrer = new URL(document.referrer).origin; } catch { /* direct */ }
    const query = new URLSearchParams(location.search);
    for (const [param, field] of [['utm_source', 'source'], ['utm_medium', 'medium'], ['utm_campaign', 'name']]) {
      const value = query.get(param);
      if (value && /^[a-z0-9._ -]{1,80}$/i.test(value)) config['campaign_' + field] = value;
    }
    gtag('config', id, config);
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'origin';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }
  function stop() {
    const reload = active;
    active = false;
    window['ga-disable-' + id] = true;
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (name.startsWith(prefix + '_')) {
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + site + '; Secure';
      }
    }
    if (reload) location.reload();
  }
  function track(action) {
    if (active) gtag('event', action);
  }

  const choice = document.getElementById('kv-choice');
  const settings = document.getElementById('kv-settings');
  const reject = document.getElementById('kv-reject');
  let saved;
  try {
    const record = JSON.parse(localStorage.getItem(key));
    if (record?.until > Date.now() && typeof record.allow === 'boolean') saved = record.allow;
  } catch { /* Storage is optional. */ }
  function choose(allow) {
    try {
      localStorage.setItem(key, JSON.stringify({allow, until: Date.now() + days * 1000}));
    } catch { /* Only remember this page. */ }
    choice.hidden = true;
    if (allow) start();
    else stop();
  }
  window.addEventListener('storage', event => {
    if (active && (event.key === key || event.key === null)) {
      try { if (JSON.parse(event.newValue)?.allow === true) return; } catch { /* Reset. */ }
      stop();
    }
  });
  settings.hidden = false;
  settings.onclick = () => {
    choice.hidden = false;
    reject.focus({preventScroll: true});
  };
  reject.onclick = () => choose(false);
  document.getElementById('kv-accept').onclick = () => choose(true);
  choice.hidden = saved !== undefined;
  if (saved) start();

  for (const link of document.querySelectorAll('a[data-event]')) {
    link.addEventListener('click', () => track(link.dataset.event));
  }
})();
