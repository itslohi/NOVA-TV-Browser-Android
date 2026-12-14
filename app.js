(function(){
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
  const defaults = [
    {name:'YouTube',url:'https://www.youtube.com',symbol:'▶',description:'Video platform'},
    {name:'Wikipedia',url:'https://www.wikipedia.org',symbol:'W',description:'Knowledge library'},
    {name:'Crunchyroll',url:'https://www.crunchyroll.com',symbol:'◉',description:'Anime website'},
    {name:'Netflix',url:'https://www.netflix.com',symbol:'N',description:'Streaming website'},
    {name:'Prime Video',url:'https://www.primevideo.com',symbol:'P',description:'Streaming website'},
    {name:'Google',url:'https://www.google.com',symbol:'G',description:'Search the web'},
    {name:'Twitch',url:'https://www.twitch.tv',symbol:'▣',description:'Live streams'},
    {name:'Internet Archive',url:'https://archive.org',symbol:'▤',description:'Digital library'}
  ];
  let shortcuts = read('nova.shortcuts', defaults);
  let bookmarks = read('nova.bookmarks', []);
  let history = read('nova.history', []);
  let activeFilter = 'all';
  function read(key, fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch(_){return fallback}}
  function save(key,value){localStorage.setItem(key,JSON.stringify(value))}
  function safeUrl(value){let v=(value||'').trim();if(!v)return '';if(/^https?:\/\//i.test(v))return v;if(v.includes('.')&&!v.includes(' '))return 'https://'+v;return v}
  function openUrl(value){const v=safeUrl(value);if(!v)return;const url=/^https?:\/\//i.test(v)?v:'https://www.google.com/search?q='+encodeURIComponent(v);history=[{url,title:url,at:Date.now()},...history.filter(x=>x.url!==url)].slice(0,80);save('nova.history',history);if(window.Nova&&Nova.openUrl)Nova.openUrl(url);else{const opened=window.open(url,'_blank','noopener');if(!opened)window.location.href=url;}}
  function showToast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
  function navigate(page){$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));$$('.nav-item[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));const titles={home:'Explore',discover:'Discover',apps:'Apps',bookmarks:'Bookmarks',history:'History',settings:'Settings'};$('#pageTitle').textContent=titles[page]||'Explore';if(page==='apps')loadInstalledApps();if(page==='bookmarks'||page==='history')window.syncLists();}
  function posterCard(item){return `<button class="poster-card" style="--c1:${item.colors[0]};--c2:${item.colors[1]}" data-trailer="${encodeURIComponent(item.trailerSearchUrl)}"><span class="poster-symbol">${item.symbol}</span><strong>${escapeHtml(item.title)}</strong><small>${item.type.toUpperCase()} · ${item.year}</small></button>`}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function renderContent(){const content=window.NOVA_CONTENT||[];$('#trailerRow').innerHTML=content.slice(0,5).map(posterCard).join('');$('#discoverGrid').innerHTML=content.filter(x=>activeFilter==='all'||x.type===activeFilter).map(x=>`<article class="discover-card"><div><span class="type">${x.type} · ${x.year}</span><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.note)}</p></div><button data-trailer="${encodeURIComponent(x.trailerSearchUrl)}">Find trailer ↗</button></article>`).join('');}
  function renderShortcuts(){const cards=shortcuts.filter(x=>!['youtube','netflix','crunchyroll','twitch'].includes(x.name.toLowerCase())).slice(0,4);$('#homeShortcuts').innerHTML=cards.map(x=>`<button class="shortcut-tile" data-open="${encodeURIComponent(x.url)}"><span class="web-icon">${escapeHtml(x.symbol||x.name.slice(0,1))}</span><span><strong>${escapeHtml(x.name)}</strong><small>${escapeHtml(x.description||'Website shortcut')}</small></span></button>`).join('');$('#websiteApps').innerHTML=shortcuts.map((x,i)=>`<button class="app-tile" data-open="${encodeURIComponent(x.url)}"><span class="app-icon">${escapeHtml(x.symbol||x.name.slice(0,1))}</span><span><strong>${escapeHtml(x.name)}</strong><small>Website shortcut</small></span></button>`).join('');}
  function loadInstalledApps(){const box=$('#installedApps');if(window.Nova&&Nova.getInstalledApps){Nova.getInstalledApps();box.innerHTML='<div class="empty-state">Loading installed apps from Android TV…</div>';}else box.innerHTML='<div class="empty-state">Installed app launching is available in the Android TV APK.</div>';}
  window.renderInstalledApps=function(json){let apps=[];try{apps=JSON.parse(json)}catch(_){apps=[]}const box=$('#installedApps');if(!apps.length){box.innerHTML='<div class="empty-state">No launchable apps were found, or this device has not granted app visibility.</div>';return}box.innerHTML=apps.map(a=>`<button class="app-tile" data-launch="${encodeURIComponent(a.package)}">${a.icon?`<img class="app-icon-image" src="data:image/png;base64,${a.icon}" alt=""/>`:`<span class="app-icon">${escapeHtml(a.name.slice(0,1).toUpperCase())}</span>`}<span><strong>${escapeHtml(a.name)}</strong><small>Installed TV app</small></span></button>`).join('')};
  function renderBookmarks(){const box=$('#bookmarkList');box.innerHTML=bookmarks.length?bookmarks.map((b,i)=>`<div class="list-item"><span class="list-symbol">☆</span><div><strong>${escapeHtml(b.title||b.url)}</strong><small>${escapeHtml(b.url)}</small></div><button data-open="${encodeURIComponent(b.url)}">Open</button><button data-remove-bookmark="${i}">Remove</button></div>`).join(''):'<div class="empty-state">No bookmarks yet. Save websites here as you browse.</div>'}
  function renderHistory(){const box=$('#historyList');box.innerHTML=history.length?history.slice(0,40).map((h,i)=>`<div class="list-item"><span class="list-symbol">◷</span><div><strong>${escapeHtml(h.title||h.url)}</strong><small>${escapeHtml(h.url)}</small></div><button data-open="${encodeURIComponent(h.url)}">Open</button></div>`).join(''):'<div class="empty-state">Your browsing history will appear here.</div>'}
  window.refreshBookmarks=function(){bookmarks=read('nova.bookmarks',[]);renderBookmarks();};
  window.recordHistory=function(url,title){history=read('nova.history',history);history=[{url,title,at:Date.now()},...history.filter(x=>x.url!==url)].slice(0,80);save('nova.history',history);};
  window.syncLists=function(){bookmarks=read('nova.bookmarks',[]);history=read('nova.history',[]);renderBookmarks();renderHistory();};
  $('#searchForm').addEventListener('submit',e=>{e.preventDefault();const q=$('#searchInput').value;const engine=localStorage.getItem('nova.searchEngine')||'google';if(q&&!q.includes('.')&&!/^https?:/i.test(q)){const roots={google:'https://www.google.com/search?q=',bing:'https://www.bing.com/search?q=',duck:'https://duckduckgo.com/?q='};openUrl(roots[engine]+encodeURIComponent(q));}else openUrl(q)});
  document.addEventListener('click',e=>{
    const page=e.target.closest('[data-page]');if(page){navigate(page.dataset.page);return}
    const action=e.target.closest('[data-action]');if(action?.dataset.action==='browse'){if(window.Nova)Nova.openUrl('https://www.google.com');else window.open('https://www.google.com','_blank','noopener');return}if(action?.dataset.action==='tabs'){if(window.Nova)Nova.showTabs();else showToast('Tabs are available in the Android TV app.');return}
    const open=e.target.closest('[data-open]');if(open){openUrl(decodeURIComponent(open.dataset.open));return}
    const launch=e.target.closest('[data-launch]');if(launch){if(window.Nova)Nova.launchApp(decodeURIComponent(launch.dataset.launch));return}
    const trailer=e.target.closest('[data-trailer]');if(trailer){openUrl(decodeURIComponent(trailer.dataset.trailer));return}
    const remove=e.target.closest('[data-remove-bookmark]');if(remove){bookmarks.splice(Number(remove.dataset.removeBookmark),1);save('nova.bookmarks',bookmarks);renderBookmarks();return}
  });
  $('#refreshApps').addEventListener('click',loadInstalledApps);
  $('#addShortcut').addEventListener('click',()=>{const name=prompt('Website name');if(!name)return;const url=prompt('Website address (example.com)');if(!url)return;const valid=safeUrl(url);if(!valid)return;shortcuts.push({name,url:valid,symbol:name.trim().slice(0,1).toUpperCase(),description:'Custom website'});save('nova.shortcuts',shortcuts);renderShortcuts();showToast('Website shortcut added.');});
  $('#clearHistory').addEventListener('click',()=>{history=[];save('nova.history',history);renderHistory();showToast('History cleared.');});
  $$('.filter-chip').forEach(btn=>btn.addEventListener('click',()=>{$$('.filter-chip').forEach(x=>x.classList.remove('selected'));btn.classList.add('selected');activeFilter=btn.dataset.filter;renderContent()}));
  $('#searchEngine').value=localStorage.getItem('nova.searchEngine')||'google';$('#searchEngine').addEventListener('change',e=>{localStorage.setItem('nova.searchEngine',e.target.value);showToast('Search preference saved.');});
  $('#saveTmdb').addEventListener('click',()=>{const key=$('#tmdbKey').value.trim();if(key){localStorage.setItem('nova.tmdbKey',key);$('#tmdbStatus').textContent='Key saved locally. Live TMDB fetching is reserved for a later integration phase.';showToast('TMDB key saved on this device.');}else showToast('Enter a key first.');});
  $('#tmdbKey').value=localStorage.getItem('nova.tmdbKey')||'';
  renderContent();renderShortcuts();navigate('home');
})();
