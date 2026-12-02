(() => {
  'use strict';
  const root = document.getElementById('service-cards');
  const status = document.getElementById('service-status');
  if (!root) return;
  const detail = root.dataset.mode === 'detail';
  const el = (tag, cls, text) => { const n = document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=Site.t(text); return n; };
  const money = Site.money;
  const load = async name => {const r=await fetch('data/'+name,{cache:'no-cache'});if(!r.ok)throw Error('Unable to load '+name);return r.json();};
  const challenges = {
    S01: ["Not sure whether your current reports are delivering real business value?", "Identify gaps in reporting, data quality and performance measurement."],
    S02: ["Spending too much time preparing reports instead of analyzing them?", "Automate reporting and consolidate business performance into one dashboard."],
    S03: ["Have plenty of data but still struggle to make confident business decisions?", "Understand profitability, evaluate alternatives and explore business scenarios."],
    S04: ["Already have dashboards but lack the resources to maintain and improve them?", "Keep your analytics solutions reliable and aligned with evolving business needs."]
  };
  const data=Promise.all([load('services.json'),load('pricing.json')]);
  async function render(){
    const [catalog,pricing]=await data;
    if(catalog.currency!=='VND'||pricing.currency!=='VND'||catalog.version!==pricing.version)throw Error('Inconsistent catalogue');
    const map=new Map(pricing.services.map(p=>[p.service_id,p.tiers]));
    const fragment=document.createDocumentFragment();
    for(const s of catalog.services){
      const tiers=map.get(s.id); if(!tiers?.length||Math.min(...tiers.map(t=>t.price))!==s.starting_price)throw Error('Inconsistent tier pricing');
      const card=el('article','card service-card');card.id='package-'+s.id;
      const body=el('div','body');card.append(body);
      const challenge=challenges[s.id];
      if(challenge){body.append(el('div','eyebrow','Your business challenge'),el('h3','challenge-question',challenge[0]),el('p','muted',challenge[1]),el('div','eyebrow solution-label','Recommended solution'));}
      body.append(el(challenge?'h4':'h3','solution-name',s.name),el('p','muted',s.description),el('div','note','Starting from'),el('div','service-price',money(s.starting_price)),el('p','note',Site.t('Per ')+Site.t(s.pricing_unit)+' · '+Site.t(s.timeline)));
      if(detail){for(const t of tiers){const row=el('div','service-tier');row.append(el('strong','',t.name),el('div','service-tier-price',money(t.price)+' / '+Site.t(s.pricing_unit)),el('p','muted',t.scope_summary));body.append(row);}}
      const actions=el('div','actions');const a=el('a','btn',detail?'Discuss this service':'View package details');a.href=detail?'https://www.linkedin.com/in/viet-hai-ngo/':'services.html#package-'+encodeURIComponent(s.id);actions.append(a);body.append(actions);fragment.append(card);
    }
    root.replaceChildren(fragment);if(status){status.removeAttribute("data-i18n");status.hidden=!!catalog.services.length;status.textContent=catalog.services.length?'':Site.t('No services currently listed.');}
    if(detail&&location.hash){const target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView();}
  }
  const refresh=()=>render().catch(err=>{console.error(err);if(status){status.hidden=false;status.textContent=Site.t('The service catalogue is temporarily unavailable. Please contact me through LinkedIn for current pricing.');}});
  document.addEventListener('sitepreferences',refresh);refresh();
})();
