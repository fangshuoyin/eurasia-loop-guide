/* ============================================================
   亚欧非大环线 · 手机 App 壳
   复用桌面版的数据、天数分配、预算与全部章节正文，
   只重建导航与阅读体验。
   ============================================================ */
(function(){
  "use strict";
  if(window.__EURASIA_APP__) return;
  window.__EURASIA_APP__=true;

  const app=document.getElementById("mobApp");
  if(!app) return;

  const $=s=>document.querySelector(s);
  const $$=s=>Array.from(document.querySelectorAll(s));
  const esc0=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  const I={
    home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.6 12 4l8 6.6V19a1.2 1.2 0 0 1-1.2 1.2h-4.3v-5.4H9.5v5.4H5.2A1.2 1.2 0 0 1 4 19z"/></svg>',
    route:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18h5.3a3.5 3.5 0 0 0 0-7H10a3.5 3.5 0 0 1 0-7h5.8"/></svg>',
    book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19"/></svg>',
    map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m9 4 6 2 5-2v14l-5 2-6-2-5 2V6z"/><path d="M9 4v14M15 6v14"/></svg>',
    wallet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4 4"/></svg>',
    chev:'<svg viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m1.5 1.5 5 5.5-5 5.5"/></svg>',
    back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 5-7 7 7 7"/></svg>',
    close:'<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 2l10 10M12 2 2 12"/></svg>',
    play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5v13l11-6.5z"/></svg>',
    expand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5"/></svg>',
    mapPin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11.4A7 7 0 0 0 5 9.6C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/></svg>',
    calendar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    download:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11m0 0 4-4m-4 4-4-4"/><path d="M4.5 16.5v2A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-2"/></svg>'
  };

  /* ---------------- 派生数据 ---------------- */
  let S={tab:"home", reader:-1, dirty:{home:true,route:true,chapters:true,map:true,budget:true},
         filter:"all", chapFilter:"all", query:"", sheetOpen:false, pushed:false};

  function routeData(){
    let cursor=0;
    return COUNTRIES.map(c=>{
      const days=effDays(c);
      const start=cursor+1; cursor+=days;
      const list=planCities(c,days,pickOf(c)).list||[];
      let acc=0;
      const stops=list.map(it=>{
        const from=start+acc; acc+=it.d;
        return {city:it.city, d:it.d, from, to:from+it.d-1};
      });
      return {c, days, start, end:cursor, stops, region:regionOf(c).n};
    });
  }
  function sumStops(rd){ return rd.reduce((a,r)=>a+r.stops.length,0); }
  function countryIndex(id){ return DEFS.findIndex(d=>d.kind==="country"&&d.c&&d.c.id===id); }
  function countryOfCity(name){
    for(const c of COUNTRIES){
      const x=(c.cities||[]).find(y=>y.name===name);
      if(x) return {c, city:x};
    }
    return null;
  }

  /* ---------------- 外壳 ---------------- */
  app.innerHTML=`
    <header class="appbar">
      <div class="ab-brand">
        <span class="ab-mark">亚</span>
        <div>亚欧非大环线<span class="ab-sub" id="abSub">108 天 · 三大洲</span></div>
      </div>
      <div class="ab-spacer"></div>
      <button class="chip-season" id="seasonBtn" aria-label="切换季节"><i></i><span id="seasonTxt">秋</span></button>
      <button class="iconbtn" id="searchBtn" aria-label="搜索">${I.search}</button>
    </header>
    <div class="appbody">
      <section class="pane on" data-pane="home" id="pane-home"></section>
      <section class="pane" data-pane="route" id="pane-route"></section>
      <section class="pane" data-pane="chapters" id="pane-chapters"></section>
      <section class="pane" data-pane="map" id="pane-map"></section>
      <section class="pane" data-pane="budget" id="pane-budget"></section>
    </div>
    <nav class="tabbar" role="tablist" aria-label="主导航">
      <button class="tab on" data-tab="home" role="tab" aria-selected="true"><span class="ti">${I.home}</span>旅程</button>
      <button class="tab" data-tab="route" role="tab" aria-selected="false"><span class="ti">${I.route}</span>路线</button>
      <button class="tab" data-tab="chapters" role="tab" aria-selected="false"><span class="ti">${I.book}</span>攻略</button>
      <button class="tab" data-tab="map" role="tab" aria-selected="false"><span class="ti">${I.map}</span>地图</button>
      <button class="tab" data-tab="budget" role="tab" aria-selected="false"><span class="ti">${I.wallet}</span>预算</button>
    </nav>

    <section class="reader" id="reader" aria-hidden="true">
      <div class="reader-bar">
        <button class="rback" id="readerBack">${I.back}<span>返回</span></button>
        <div class="rtitle" id="readerTitle"></div>
        <button class="rmore" id="readerToc" aria-label="章节列表">${I.list}</button>
        <span class="rprog" id="readerProg"></span>
      </div>
      <div class="reader-body" id="readerBody"></div>
      <div class="reader-foot">
        <button id="readerPrev">${I.back}<span>上一章</span></button>
        <span class="rc" id="readerCount"></span>
        <button id="readerNext"><span>下一章</span><span style="transform:scaleX(-1);display:inline-flex">${I.back}</span></button>
      </div>
    </section>

    <div class="sheet-wrap" id="sheetWrap" aria-hidden="true">
      <div class="sheet-scrim" id="sheetScrim"></div>
      <div class="sheet" role="dialog" aria-modal="true">
        <div class="grabber"></div>
        <div class="sheet-head">
          <div class="st"><h3 id="sheetTitle"></h3><p id="sheetSub"></p></div>
          <button class="sheet-close" id="sheetClose" aria-label="关闭">${I.close}</button>
        </div>
        <div class="sheet-body" id="sheetBody"></div>
      </div>
    </div>
    <div class="mtoast" id="mtoast"></div>
  `;

  const panes={
    home:$("#pane-home"), route:$("#pane-route"), chapters:$("#pane-chapters"),
    map:$("#pane-map"), budget:$("#pane-budget")
  };
  const reader=$("#reader"), readerBody=$("#readerBody");
  const sheetWrap=$("#sheetWrap");

  /* ---------------- 小工具 ---------------- */
  let toastT=0;
  function mtoast(msg){
    const t=$("#mtoast");
    t.textContent=msg; t.classList.add("on");
    clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove("on"),2100);
  }
  function flagSvg(code){
    return FLAGS[code]?`<svg viewBox="0 0 24 16" aria-hidden="true">${FLAGS[code]}</svg>`:"";
  }
  function seasonKey(){ return SEASONS[state.season]?state.season:"autumn"; }
  function seasonObj(){ return SEASONS[seasonKey()]; }
  function countryCount(){ return new Set(COUNTRIES.filter(c=>c.id!=="xj").map(c=>c.code)).size; }

  /* ---------------- 首页 ---------------- */
  function renderHome(){
    const rd=routeData();
    const p=panes.home;
    const total=totalDays(), grand=grandTotal(), nStops=sumStops(rd);
    const s=seasonObj();
    const first=rd[0], last=rd[rd.length-1];
    const firstCity=first.stops[0]?base(first.stops[0].city.name):"霍尔果斯";
    const lastCity=last.stops.length?base(last.stops[last.stops.length-1].city.name):"乌兰巴托";
    const anchor=rd.map(r=>r.stops[0]?base(r.stops[0].city.name):base(r.c.name));
    p.innerHTML=`
      <h1 class="lt">旅程</h1>
      <div class="lt-sub">北京出发 · 陆路穿越中亚、高加索、巴尔干与非洲</div>
      <div class="hero anim">
        <div class="h-eyebrow">Eurasia Loop</div>
        <div class="h-days"><b>${total}</b><span>天</span></div>
        <div class="h-meta">${countryCount()} 国 + 新疆 · ${nStops} 个停靠点</div>
        <div class="h-chain">
          ${anchor.map((x,i)=>`${i?'<b>→</b>':''}<span>${esc0(x)}</span>`).join("")}
        </div>
        <div class="h-band">${rd.map((r,i)=>`<i style="flex:${r.days};opacity:${i%2?0.5:0.9}"></i>`).join("")}</div>
        <div class="h-foot"><span>第 1 天 · ${esc0(firstCity)}</span><span>第 ${total} 天 · ${esc0(lastCity)}</span></div>
      </div>
      <div class="stats anim">
        <div class="stat"><b>${fmt(grand).replace("¥","¥")}</b><span>全程预算</span></div>
        <div class="stat"><b>${countryCount()}<i>国</i></b><span>+ 新疆段</span></div>
        <div class="stat"><b>${nStops}<i>站</i></b><span>${rd.length} 段行程</span></div>
      </div>
      <div class="sh anim">季节<span>切换会改变配色、打包与当季提示</span></div>
      <div class="seg anim" id="seasonSeg">
        ${Object.keys(SEASONS).map(k=>`<button data-season="${k}" class="${k===seasonKey()?"on":""}">${SEASONS[k].name}</button>`).join("")}
      </div>
      <div class="card season-card anim">
        <h4>${esc0(s.title)}</h4>
        <p>${esc0(s.desc)}</p>
        <div class="season-chips">${s.pack.slice(0,3).map(x=>`<span>${esc0(x)}</span>`).join("")}</div>
      </div>
      <div class="sh anim">行程节点<span>点开看城市</span></div>
      <div class="card next anim">
        ${rd.slice(0,4).map(r=>{
          const st=r.stops[0]; if(!st) return "";
          return `<button class="next-row" data-city="${esc0(st.city.name)}" data-cc="${r.c.id}">
            <span class="flagbox">${flagSvg(r.c.code)}</span>
            <span class="nr"><b>${esc0(base(st.city.name))}</b><span>${esc0(base(r.c.name))} · ${esc0(st.city.desc||"")}</span></span>
            <span class="nd">${r.days} 天</span>
            <span class="chev">${I.chev}</span>
          </button>`;
        }).join("")}
        <button class="next-row" id="allStops">
          <span class="flagbox" style="background:color-mix(in srgb,var(--app-accent) 12%,transparent);color:var(--app-accent)">${nStops}</span>
          <span class="nr"><b>查看完整路线</b><span>${rd.length} 段 · 逐站天数与看点</span></span>
          <span class="chev">${I.chev}</span>
        </button>
      </div>
      <div class="sh anim">继续</div>
      <div class="quick anim">
        <button data-go="chapters"><span class="qi">${I.book}</span>全部攻略</button>
        <button data-go="map"><span class="qi">${I.map}</span>环线地图</button>
        <button data-go="budget"><span class="qi">${I.wallet}</span>预算分解</button>
        <button id="quickSearch"><span class="qi">${I.search}</span>搜索地点</button>
        <button id="quickImport"><span class="qi">${I.download}</span>导入电脑版</button>
      </div>
      <div class="sh anim hide" id="installSh">安装</div>
      <div class="grp anim hide" id="installGrp">
        <button class="row" id="installRow">
          <span class="ric accent">${I.download}</span>
          <span class="rt"><b>添加到主屏幕</b><span>全屏打开，断网也能翻攻略</span></span>
          <span class="chev">${I.chev}</span>
        </button>
      </div>
      <div class="note anim" style="margin-top:14px">
        <b>省钱思路</b>：时间充足就把天数放在中亚、高加索与埃及；俄罗斯与土耳其的住宿贵，停留压紧，用夜车和夜班航班把移动变成睡觉。
      </div>
    `;
    p.querySelectorAll("[data-city]").forEach(b=>{
      b.addEventListener("click",()=>{
        const hit=countryOfCity(b.dataset.city);
        if(hit) openCity(hit.c,hit.city);
      });
    });
    const all=$("#allStops"); if(all) all.addEventListener("click",()=>switchTab("route"));
    p.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.go)));
    const qs=$("#quickSearch"); if(qs) qs.addEventListener("click",openSearch);
    const qi=$("#quickImport"); if(qi) qi.addEventListener("click",openImport);
    setupInstall(p);
    p.querySelectorAll("#seasonSeg button").forEach(b=>b.addEventListener("click",()=>setSeason(b.dataset.season)));
  }

  /* ---------------- 安装到主屏幕 ---------------- */
  let installEvt=null;
  window.addEventListener("beforeinstallprompt",e=>{
    e.preventDefault();
    installEvt=e;
    const grp=document.getElementById("installGrp"),sh=document.getElementById("installSh");
    if(grp) grp.classList.remove("hide");
    if(sh) sh.classList.remove("hide");
  });
  function setupInstall(p){
    const grp=p.querySelector("#installGrp"),sh=p.querySelector("#installSh");
    if(!grp) return;
    const standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    if(standalone||(!installEvt&&!ios)) return;
    grp.classList.remove("hide");
    if(sh) sh.classList.remove("hide");
    p.querySelector("#installRow").addEventListener("click",async()=>{
      if(installEvt){
        try{ installEvt.prompt(); await installEvt.userChoice; }catch(e){}
        installEvt=null;
        grp.classList.add("hide"); if(sh) sh.classList.add("hide");
        return;
      }
      openSheet("添加到主屏幕","Safari 三步装到桌面",`
        <div class="note"><b>1</b> 点底部的「分享」按钮<span class="chevs">↑</span><br>
        <b>2</b> 往下找到「添加到主屏幕」<br>
        <b>3</b> 点右上角「添加」，桌面就会出现「大环线」图标</div>
        <p style="margin:12px 2px 0;font-size:12px;line-height:1.6;color:var(--app-3)">装好后没有地址栏，配色、离线缓存和日历都能正常用。</p>
      `);
    });
  }

  /* ---------------- 路线 ---------------- */
  function renderRoute(){
    const rd=routeData();
    const total=totalDays(), nStops=sumStops(rd);
    const regions=[];
    rd.forEach(r=>{ if(!regions.includes(r.region)) regions.push(r.region); });
    const vis=rd.filter(r=>S.filter==="all"||r.region===S.filter);
    panes.route.innerHTML=`
      <h1 class="lt">路线</h1>
      <div class="lt-sub">按实际出行顺序排的 ${nStops} 个停靠点</div>
      <div class="route-sum">
        <span><b>${total}</b> 天</span>
        <span><b>${nStops}</b> 站</span>
        <span><b>${rd.length}</b> 段</span>
        <span><b>${countryCount()}</b> 国 + 新疆</span>
      </div>
      <div class="filters">
        <button data-f="all" class="${S.filter==="all"?"on":""}">全部</button>
        ${regions.map(r=>`<button data-f="${esc0(r)}" class="${S.filter===r?"on":""}">${esc0(r)}</button>`).join("")}
      </div>
      ${vis.map(r=>`
        <div class="cty anim">
          <div class="cty-head">
            <span class="cf">${flagSvg(r.c.code)}</span>
            <span class="cn"><b>${esc0(base(r.c.name))}</b><span>第 ${r.start}–${r.end} 天 · ${r.stops.length} 站 · ${esc0(r.region)}</span></span>
            <span class="cd">${r.days} 天</span>
          </div>
          <div class="stops">
            ${r.stops.map((st,i)=>`<button class="stop ${i===0?"first":""}" data-city="${esc0(st.city.name)}">
              <span class="st"><b>${esc0(base(st.city.name))}</b><span>${esc0(st.city.desc||"")}</span></span>
              <span class="sd"><b>${st.d}</b> 天<br>${st.from===st.to?"第 "+st.from+" 天":"第 "+st.from+"–"+st.to+" 天"}</span>
            </button>`).join("")||`<div style="padding:6px 0 12px;font-size:12px;color:var(--app-3)">这一段没有排入城市</div>`}
          </div>
        </div>`).join("")}
      <div class="note" style="margin-top:16px">天数可以在「预算」里按国家加减，城市和逐日行程会跟着重排。</div>
    `;
    panes.route.querySelectorAll("[data-f]").forEach(b=>b.addEventListener("click",()=>{S.filter=b.dataset.f;renderRoute();}));
    panes.route.querySelectorAll("[data-city]").forEach(b=>b.addEventListener("click",()=>{
      const hit=countryOfCity(b.dataset.city); if(hit) openCity(hit.c,hit.city);
    }));
    panes.route.scrollTop=0;
  }

  /* ---------------- 目录 ---------------- */
  const CHAP_GROUPS=[
    {key:"start", name:"开始", hint:"先看路线怎么走", from:0, to:3},
    {key:"tools", name:"准备与工具", hint:"交通、网络、预算、打包", from:4, to:12},
    {key:"country", name:"国家攻略", hint:"每一段的车、住、吃、拍", from:13, to:Infinity}
  ];

  function chapterSub(d){
    if(d.kind==="country"){
      return `${base(d.c.name)} · ${d.c.visa.type} ${d.c.visa.stay} · 当前 ${effDays(d.c)} 天`;
    }
    return d.small||"";
  }
  function chapterHay(d){
    const cities=d.c?(d.c.cities||[]).map(x=>x.name+" "+(x.en||"")).join(" "):"";
    return [d.name,d.small||"",d.tag||"",d.c?d.c.name:"",d.c?en(d.c):"",d.c?d.c.code:"",cities].join(" ").toLowerCase();
  }
  function chapterPrimary(d){
    const cities=d.c?(d.c.cities||[]).map(x=>x.name+" "+(x.en||"")).join(" "):"";
    return [d.name,d.c?d.c.name:"",d.c?en(d.c):"",cities].join(" ").toLowerCase();
  }
  function renderChapters(){
    const all=[];
    CHAP_GROUPS.forEach(g=>{
      const rows=DEFS.map((d,i)=>({d,i})).filter(x=>x.i>=g.from&&x.i<=g.to);
      if(!rows.length) return;
      all.push(`<section class="chap-group" data-group="${g.key}">
        <div class="sh">${g.name}<span>${g.hint}</span></div>
        <div class="grp">
          ${rows.map(({d,i})=>{
            const cty=d.kind==="country";
            return `<button class="chap ${cty?"is-c":""}" data-chapter="${i}" data-hay="${esc0(chapterHay(d))}" data-primary="${esc0(chapterPrimary(d))}">
              <span class="cno">${cty&&d.c?flagSvg(d.c.code):esc0(String(i).padStart(2,"0"))}</span>
              <span class="ct"><b>${esc0(d.name)}</b><span>${esc0(chapterSub(d))}</span></span>
              <span class="chev">${I.chev}</span>
            </button>`;
          }).join("")}
        </div>
      </section>`);
    });
    panes.chapters.innerHTML=`
      <h1 class="lt">攻略</h1>
      <div class="lt-sub">${DEFS.length} 章 · 行前、工具和每个国家的完整正文</div>
      <div class="searchfield">${I.search}<input id="chapSearch" type="search" inputmode="search" enterkeyhint="search" placeholder="搜国家、城市或章节" value="${esc0(S.query)}" aria-label="搜索章节"></div>
      <div id="chapEmpty" class="note" style="display:none;margin-top:10px">没有匹配的章节，换个关键词试试。</div>
      ${all.join("")}
    `;
    const input=panes.chapters.querySelector("#chapSearch");
    if(input){
      input.addEventListener("input",()=>{ S.query=input.value; filterChapterRows(); });
      input.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); input.blur(); } });
    }
    panes.chapters.querySelectorAll("[data-chapter]").forEach(b=>{
      b.addEventListener("click",()=>openReader(parseInt(b.dataset.chapter,10)));
    });
    filterChapterRows();
    panes.chapters.scrollTop=0;
  }
  function filterChapterRows(){
    const q=(S.query||"").trim().toLowerCase();
    const rows=[...panes.chapters.querySelectorAll(".chap")];
    /* 名称命中优先：搜「撒马尔罕」时只留同名章节，
       没有名称命中时才退回简介关键词，避免被邻国章节的顺带提及带偏。 */
    const hasPrimary=q&&rows.some(r=>(r.dataset.primary||"").indexOf(q)>=0);
    let any=false;
    panes.chapters.querySelectorAll(".chap-group").forEach(group=>{
      let visible=0;
      group.querySelectorAll(".chap").forEach(row=>{
        const hit=!q||(hasPrimary?(row.dataset.primary||"").indexOf(q)>=0:(row.dataset.hay||"").indexOf(q)>=0);
        row.style.display=hit?"flex":"none";
        if(hit) visible++;
      });
      group.style.display=visible?"block":"none";
      if(visible) any=true;
    });
    const empty=panes.chapters.querySelector("#chapEmpty");
    if(empty) empty.style.display=(q&&!any)?"block":"none";
  }

  /* ---------------- 地图 ---------------- */
  function renderMap(){
    const rd=routeData();
    const trace=DEFS.find(d=>d.kind==="trace");
    let map="";
    try{
      const temp=document.createElement("div");
      temp.innerHTML=traceSlide();
      const box=temp.querySelector(".trace-box");
      if(box){
        box.outerHTML; /* keep parser warm for older WebKit */
        map=box.outerHTML.replace(/\bid="([^"]+)"/g,'id="m$1" id-data="$1"'.replace(' id-data="$1"',''));
      }
    }catch(e){ map=""; }
    const total=totalDays(), stops=sumStops(rd);
    const daytrips=COUNTRIES.reduce((a,c)=>a+((c.daytrips||[]).filter(t=>!t.only||t.only===state.gePlan).length),0);
    panes.map.innerHTML=`
      <h1 class="lt">地图</h1>
      <div class="lt-sub">按当前勾选城市实时生成，左右拖动看完整环线</div>
      <div class="route-sum">
        <span><b>${total}</b> 天</span>
        <span><b>${stops}</b> 个停靠点</span>
        <span><b>${daytrips}</b> 个当天往返</span>
        <span><b>${rd.length}</b> 段</span>
      </div>
      <div class="map-frame">
        <div class="map-scroll" id="mapScroll">${map||`<div class="note" style="margin:14px">地图生成失败，请重新打开页面。</div>`}</div>
        <div class="map-hint">左右拖动</div>
      </div>
      <div class="card" style="margin-top:10px">
        <div class="legend">
          <span><i class="dot"></i>大圆点：每段第一站，不是首都</span>
          <span><i class="dot" style="width:5px;height:5px"></i>小圆点：其他停留城市</span>
          <span><i class="dash"></i>虚线：当天往返 / 北京连接段</span>
        </div>
      </div>
      <div class="map-actions">
        <button class="btn primary" id="traceReplay">${I.play}重播轨迹</button>
        <button class="btn" id="mapRead">${I.book}完整说明</button>
      </div>
      <div class="note" style="margin-top:12px">地图上的顺序就是实际行进顺序。俄罗斯的捷里别尔卡作为摩尔曼斯克当天往返，不单独占一晚住宿。</div>
    `;
    const replay=panes.map.querySelector("#traceReplay");
    if(replay) replay.addEventListener("click",()=>{
      const box=panes.map.querySelector(".trace-box");
      if(box){ box.classList.remove("trace-anim"); void box.offsetWidth; box.classList.add("trace-anim"); }
      const dot=panes.map.querySelector("animateMotion");
      if(dot&&dot.beginElement){ try{ dot.beginElement(); }catch(e){} }
      mtoast("轨迹已重播");
    });
    const read=panes.map.querySelector("#mapRead");
    if(read&&trace) read.addEventListener("click",()=>openReader(DEFS.indexOf(trace)));
    const sc=panes.map.querySelector("#mapScroll");
    if(sc) requestAnimationFrame(()=>{ sc.scrollLeft=Math.max(0,(sc.scrollWidth-sc.clientWidth)*0.38); });
  }

  /* ---------------- 预算 ---------------- */
  function budgetTotals(){
    const rows={};
    let sum=0;
    COUNTRIES.forEach(c=>{
      catBreakdown(c).forEach(x=>{ rows[x.n]=(rows[x.n]||0)+x.v; sum+=x.v; });
    });
    return {rows,sum};
  }
  function renderBudget(){
    const total=grandTotal(), days=totalDays();
    const agg=budgetTotals();
    const names=["住宿","餐饮","本地交通","门票与体验",state.intlFlight?"返程（机票预算）":"跨国交通"];
    const vals=names.map(n=>agg.rows[n]||0);
    const max=Math.max(1,...vals);
    const pct=Math.min(999,Math.round(total/(BUDGET_CAP||45000)*100));
    const fill=Math.min(100,pct);
    const rd=routeData();
    panes.budget.innerHTML=`
      <h1 class="lt">预算</h1>
      <div class="lt-sub">${days} 天 · 按当前城市与天数实时重算</div>
      <div class="bhero">
        <div class="bl">全程预计</div>
        <div class="bv"><b>${fmt(total)}</b><span>/ ${days} 天</span></div>
        <div class="bs">日均约 ${fmt(total/Math.max(1,days))} · ${pct}% 预算上限</div>
        <div class="btrack"><i style="width:${fill}%"></i></div>
        <div class="bfoot"><span>上限 ${fmt(BUDGET_CAP)}</span><span>${total<=BUDGET_CAP?"余 "+fmt(BUDGET_CAP-total):"超 "+fmt(total-BUDGET_CAP)}</span></div>
      </div>
      <div class="sh">钱花在哪</div>
      <div class="grp">
        ${names.map((n,i)=>`<div class="bar-row">
          <span class="bn">${esc0(n)}</span>
          <span class="bt"><i style="width:${Math.round(vals[i]/max*100)}%"></i></span>
          <span class="bvv">${fmt(vals[i])}</span>
        </div>`).join("")}
      </div>
      <div class="sh">按国家调天数<span>低成本多待，高成本收紧</span></div>
      <div class="grp">
        ${rd.map(r=>{
          const cost=countryCost(r.c)+crossCost(r.c);
          const atMax=r.days>=currentDayCeil(r.c);
          return `<div class="row">
            <span class="ric">${flagSvg(r.c.code)}</span>
            <span class="rt"><b>${esc0(base(r.c.name))}</b><span>${fmt(cost)} · 日均 ${fmt(r.c.dailyRate)}</span></span>
            <span class="stepper">
              <button data-bd="${r.c.id}" data-v="-1" aria-label="减少一天" ${r.days<=1?"disabled":""}>−</button>
              <b>${r.days}</b>
              <button data-bd="${r.c.id}" data-v="1" aria-label="增加一天" ${atMax?"disabled":""}>+</button>
            </span>
          </div>`;
        }).join("")}
      </div>
      <div class="sh">选项</div>
      <div class="grp">
        <div class="row">
          <span class="ric accent">${I.wallet}</span>
          <span class="rt"><b>计入回国国际机票</b><span>约 ${fmt(INTL_FLIGHT_COST)}，走陆路可关掉</span></span>
          <button class="switch ${state.intlFlight?"on":""}" id="intlToggle" role="switch" aria-checked="${state.intlFlight? "true":"false"}" aria-label="计入回国国际机票"></button>
        </div>
      </div>
      <div class="map-actions" style="margin-top:12px">
        <button class="btn" id="resetTrip">恢复默认路线</button>
      </div>
      <div class="note" style="margin-top:12px"><b>省钱顺序</b>：中亚、高加索、埃及的日均最低，时间放在这里；俄罗斯、土耳其和巴尔干把长途移动放到夜车或夜班飞机上，省一晚住宿。</div>
    `;
    panes.budget.querySelectorAll("[data-bd]").forEach(b=>b.addEventListener("click",()=>{
      const c=COUNTRIES.find(x=>x.id===b.dataset.bd);
      if(c) adjustDays(c,parseInt(b.dataset.v,10));
    }));
    const it=panes.budget.querySelector("#intlToggle");
    if(it) it.addEventListener("click",()=>{ state.intlFlight=!state.intlFlight; afterRouteChange(state.intlFlight?"已计入国际机票":"已关闭国际机票"); });
    const rs=panes.budget.querySelector("#resetTrip");
    if(rs) rs.addEventListener("click",resetTrip);
  }

  function adjustDays(c,delta){
    /* 和桌面版一致：先把当前排程锁成逐城天数，再只改最后一座；不重排其它城市。 */
    initManualDays(c);
    const picked=pickOf(c);
    if(!picked.length){ mtoast("这一段还没有选城市，先去自选城市勾一座"); return; }
    const target=picked[picked.length-1];
    const m=state.cityDays[c.id];
    const cur=manualDayOf(c,target)||2;
    const next=Math.max(1,Math.min(30,cur+delta));
    if(next===cur){ mtoast(`「${base(target)}」已经是 ${delta>0?30:1} 天，不能再${delta>0?"加":"减"}了`); return; }
    m[target]=next;
    syncManualDays(c);
    afterRouteChange(`已把最后一座「${base(target)}」调成 ${next} 天，其它城市没动；本段共 ${effDays(c)} 天`);
  }
  function resetTrip(){
    state.pick=defaultPickMap();
    state.cityDays={};
    state.intlFlight=true;
    state.planMode="relaxed";
    state.gePlan="nohike";
    state.egDefault=false;
    state.activeTab={};
    COUNTRIES.forEach(c=>{ c.days=c._def; });
    saveHash();
    markAllDirty();
    updateTop();
    if(S.reader>=0) renderReaderCurrent({keepScroll:true});
    else renderActivePane();
    mtoast(`已恢复 ${totalDays()} 天默认路线与全部指定城市`);
  }
  function afterRouteChange(msg){
    saveHash();
    markAllDirty();
    updateTop();
    if(S.reader>=0) renderReaderCurrent({keepScroll:true});
    else renderActivePane();
    if(msg) mtoast(msg);
  }

  /* ---------------- 章节阅读器 ---------------- */
  function readerLabel(d,i){
    const sub=d.kind==="country"?`${base(d.c.name)} · ${effDays(d.c)} 天`:(d.small||"");
    return `<span>${String(i+1).padStart(2,"0")} / ${DEFS.length}${sub?" · "+esc0(sub):""}</span>`;
  }
  function renderReaderCurrent(opts){
    if(S.reader<0) return;
    const i=S.reader,d=DEFS[i]; if(!d) return;
    const st=opts&&opts.keepScroll?readerBody.scrollTop:0;
    readerBody.innerHTML=magWrap(renderSlide(d),d,i);
    $("#readerTitle").innerHTML=esc0(d.name)+readerLabel(d,i);
    $("#readerCount").textContent=`${i+1} / ${DEFS.length}`;
    $("#readerPrev").disabled=i<=0;
    $("#readerNext").disabled=i>=DEFS.length-1;
    readerBody.scrollTop=st;
    updateReaderProgress();
  }
  function openReader(i,opts){
    i=Math.max(0,Math.min(DEFS.length-1,Number(i)||0));
    const wasSheet=S.sheetOpen;
    if(S.sheetOpen) closeSheet(true);
    S.reader=i;
    reader.classList.add("on");
    reader.setAttribute("aria-hidden","false");
    renderReaderCurrent({keepScroll:false});
    if(!(opts&&opts.noHistory)){
      if(wasSheet&&S.layer==="sheet"){
        S.layer="reader";
        try{ history.replaceState({appLayer:"reader"},""); }catch(e){}
      }else if(S.layer!=="reader") pushLayer("reader");
    }
    try{ goTo(i,false); }catch(e){}
    requestAnimationFrame(()=>{ readerBody.scrollTop=0; updateReaderProgress(); });
  }
  function closeReader(fromHistory){
    const had=S.reader>=0;
    S.reader=-1;
    reader.classList.remove("on");
    reader.setAttribute("aria-hidden","true");
    const pop=!fromHistory&&S.layer==="reader";
    if(pop) S.layer=null;
    if(pop) try{ history.back(); }catch(e){}
    if(had) renderActivePane();
  }
  function updateReaderProgress(){
    if(S.reader<0) return;
    const max=Math.max(1,readerBody.scrollHeight-readerBody.clientHeight);
    const p=Math.max(0,Math.min(100,Math.round(readerBody.scrollTop/max*100)));
    const bar=$("#readerProg"); if(bar) bar.style.width=p+"%";
  }

  function togglePick(c,name){
    if(c.id==="eg"&&state.egDefault){
      state.egDefault=false;
      state.pick[c.id]=EG_DEFAULT_CITIES.filter(n=>(c.cities||[]).some(x=>x.name===n));
    }
    initManualDays(c);
    const arr=[...(state.pick[c.id]||[])];
    const at=arr.findIndex(x=>base(x)===base(name));
    const add=at<0;
    if(!add){
      arr.splice(at,1);
      if(state.cityDays[c.id]) delete state.cityDays[c.id][name];
    }else{
      arr.push(name);
      state.cityDays[c.id][name]=2;
    }
    if(arr.length) state.pick[c.id]=arr; else delete state.pick[c.id];
    const picked=pickOf(c);
    if(!picked.length){
      delete state.cityDays[c.id];
      c.days=defDaysOf(c);
      afterRouteChange(`已清空这一段的城市，天数回到默认 ${c.days} 天`);
      return;
    }
    syncManualDays(c);
    afterRouteChange(add
      ? `已加入「${base(name)}」，默认 2 天；本段共 ${c.days} 天。再用每个城市的 − / + 自己改`
      : `已移出「${base(name)}」，本段剩 ${picked.length} 座城市、共 ${c.days} 天`);
  }
  function applyGePlan(c,key){
    state.gePlan=key==="hike"?"hike":"nohike";
    delete state.cityDays[c.id];
    delete state.pick[c.id];
    const p=(c.plans||[]).find(z=>z.key===state.gePlan);
    if(p){ c.days=Math.max(p.d,p.pick.length); c.days=Math.max(1,Math.min(dayCeilOf(c),c.days)); state.activeTab[c.id]="plan"; }
    afterRouteChange(`格鲁吉亚已切到「${p?p.n:""}」`);
  }

  function readerActivate(e){
    const t=e.target.closest("[data-act]");
    if(!t) return;
    const act=t.dataset.act,id=t.dataset.id,v=t.dataset.v;
    const handled=["go","goCountry","tab","days","pick","cityday","pickreset","picknone","geplan","mode","intl","resetRoute","resetDays","resetPick","packadd","packdel","fx","trace"];
    if(handled.indexOf(act)<0) return;
    e.preventDefault(); e.stopPropagation();
    if(act==="go"){ openReader(parseInt(v,10),{noHistory:true}); return; }
    if(act==="goCountry"){ openReader(countryIndex(id),{noHistory:true}); return; }
    const c=COUNTRIES.find(x=>x.id===id);
    if(act==="tab"&&c){ state.activeTab[c.id]=v; renderReaderCurrent({keepScroll:true}); return; }
    if(act==="days"&&c){ adjustDays(c,parseInt(v,10)); return; }
    if(act==="pick"&&c){ togglePick(c,v); return; }
    if(act==="cityday"&&c){
      const name=v, delta=parseInt(t.dataset.d,10)||0;
      initManualDays(c);
      let arr=state.pick[c.id]||[];
      const pickedBefore=arr.indexOf(name)>=0;
      if(!pickedBefore&&delta<0){ mtoast(`「${base(name)}」还没加入；点 + 先把它加进来`); return; }
      if(!pickedBefore){
        const x=cityByName(c,name);
        state.pick[c.id]=arr.concat([name]);
        state.cityDays[c.id][name]=Math.max(1,Math.min(30,Math.round((x&&x.stay)||2)));
      }
      const m=state.cityDays[c.id];
      const cur=manualDayOf(c,name)||2;
      const next=Math.max(1,Math.min(30,cur+delta));
      if(next===cur){ mtoast(`「${base(name)}」已经是 ${delta>0?30:1} 天，不能再${delta>0?"加":"减"}了`); return; }
      m[name]=next;
      syncManualDays(c);
      afterRouteChange(`「${base(name)}」改成 ${next} 天；这一段共 ${c.days} 天，行程与预算已同步`);
      return;
    }
    if((act==="pickreset"||act==="picknone")&&c){
      delete state.cityDays[c.id];
      if(act==="pickreset"){ const d=defaultPickOf(c); if(d.length) state.pick[c.id]=d; else delete state.pick[c.id]; }
      else delete state.pick[c.id];
      if(c.id==="eg") state.egDefault=false;
      c.days=defDaysOf(c);
      afterRouteChange(act==="pickreset"?"已恢复这一段的指定城市与默认天数":`已清空 ${base(c.name)} 的自选城市`);
      return;
    }
    if(act==="geplan"&&c){ applyGePlan(c,v); return; }
    if(act==="mode"){ state.planMode=v==="fast"?"fast":"relaxed"; afterRouteChange("行程节奏已切换"); return; }
    if(act==="intl"){ state.intlFlight=!state.intlFlight; afterRouteChange(state.intlFlight?"已计入国际机票":"已关闭国际机票"); return; }
    if(act==="resetRoute"||act==="resetall"||act==="resetDays"||act==="resetPick"){ resetTrip(); return; }
    if(act==="packadd"){
      const inp=t.parentElement.querySelector("input");
      const val=(inp&&inp.value||"").trim(); if(!val) return;
      state.packCustom[id]=(state.packCustom[id]||[]).concat([val]);
      renderReaderCurrent({keepScroll:true}); return;
    }
    if(act==="packdel"){
      state.packCustom[id]=(state.packCustom[id]||[]).filter(x=>x!==v);
      delete state.packChecked[id+"|"+v];
      renderReaderCurrent({keepScroll:true}); return;
    }
    if(act==="fx"){ try{ fxLoad(); }catch(err){} setTimeout(()=>renderReaderCurrent({keepScroll:true}),380); return; }
    if(act==="trace"){
      const box=readerBody.querySelector(".trace-box");
      if(box){ box.classList.remove("trace-anim"); void box.offsetWidth; box.classList.add("trace-anim"); }
      const dot=readerBody.querySelector("animateMotion");
      if(dot&&dot.beginElement){ try{ dot.beginElement(); }catch(err){} }
      return;
    }
  }

  /* ---------------- 弹层 ---------------- */
  function pushLayer(name){
    if(S.layer===name) return;
    S.layer=name;
    try{ history.pushState({appLayer:name},""); }catch(e){}
  }
  function writeSheet(title,sub,html){
    $("#sheetTitle").textContent=title;
    $("#sheetSub").textContent=sub||"";
    sheetBody.innerHTML=html;
  }
  function openSheet(title,sub,html){
    if(S.reader>=0) closeReader(true);
    writeSheet(title,sub,html);
    S.sheetOpen=true;
    sheetWrap.classList.add("on");
    sheetWrap.setAttribute("aria-hidden","false");
    pushLayer("sheet");
  }
  function closeSheet(fromHistory){
    const had=S.sheetOpen;
    S.sheetOpen=false;
    sheetWrap.classList.remove("on");
    sheetWrap.setAttribute("aria-hidden","true");
    const pop=!fromHistory&&S.layer==="sheet";
    if(pop) S.layer=null;
    if(pop) try{ history.back(); }catch(e){}
    if(had) renderActivePane();
  }

  /* ---------------- 城市详情 ---------------- */
  function cityHTML(c,city){
    const rd=routeData().find(r=>r.c.id===c.id);
    const stop=rd?rd.stops.find(s=>base(s.city.name)===base(city.name)):null;
    const days=stop?stop.d:1;
    const hi=(city.highlights||[]).map(x=>`<li>${esc0(x)}</li>`).join("");
    const food=(city.food||[]).map(x=>`<span>${esc0(x)}</span>`).join("");
    const spots=(city.spots||[]).map(x=>`<div class="spot">
      <div><div class="sn">${esc0(base(x.n))}</div><div class="st2">${esc0(x.t||"")}</div><div class="sd2">${esc0(x.d||"")}</div></div>
    </div>`).join("");
    const lod=city.lodging||{};
    return `<div class="city-hero">
      <span class="flagw">${flagSvg(c.code)}</span>
      <div><h3>${esc0(base(city.name))}</h3><p>${esc0(en(city.name)||base(c.name))} · ${esc0(base(c.name))}</p></div>
    </div>
    <div class="kv">
      <span class="accent">第 ${stop?stop.from:"?"}${stop&&stop.to!==stop.from?"–"+stop.to:""} 天</span>
      <span>${days} 天</span>
      <span>日均 ${fmt(c.dailyRate)}</span>
      <span>${esc0(c.visa.type)}</span>
    </div>
    ${city.desc?`<p style="font-size:13.5px;line-height:1.62;color:var(--app-2);margin:0 0 4px">${esc0(city.desc)}</p>`:""}
    ${hi?`<div class="mini-h">亮点</div><ul class="bullets">${hi}</ul>`:""}
    ${food?`<div class="mini-h">吃什么</div><div class="kv">${food}</div>`:""}
    ${spots?`<div class="mini-h">怎么玩</div>${spots}`:""}
    ${lod.h?`<div class="mini-h">住宿</div><div class="bullets"><li><b>青旅</b> ${esc0(lod.h.p||"")} · ${esc0(lod.h.n||"")}</li>${lod.ho?`<li><b>酒店</b> ${esc0(lod.ho.p||"")} · ${esc0(lod.ho.n||"")}</li>`:""}</div>`:""}
    ${city.tip?`<div class="mini-h">贴士</div><div class="note">${city.tip}</div>`:""}
    <div class="map-actions"><button class="btn primary" id="cityRead">${I.book}读完整国家攻略</button></div>`;
  }
  function openCity(c,city){
    const idx=countryIndex(c.id);
    const html=cityHTML(c,city);
    const title=base(city.name),sub=`${base(c.name)} · 第 ${COUNTRIES.indexOf(c)+1} 段`;
    if(S.sheetOpen){ writeSheet(title,sub,html); }
    else openSheet(title,sub,html);
    const b=sheetBody.querySelector("#cityRead");
    if(b) b.addEventListener("click",()=>{ if(idx>=0) openReader(idx); });
  }

  /* ---------------- 搜索 ---------------- */
  function openImport(){
    openSheet("导入电脑版行程","把电脑上的完整链接粘进来，手机立刻变成同一版",`
      <div class="note">链接末尾带 <b>#p=…</b> 才是完整行程；只粘 <b>#p=…</b> 这一段也可以。导入后会记在手机上，下次从主屏幕打开不会掉回默认。</div>
      <textarea class="import-box" id="importLink" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="http://…/eurasia-loop-guide-expanded.html#p=…"></textarea>
      <div class="map-actions"><button class="btn primary" id="importGo">导入并记住</button></div>
    `);
    const box=$("#importLink"),go=$("#importGo");
    if(!go) return;
    go.addEventListener("click",()=>{
      const raw=box?box.value:"";
      let done=false;
      const apply=()=>{
        if(done) return;
        done=true;
        if(importTripLink(raw)){
          markAllDirty(); updateTop(); renderActivePane();
          mtoast("已导入，手机上以后打开也会保持这一版");
        }else{
          mtoast("没认出链接，确认里面有 #p= 这一段");
        }
      };
      if(S.sheetOpen){
        /* 先等弹层的历史回退完成，再把 #p= 写到当前这一条历史记录上，避免刚导入就被 back 抹掉。 */
        window.addEventListener("popstate",apply,{once:true});
        closeSheet(false);
        setTimeout(apply,420);
      }else{
        apply();
      }
    });
  }

  /* ---------------- 搜索 ---------------- */
  function openSearch(){
    openSheet("搜索","城市、国家与攻略章节",`
      <div class="searchfield" style="margin-bottom:10px">${I.search}<input id="appSearch" type="search" inputmode="search" enterkeyhint="search" placeholder="阿拉木图、格鲁吉亚、住宿…" aria-label="搜索"></div>
      <div class="search-res" id="searchRes"></div>
    `);
    const inp=$("#appSearch");
    if(inp){
      setTimeout(()=>inp.focus({preventScroll:true}),160);
      inp.addEventListener("input",()=>renderSearchResults(inp.value));
      inp.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); inp.blur(); } });
    }
    renderSearchResults("");
  }
  function renderSearchResults(raw){
    const q=String(raw||"").trim().toLowerCase();
    const box=$("#searchRes"); if(!box) return;
    const cityRows=[],chapRows=[],countryRows=[];
    COUNTRIES.forEach(c=>{
      if(!q||[c.name,en(c),c.code].join(" ").toLowerCase().indexOf(q)>=0){
        countryRows.push({c});
      }
      (c.cities||[]).forEach(city=>{
        const nameHay=[city.name,en(city.name)].join(" ").toLowerCase();
        const descHay=[city.desc||"",c.name].join(" ").toLowerCase();
        let score=0;
        if(q) score=nameHay.indexOf(q)===0?0:nameHay.indexOf(q)>=0?1:descHay.indexOf(q)>=0?2:-1;
        if(score>=0) cityRows.push({c,city,_score:score});
      });
    });
    if(q) cityRows.sort((a,b)=>a._score-b._score);
    DEFS.forEach((d,i)=>{
      if(d.kind==="country") return;
      const hay=[d.name,d.small||"",d.tag||""].join(" ").toLowerCase();
      if(q&&hay.indexOf(q)>=0) chapRows.push({d,i});
    });
    if(!q){
      cityRows.length=0;
      const picks=["阿拉木图","塔什干","巴库","第比利斯","伊斯坦布尔","开罗","摩尔曼斯克","乌兰巴托"];
      COUNTRIES.forEach(c=>(c.cities||[]).forEach(city=>{
        if(picks.some(n=>base(city.name)===n)&&cityRows.length<8) cityRows.push({c,city});
      }));
      DEFS.slice(0,4).forEach((d,i)=>chapRows.push({d,i}));
    }
    let html="";
    if(countryRows.length&&q){
      html+=`<div class="res-group-h">国家</div><div class="grp">${countryRows.slice(0,8).map(({c})=>`<button class="row" data-rc="${esc0(c.id)}">
        <span class="ric">${flagSvg(c.code)}</span><span class="rt"><b>${esc0(base(c.name))}</b><span>${effDays(c)} 天 · ${esc0(c.visa.type)} · ${esc0(c.visa.stay)}</span></span><span class="chev">${I.chev}</span></button>`).join("")}</div>`;
    }
    if(cityRows.length){
      html+=`<div class="res-group-h">城市</div><div class="grp">${cityRows.slice(0,18).map(({c,city})=>`<button class="row" data-rcity="${esc0(city.name)}" data-rc="${esc0(c.id)}">
        <span class="ric">${flagSvg(c.code)}</span><span class="rt"><b>${esc0(base(city.name))}</b><span>${esc0(base(c.name))} · ${esc0(city.desc||"")}</span></span><span class="chev">${I.chev}</span></button>`).join("")}</div>`;
    }
    if(chapRows.length){
      html+=`<div class="res-group-h">攻略章节</div><div class="grp">${chapRows.slice(0,12).map(({d,i})=>`<button class="row" data-rchap="${i}">
        <span class="ric accent">${esc0(d.tag||i+1)}</span><span class="rt"><b>${esc0(d.name)}</b><span>${esc0(d.small||chapterSub(d))}</span></span><span class="chev">${I.chev}</span></button>`).join("")}</div>`;
    }
    if(!html) html=`<div class="note">没有找到“${esc0(raw)}”。试试城市的中文名或英文名。</div>`;
    box.innerHTML=html;
    box.querySelectorAll("[data-rcity]").forEach(b=>b.addEventListener("click",()=>{
      const hit=countryOfCity(b.dataset.rcity); if(hit) openCity(hit.c,hit.city);
    }));
    box.querySelectorAll("[data-rc]").forEach(b=>b.addEventListener("click",()=>{
      const idx=countryIndex(b.dataset.rc); if(idx>=0) openReader(idx);
    }));
    box.querySelectorAll("[data-rchap]").forEach(b=>b.addEventListener("click",()=>openReader(parseInt(b.dataset.rchap,10))));
  }

  /* ---------------- 季节 ---------------- */
  function setSeason(key){
    if(!SEASONS[key]) return;
    state.season=key;
    saveHash();
    paintTheme();
    buildSeasonPills();
    paintSeasonal();
    paintAmbient();
    markAllDirty();
    updateTop();
    if(S.reader>=0) renderReaderCurrent({keepScroll:true});
    else renderActivePane();
    if(S.sheetOpen) closeSheet();
    mtoast(`已切到${SEASONS[key].name}季：配色与当季提示已更新`);
  }
  function openSeasonSheet(){
    const html=`<div class="grp">${Object.keys(SEASONS).map(k=>{
      const s=SEASONS[k];
      return `<button class="row" data-season-pick="${k}">
        <span class="ric ${k===seasonKey()?"accent":""}">${esc0(s.name)}</span>
        <span class="rt"><b>${esc0(s.title)}</b><span>${esc0(s.label)} · ${esc0(s.desc.slice(0,42))}…</span></span>
        <span class="rv">${k===seasonKey()?"当前":""}</span>
      </button>`;
    }).join("")}</div>`;
    openSheet("出发季节","配色、当季提示与打包清单会一起切换",html);
    sheetBody.querySelectorAll("[data-season-pick]").forEach(b=>b.addEventListener("click",()=>setSeason(b.dataset.seasonPick)));
  }

  /* ---------------- 页面切换与外壳 ---------------- */
  function updateTop(){
    const sub=$("#abSub"); if(sub) sub.textContent=`${totalDays()} 天 · ${countryCount()} 国 + 新疆`;
    const st=$("#seasonTxt"); if(st) st.textContent=seasonObj().name;
    const themeColor={spring:"#F1F7F3",summer:"#FCF2F1",autumn:"#F8F4EE",winter:"#F1F5FA"}[seasonKey()];
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta&&themeColor) meta.setAttribute("content",themeColor);
  }
  function markAllDirty(){
    Object.keys(S.dirty).forEach(k=>S.dirty[k]=true);
  }
  function renderActivePane(){
    const fn={home:renderHome,route:renderRoute,chapters:renderChapters,map:renderMap,budget:renderBudget}[S.tab];
    if(!fn) return;
    if(S.dirty[S.tab]!==false) fn();
    S.dirty[S.tab]=false;
  }
  function switchTab(tab){
    if(!panes[tab]) return;
    S.tab=tab;
    Object.keys(panes).forEach(k=>panes[k].classList.toggle("on",k===tab));
    $$(".tabbar .tab").forEach(b=>{
      const on=b.dataset.tab===tab;
      b.classList.toggle("on",on);
      b.setAttribute("aria-selected",on?"true":"false");
    });
    renderActivePane();
    updateTop();
  }
  function bindShell(){
    $$(".tabbar .tab").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.tab)));
    const sb=$("#searchBtn"); if(sb) sb.addEventListener("click",openSearch);
    const eb=$("#seasonBtn"); if(eb) eb.addEventListener("click",openSeasonSheet);
    const rb=$("#readerBack"); if(rb) rb.addEventListener("click",()=>closeReader(false));
    const rp=$("#readerPrev"); if(rp) rp.addEventListener("click",()=>{ if(S.reader>0) openReader(S.reader-1,{noHistory:true}); });
    const rn=$("#readerNext"); if(rn) rn.addEventListener("click",()=>{ if(S.reader<DEFS.length-1) openReader(S.reader+1,{noHistory:true}); });
    const rt=$("#readerToc"); if(rt) rt.addEventListener("click",()=>{ closeReader(false); switchTab("chapters"); });
    readerBody.addEventListener("scroll",updateReaderProgress,{passive:true});
    reader.addEventListener("click",readerActivate,true);
    const sc=$("#sheetScrim"); if(sc) sc.addEventListener("click",()=>closeSheet(false));
    const cl=$("#sheetClose"); if(cl) cl.addEventListener("click",()=>closeSheet(false));
    const sheet=$("#sheetWrap .sheet");
    let sy=0,sx=0;
    if(sheet){
      sheet.addEventListener("touchstart",e=>{ const t=e.touches[0]; sy=t.clientY; sx=t.clientX; },{passive:true});
      sheet.addEventListener("touchend",e=>{ const t=e.changedTouches[0]; if(!t) return; if(t.clientY-sy>96&&Math.abs(t.clientX-sx)<70&&sheetBody.scrollTop<=2) closeSheet(false); },{passive:true});
    }
    document.addEventListener("input",e=>{
      if(!e.target.closest("input[data-pack]")) return;
      const el=e.target,lb=el.closest(".chk"); if(lb) lb.classList.toggle("done",el.checked);
      const all=typeof packCheckedItems==="function"?packCheckedItems():[];
      const done=all.filter(x=>state.packChecked[x]).length;
      const pct=all.length?Math.round(done/all.length*100):0;
      const bar=readerBody.querySelector(".progress-line i"); if(bar) bar.style.width=pct+"%";
      const lab=readerBody.querySelector(".progress-line + div");
      if(lab) lab.innerHTML=`已备 <b style="color:var(--app-accent)">${done}</b> / ${all.length} 项（${pct}%）`;
    },true);
    document.addEventListener("change",e=>{
      if(!e.target.closest("input[data-pack]")) return;
      const el=e.target,k=el.dataset.k;
      if(el.checked) state.packChecked[k]=1; else delete state.packChecked[k];
    },true);
    document.addEventListener("keydown",e=>{
      if(e.key==="Escape"){
        if(S.sheetOpen){ e.preventDefault(); closeSheet(false); return; }
        if(S.reader>=0){ e.preventDefault(); closeReader(false); return; }
      }
      if(S.reader>=0&&e.key==="ArrowRight"){ e.preventDefault(); e.stopPropagation(); if(S.reader<DEFS.length-1) openReader(S.reader+1,{noHistory:true}); }
      if(S.reader>=0&&e.key==="ArrowLeft"){ e.preventDefault(); e.stopPropagation(); if(S.reader>0) openReader(S.reader-1,{noHistory:true}); }
    },true);
    window.addEventListener("popstate",()=>{
      if(S.reader>=0){ closeReader(true); return; }
      if(S.sheetOpen){ closeSheet(true); return; }
      S.layer=null;
    });
  }

  /* 原页面的按钮、加减天数和勾选城市可能走它自己的 refresh()；
     包一层，让任何旧逻辑触发后，手机 App 也一起更新。 */
  function wrapLegacyRefresh(){
    if(typeof window.refresh!=="function"||window.refresh.__mobileWrapped) return;
    const old=window.refresh;
    window.refresh=function(){
      const ret=old.apply(this,arguments);
      markAllDirty();
      updateTop();
      if(S.reader>=0) renderReaderCurrent({keepScroll:true});
      else renderActivePane();
      return ret;
    };
    window.refresh.__mobileWrapped=true;
  }

  markAllDirty();
  bindShell();
  wrapLegacyRefresh();
  updateTop();
  const startTab=new URLSearchParams(location.search).get("tab");
  switchTab(panes[startTab]?startTab:"home");
})();
