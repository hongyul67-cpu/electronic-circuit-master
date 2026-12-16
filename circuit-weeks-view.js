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
  function addRecap(anchor,questions,why) {
    const review=document.createElement('section');
    review.className='step-recap';
    const d=document.createElement('details');
    const hint=document.createElement('details');
    function node(tag,value) {
      const n=document.createElement(tag);
      n.textContent=value;
      return n;
    }
    d.append(node('summary','같이 복습하자'));
    for (const q of new Set(questions)) d.append(node('p', q));
    hint.append(node('summary','근거 보기'),node('p',why));
    d.append(hint);review.append(d);anchor.before(review);
  }
  const recapStyle=document.createElement('style');
  recapStyle.textContent='.step-recap{padding:10px 14px;margin:.8em 0;border-radius:12px;background:#f4fafa;color:#143742;border:1px solid #a0c6c8;text-align:left;overflow-wrap:anywhere}.step-recap summary{font-weight:750;line-height:1.65;cursor:pointer;padding:.55rem;color:#14545a}.step-recap details details{border-top:1px solid #a0c6c8}.step-recap p{font-size:1rem;color:#173c47;line-height:1.6}.step-recap summary:focus-visible{outline:2px solid #087d84}';
  document.head.append(recapStyle);
  const recapAnswers={"component-map.html": ["왼쪽부터 저항, 콘덴서, 발광 다이오드입니다. 세 번째 기호의 막대가 캐소드(K) 쪽입니다. 바깥 화살표 두 개는 빛이 나간다는 뜻입니다.", "방향 칸에는 ‘없음’이라고 씁니다. 이 그림의 전구는 원 안에 X가 있는 필라멘트 전구로, 두 단자를 바꾸어도 빛을 냅니다.", "R1과 R2가 만나는 곳은 n입니다. 전지와 R1 사이는 m, R2와 전지 사이는 0입니다. 도선이 꺾인 곳을 따로 세지 않아 모두 세 노드입니다.", "m에는 전지의 양극과 R1, n에는 R1과 R2, 0에는 R2와 전지의 음극이 만납니다. 이 모형에서는 각 노드에 두 부품이 연결됩니다.", "저항 자리가 비면 길이 끊긴 상태입니다. 다이오드의 방향이 반대인 모형은 길이 이어져도 역방향이라 빛이 나지 않습니다. 빈틈과 단자 방향을 따로 봅니다.", "빈틈이 있는 모형에서는 전류가 0입니다. 전선으로 이어진 모형은 전류를 제한하던 저항이 빠져 과전류가 생길 수 있습니다. 같은 설명으로 두 모형을 묶을 수 없습니다.", "켜진 발광 다이오드에 2 V가 걸린다는 조건을 써야 합니다. 저항 양단은 9 − 2 = 7 V이므로 전류는 7 ÷ 700 = 0.01 A, 곧 10 mA입니다.", "먼저 그림의 도선에 빈틈이 있는지 짚습니다. 이어져 있다면 양극 쪽에서 다이오드의 막대가 있는 K에 먼저 닿는지 봅니다. K에 먼저 닿으면 역방향입니다.", "A입니다. 그림에서 아래쪽 긴 선이 양극입니다. 전구를 지나 막대 반대편인 A에 먼저 닿으므로 순방향으로 읽습니다.", "다른 조건을 고정하면 표시등 쪽에서는 전류가 줄고, 충전 쪽에서는 같은 전압에 이르기까지 더 오래 걸립니다. 저항의 역할을 주변 부품과 함께 읽습니다.", "그림을 돌리면 위쪽이 달라집니다. ‘전구는 b와 0 사이’라고 두 노드를 쓰면 그림의 방향이 바뀌어도 같은 연결을 찾을 수 있습니다."], "output-predict.html": ["IN과 0 사이의 전압입니다. (IN − OUT) + (OUT − 0)에서 OUT 항이 서로 지워져 IN − 0이 남습니다.", "이상적인 전압계에서 크기는 같고 부호가 바뀝니다. OUT − 0이 3.0 V라면 0 − OUT은 −3.0 V입니다.", "출력도 두 배가 됩니다. 두 저항이 같으면 이 모형의 출력은 입력의 절반입니다. 예를 들어 입력이 4 V에서 8 V로 바뀌면 출력은 2 V에서 4 V로 바뀝니다.", "같은 저항 R과 같은 측정 위치를 유지합니다. 입력만 3 V에서 6 V로 바꿔야 전류 변화가 입력 때문인지 비교할 수 있습니다.", "저항이 여전히 1 kΩ인지, 입력이 6 V인지, 같은 곳의 전류를 mA로 읽었는지 먼저 봅니다. 같은 조건에서 기대하는 값은 6 mA입니다.", "두 배입니다. R1과 R2가 같을 때 출력이 입력의 절반이라는 비율은 변하지 않습니다. 입력이 2배이면 그 절반인 출력도 전보다 2배입니다.", "3 kΩ은 저항 한 개의 값입니다. 직렬인 두 저항의 합은 6 kΩ이므로 6 V ÷ 6 kΩ = 1 mA입니다. R2에 걸리는 3 V로 검산합니다.", "양의 입력이 일정할 때 출력이 작아집니다. 부하가 없는 분압 모형의 출력은 입력에 R2가 전체 저항에서 차지하는 비율을 곱한 값입니다.", "양의 입력이 같을 때 R2의 몫이 줄어들면 출력도 작아집니다. 예를 들어 10 V에서 몫이 1/2에서 1/5로 바뀌면 출력은 5 V에서 2 V로 줄어듭니다.", "8 V입니다. 자리를 바꾸면 아래쪽은 4 kΩ이고 전체는 그대로 5 kΩ입니다. 10 V × 4/5로 구하고 2 mA × 4 kΩ으로 확인합니다.", "0 쪽에서 출발합니다. IN이 −2 V라면 0 쪽이 2 V 높습니다. 저항을 지나 먼저 만나는 단자가 A인지 K인지 확인합니다.", "가의 출력은 0 V입니다. 0 쪽에서 저항을 지나 K를 먼저 만나 역방향이 됩니다. 이상 모형에서는 전류가 0이므로 저항 양단 전압도 0입니다.", "그래프 가로축의 초(s)를 씁니다. 예를 들어 0 s에서 0 V, 1 s에서 약 6.3 V로 시간과 전압을 짝지어 기록합니다.", "초(s)입니다. 0 s와 1 s의 전압을 비교하고, 같은 간격인 4 s와 5 s의 증가폭도 봅니다. 뒤로 갈수록 같은 시간 동안 오른 전압이 작습니다.", "약 63%입니다. 1 s에서 읽은 약 6.3 V를 입력 10 V로 나눈 뒤 100을 곱합니다."], "circuit-revision.html": ["같은 기록으로 볼 수 없습니다. OUT만으로는 어느 점과 비교한 값인지 알 수 없습니다. OUT−0은 기준점이 0임을 밝힌 기록입니다.", "빠진 항목을 나중에 확인하기 위해서입니다. M2에는 기준점, M3에는 단위가 없습니다. 제외한 이유를 남겨야 보완한 뒤 비교할 수 있습니다.", "입력 전압이 바뀌었는지, 분압 비율이 바뀌었는지 구분할 단서를 잃습니다. 같은 출력이라도 두 조건은 다를 수 있습니다.", "입력값과 저항 비율의 조합을 잃습니다. 예를 들어 5 V의 절반과 10 V의 1/4은 모두 2.5 V라 출력만으로는 구별할 수 없습니다.", "IN−0을 비교합니다. 출력은 모두 2.5 V이지만 입력은 가에서 5 V, 나에서 10 V로 다르게 예상합니다.", "두 가설을 모두 보류합니다. 위치와 기준점, 단위를 먼저 확인하고 관찰 결과를 설명할 다른 가설을 세워 예측값과 대조합니다.", "어느 두 점을 어떤 단위로 비교했는지와 각 가설의 예측값입니다. IN−0의 10.0 V는 가의 5 V와 다르고 나의 10 V와 맞지만, 저항비는 추가 확인이 필요합니다.", "같은 기준점에서 전압을 읽은 값은 관찰입니다. 입력이 낮아져서 그 결과가 나왔다는 부분은 추정입니다. 이전 입력과 현재 입력도 대조해야 합니다.", "저항값 자료를 확인해 R2 ÷ (R1 + R2)가 1/4인지 대조합니다. 2.5 V ÷ 10.0 V는 1/4이지만 그 자체가 두 저항의 실측값은 아닙니다.", "결정할 수 없습니다. R1과 R2가 3 kΩ과 1 kΩ인 경우와 6 kΩ과 2 kΩ인 경우 모두 R2의 몫이 1/4입니다.", "이상적인 분압 모형에서 알 수 있는 것은 R1과 R2의 비가 3 대 1이라는 점입니다. 둘을 같은 배수로 늘려도 비율이 같아 개별 값은 정해지지 않습니다.", "‘R1과 R2의 실제 저항값은 각각 얼마인가?’가 남습니다. G1의 3/4과 G2의 6/8은 같은 비율을 보이지만 개별 저항값을 알려 주지 않습니다.", "현재 기록만으로는 ‘R1이 실제로 2 kΩ인가?’라는 남은 질문으로 씁니다. 전압 비율만으로 특정 저항값을 관찰한 사실처럼 적을 수 없습니다.", "각 저항의 개별 측정값을 확인합니다. R1과 R2의 값을 각각 기록하고 비가 1 대 3인지 비교해야 전압만으로 세운 추정을 검토할 수 있습니다."]};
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
    const previous=slides.querySelector('.step-recap');
    if(previous)previous.remove();
    el('ask').hidden=true;
    addRecap(strip,[el('ask').textContent],recapAnswers[file][current]);
    const instructions={"component-map.html":["왼쪽부터 모양과 화살표를 관찰합니다.","유리 속 필라멘트가 있는 전구입니다.","전지와 R1, R2를 잇는 선을 살펴보세요.","전지의 양극에서 시작해 m, n, 0에 연결된 부품을 각각 찾습니다.","두 모형 모두 표시등이 꺼졌습니다. 빈틈과 다이오드 방향을 비교합니다.","한 모형은 저항 자리가 비었고 다른 모형은 도선으로 이어져 있습니다. 그림만 비교합니다.","전지 9 V, 저항 700 Ω입니다. 켜진 발광 다이오드에는 2 V가 걸립니다.","양극부터 가는 길과 막대의 위치를 비교합니다.","긴 전지 기호가 양극입니다. 양극에서 전구를 지나며 방향을 확인합니다.","표시등과 충전 모형에서 저항만 키웁니다.","스위치와 전구의 연결 위치를 구분합니다."],"output-predict.html":["전압마다 어느 두 점을 사용했는지 표시합니다.","빨강은 OUT, 검정은 0입니다. 기록은 3.0 V입니다.","부하가 없는 분압 모형에서 R1과 R2는 같습니다.","입력을 3 V에서 6 V로 바꾸는 모형입니다.","1 kΩ 모형의 3 V와 6 V 기록입니다. 수치와 단위를 확인하세요.","R1과 R2가 같고 OUT−0이 출력입니다.","각 저항은 3 kΩ이고 입력은 6 V입니다.","부하가 없고 입력은 일정한 양의 전압입니다.","저항의 합과 양의 입력은 일정합니다.","입력은 10 V이고 위쪽 4 kΩ과 아래쪽 1 kΩ의 위치를 바꿉니다.","입력이 음수이고 이상 다이오드를 사용합니다.","나는 −2 V 입력에서의 관찰입니다. 가는 나와 다이오드 방향이 반대입니다.","방전된 콘덴서에 10 V의 일정한 입력을 가한 그래프입니다.","가로축과 세로축의 단위를 확인하고 간격이 같은 두 구간을 비교합니다.","1 s에서 약 6.3 V이며 입력은 10 V입니다."],"circuit-revision.html":["기록 ㉠은 OUT 2.40 V, ㉡은 OUT−0 2.40 V입니다.","M1, M2, M3의 위치와 단위를 비교합니다.","같은 출력을 내는 두 모형에서 입력과 저항 비율을 비교합니다.","출력이 같은 서로 다른 두 가설을 비교합니다.","출력은 2.5 V입니다. 가는 입력 5 V, 나는 입력 10 V와 저항비 3 대 1을 가정합니다.","가설마다 예측한 값과 관찰값을 비교해 보세요.","IN−0은 10.0 V입니다. 가와 나의 예측은 각각 5 V와 10 V입니다.","짝은 ‘입력이 낮아져서 출력이 낮다’고 기록했습니다.","IN−0은 10.0 V, OUT−0은 2.5 V입니다. ‘R2의 몫이 1/4로 보인다’는 추정입니다.","R2의 몫이 1/4인 이상 분압 모형입니다.","출력 ÷ 입력이 1/4인 두 회로에서 각각의 저항값은 표시되지 않았습니다.","G1은 4 V에서 3 V, G2는 8 V에서 6 V입니다. ‘출력은 입력의 3/4이다’라는 초안을 읽습니다.","전압 기록만 있는 해석서의 세 칸은 관찰 사실, 추정, 남은 질문입니다.","G1과 G2에서 출력은 입력의 3/4입니다. R1과 R2의 비가 1 대 3이라는 추정입니다."]};
    const clue=document.createElement('p');
    clue.className='recap-source';
    clue.textContent=instructions[file][current];
    const copy=visual.cloneNode(true);
    if(m===1 || (m===2 && part===7))copy.querySelectorAll('table').forEach(el=>el.remove());
    if(m===3 && [2,7,9,14].includes(part)){
      copy.querySelectorAll('table tr td:last-child').forEach(el=>{el.textContent='________';});
    }
    copy.querySelectorAll('.wk-ex').forEach(el=>el.remove());
    window.SlideActivity.mount({
      key:'electronics/'+file+'/'+head.textContent,current:true,url:address.href,
      title:head.textContent,source:[clue,copy],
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
