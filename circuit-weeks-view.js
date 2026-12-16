'use strict';
/* 주차 슬라이드(설명·시범)와 주차 확인 연습을 수업 화면에 잇는다. circuit-weeks.js 다음, circuit-lesson.js 앞에 둔다.
   - 기존 장(「7~8주 · …」) 바로 뒤에 그 주들의 설명·시범 장을 끼운다 → 이동 띠의 ?w=N 이 「N주」 장을 찾는다.
   - 주차 장에서는 기존 그림 대신 그 주의 그림·표를 보여 주고, 아래에 그 주 유인물·연습·보충지·파일 과제 단추를 둔다.
   - #practice 에 주마다 두 문항. 한 번 고르면 바로 채점하고 다시 고를 수 없다. */
(() => {
  const L = window.electronicsLesson, W = window.electronicsWeeks;
  if (!L || !W) return;
  const MOD = {'component-map.html': [1, 1, 5], 'output-predict.html': [2, 6, 11], 'circuit-revision.html': [3, 12, 17]}[location.pathname.split('/').pop()];
  if (!MOD) return;
  const [m, a, b] = MOD, weeks = [];
  for (let w = a; w <= b; w++) weeks.push(w);
  const pad = w => String(w).padStart(2, '0');
  // 11주 도입은 기존 13장 주소를 보존하고, 주차 링크는 그래프를 읽는 14장부터 연다.
  const intro='도입 · 시간에 따라 바뀌는 출력';
  const range = t => { if(t===intro) return [11,11]; const r = t.match(/^(\d+)(?:\s*~\s*(\d+))?주/); return r ? [+r[1], +(r[2] || r[1])] : null; };

  const extra = new Map(), deck = [], placed = new Set();
  const put = w => { if (placed.has(w) || !W.slides[w]) return; placed.add(w); for (const x of W.slides[w]) { deck.push([x.h, x.t, x.a]); extra.set(x.h, x); } };
  for (const s of L.deck) {      // 같은 제목의 주차 장이 있으면 그림·표가 있는 주차 장으로 바꾼다
    const r = range(s[0]), same = r && weeks.some(w => w >= r[0] && w <= r[1] && (W.slides[w] || []).some(x => x.h === s[0]));
    if (s[0]==='11주 · 시간에 따라 바뀌는 출력' && W.slides[11]) {
      deck.push([intro,s[1],s[2]]);
      extra.set(intro,W.slides[11][0]);
    } else if (!same) deck.push(s);
    if (r) for (let w = r[0]; w <= r[1]; w++) put(w);
  }
  weeks.forEach(put);
  L.deck.splice(0, L.deck.length, ...deck);

  const el = id => document.getElementById(id);
  const slides = el('slides'), head = el('heading'), still = slides.querySelector('figure');
  const box = document.createElement('div'); box.className = 'wk-fig'; box.hidden = true; still.after(box);
  const strip = document.createElement('nav'); strip.className = 'wk-links'; strip.setAttribute('aria-label', '이번 주 자료'); slides.append(strip);

  /* 주차 확인 연습 */
  const sec = document.createElement('section'); sec.id = 'practice';
  sec.innerHTML = '<h2>주차별 확인 연습</h2><p class="note">주마다 두 문항입니다. 한 번 고르면 바로 채점되고 다시 고를 수 없습니다. 틀린 문항은 해설을 읽고 그 주 유인물로 돌아가세요.</p><div class="wk-list"></div>';
  const list = sec.querySelector('.wk-list'), groups = {};
  for (const w of weeks) {
    const g = document.createElement('div'); g.className = 'wk-q'; groups[w] = g;
    const h = document.createElement('h3'); h.textContent = w + '주 확인 연습'; g.append(h);
    const go = document.createElement('p'); go.className = 'note';
    go.innerHTML = `<a href="handout/w${pad(w)}.html">${w}주 유인물</a> · <a href="handout/m${m}-plus.html">보충지 ${m}</a>`; g.append(go);
    (W.practice[w] || []).forEach((p, i) => {
      const item = document.createElement('div'); item.className = 'quick';
      const q = document.createElement('p'); const qb = document.createElement('b'); qb.textContent = (i + 1) + '. ' + p.q; q.append(qb); item.append(q);
      if (p.f) { const f = document.createElement('div'); f.className = 'wk-fig'; f.innerHTML = p.f; item.append(f); }
      const row = document.createElement('div'); row.className = 'row'; item.append(row);
      const out = document.createElement('p'); out.setAttribute('role', 'status');
      p.o.forEach((o, k) => {
        const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = o;
        btn.onclick = () => {
          row.querySelectorAll('button').forEach((x, j) => { x.disabled = true; if (j === p.k) x.classList.add('ok'); });
          if (k !== p.k) btn.classList.add('no');
          out.textContent = (k === p.k ? '맞았습니다. ' : '아쉬워요. 정답은 「' + p.o[p.k] + '」. ') + p.why;
        };
        row.append(btn);
      });
      item.append(out); g.append(item);
    });
    list.append(g);
  }
  el('worksheet').before(sec);
  const nav = document.querySelector('header nav');
  if (nav) {
    const pr = document.createElement('a'); pr.href = '#practice'; pr.textContent = '주차 확인 연습'; nav.append(pr);
    const hw = document.createElement('p'); hw.className = 'note wk-sheets';
    hw.innerHTML = '주차 유인물(A4) ' + weeks.map(w => `<a href="handout/w${pad(w)}.html">${w}주</a>`).join(' · ') + ` · <a href="handout/m${m}-plus.html">보충지 ${m}</a>`;
    nav.after(hw);
  }

  function setWeek(w) {
    strip.innerHTML = `<a href="handout/w${pad(w)}.html">${w}주 유인물</a><a href="#practice">${w}주 확인 연습</a><a href="handout/m${m}-plus.html">보충지 ${m}</a><a href="#assignment">파일 과제</a>`;
    for (const k in groups) groups[k].classList.toggle('now', +k === w);
    if (groups[w] && list.firstElementChild !== groups[w]) list.prepend(groups[w]);
  }
  function sync() {
    const t = head.textContent, x = extra.get(t);
    still.hidden = !!x; box.hidden = !x; box.innerHTML = x ? (x.f || '') + (x.x || '') : '';
    const r = range(t); if (r) setWeek(Math.min(Math.max(r[0], a), b));
    mountActivity();
  }
  let activityReady=false;
  function mountActivity(){
    if (!activityReady || !slides.isConnected) return;
    const current=deck.findIndex(row=>row[0]===head.textContent);
    if (current<0) return;
    const old=slides.querySelector('.slide-activity-nav');
    if (old) old.remove();
    const part=current+1, week=(range(head.textContent)||[a])[0];
    const address=new URL(location.href);
    address.searchParams.delete('w');address.searchParams.delete('activity');
    address.searchParams.set('part',String(part));address.hash='slides';
    const file=location.pathname.split('/').pop();
    const makeLink=(label,path)=>({label,url:new URL(path,location.href).href});
    const visual=extra.has(head.textContent)?box:still;
    window.SlideActivity.mount({
      key:'electronics/'+file+'/'+head.textContent,current:true,url:address.href,
      title:head.textContent,source:[slides.querySelector('.slide'),visual],
      questions:[el('ask').textContent,'짝은 같은 그림의 부품 기호·노드·단위 중 답의 근거가 된 곳을 가리키고 그 뜻을 적으세요.'],
      items:[
        {label:'단원 보충',note:['기호의 양 끝이 어느 노드에 연결되는지 먼저 짚고 전류가 흐를 길을 설명한다.','출력 전압을 읽기 전에 측정 위치와 기준점을 짚고 비교할 한 가지 입력만 바꾼다.','원래 예상과 관찰을 나란히 놓고 측정 위치·단위·시각이 맞는 근거로만 설명을 고친다.'][m-1]},
        makeLink('같은 모듈 보충 유인물','handout/m'+m+'-plus.html'),
        makeLink('다음 적용 · '+week+'주 짝 실습','handout/class-w'+pad(week)+'.html#practice')
      ],anchor:strip,where:'beforebegin'
    });
  }
  function startActivity(){
    const requested=Number(new URLSearchParams(location.search).get('part'));
    if (Number.isInteger(requested)&&requested>=1&&requested<=deck.length) {
      slide=requested-1;drawSlide();
    }
    activityReady=true;sync();
  }
  const script=document.createElement('script');
  script.src=location.protocol==='file:'?'../links/slide-activity.js':'https://hongyul67-cpu.github.io/links/slide-activity.js';
  script.onload=()=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',startActivity,{once:true}):startActivity();
  document.head.append(script);
  new MutationObserver(sync).observe(head, {childList: true, characterData: true, subtree: true});
  const qw = parseInt(new URLSearchParams(location.search).get('w'), 10);
  setWeek(qw >= a && qw <= b ? qw : a);
})();
