/* Shared by the website-check page and the popup.
   Runs the free booking website check, then saves the lead to Oyeola and Klaviyo. */
(() => {
  const KLAVIYO = { company: 'WWMzTW', list: 'VWZfHM', revision: '2025-07-15' };
  const INDUSTRIES = [
    ['salon', 'Salon, spa or beauty'], ['rental', 'Holiday rental'], ['clinic', 'Dentist or clinic'],
    ['restaurant', 'Restaurant or café'], ['shop', 'Online shop'], ['other', 'Something else'],
  ];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

  async function run(website, industry, trap) {
    const response = await fetch('/api/website-check', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ website, industry, company_fax: trap || '' }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'The check could not run. Please try again.');
    return body;
  }

  async function klaviyo(path, data) {
    const r = await fetch(`https://a.klaviyo.com/client/${path}?company_id=${encodeURIComponent(KLAVIYO.company)}`, {
      method: 'POST',
      headers: { 'content-type': 'application/vnd.api+json', accept: 'application/vnd.api+json', revision: KLAVIYO.revision },
      body: JSON.stringify({ data }),
    });
    if (!r.ok) throw new Error('Klaviyo ' + r.status);
  }

  // Save the lead: Oyeola's own lead inbox first, then Klaviyo (newsletter + report email event).
  async function save(email, result, source) {
    const label = INDUSTRIES.find(i => i[0] === result.industry)?.[1] || 'Something else';
    const jobs = [
      fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        type: 'website-check', email, service_type: 'Website', business_url: result.website,
        score: result.score, result_label: `${result.score}/100 · ${label}`, source_page: location.pathname,
        details: { industry: label, fixes: result.fixes, source },
      }) }),
      klaviyo('subscriptions', {
        type: 'subscription',
        attributes: { custom_source: `Website checker: ${source}`.slice(0, 200), profile: { data: { type: 'profile', attributes: { email } } } },
        relationships: { list: { data: { type: 'list', id: KLAVIYO.list } } },
      }),
      klaviyo('events', {
        type: 'event',
        attributes: {
          properties: {
            website: result.website, industry: label, score: result.score,
            fix_1: result.fixes[0] || '', fix_2: result.fixes[1] || '', fix_3: result.fixes[2] || '',
            checks: result.checks.map(c => ({ name: c.name, status: c.status, detail: c.detail, fix: c.fix || '' })),
          },
          metric: { data: { type: 'metric', attributes: { name: 'Website Check Completed' } } },
          profile: { data: { type: 'profile', attributes: { email } } },
        },
      }),
    ];
    const settled = await Promise.allSettled(jobs);
    window.oyeolaTrack?.('website_check', { score: result.score, industry: result.industry });
    return settled.some(s => s.status === 'fulfilled' && (!s.value || s.value.ok !== false));
  }

  const tone = s => s === 'Good' ? 'good' : s === 'Not measured' ? 'none' : s === 'Fix' || s === 'Slow' ? 'fix' : 'bad';
  const verdict = n => n >= 80 ? 'Strong. A few small fixes left.' : n >= 60 ? 'Good start, but you are losing some bookings.' : n >= 40 ? 'You are likely losing bookings here.' : 'This site is costing you bookings.';

  function ring(score, size = 96) {
    const r = 40, c = 2 * Math.PI * r, dash = Math.max(0, Math.min(1, score / 100)) * c;
    return `<div class="chk-ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="${r}" class="chk-ring-bg"/><circle cx="48" cy="48" r="${r}" class="chk-ring-fg chk-${score >= 70 ? 'good' : score >= 40 ? 'fix' : 'bad'}" stroke-dasharray="${dash.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 48 48)"/></svg><span><strong>${score}</strong><small>out of 100</small></span></div>`;
  }

  function rows(checks) {
    return `<ul class="chk-list">${checks.map(c => `<li class="chk-row"><span class="chk-dot chk-${tone(c.status)}" aria-hidden="true"></span><span class="chk-name">${esc(c.name)}<small>${esc(c.detail)}</small></span><span class="chk-status chk-${tone(c.status)}">${esc(c.status)}</span></li>`).join('')}</ul>`;
  }

  function fixes(list) {
    return list.length ? `<ol class="chk-fixes">${list.map(f => `<li>${esc(f)}</li>`).join('')}</ol>` : '<p>No big fixes found. Nice work.</p>';
  }

  window.oyeolaChecker = { INDUSTRIES, run, save, ring, rows, fixes, verdict, esc, emailOk };
})();
