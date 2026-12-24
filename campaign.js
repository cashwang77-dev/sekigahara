/* ================= v17 戰國戰役集：川中島・長篠・大坂夏之陣 =================
   關卡編輯格式：一場戰役＝一個 BATTLE_DEF 物件，丟進 addBattle() 就會出現在標題畫面。
   map   14 行 × 20 字的地形圖（p 平地 h 丘陵 m 山地 f 森林 v 村落 c 城郭 w 水域）；rivers／roads 是格子座標的連線
   U     部隊：[id,名,簡稱,'E'|'W',兵力,攻,防,機動,鐵砲射程,c,r,{cmd,role,fort,hid,trait,arr:第幾回合才到,crest,duel:[武力,招式],line:[台詞],fall:潰走時的話}]
   sides 兩邊各一個劇本：{mode,side,last,plan,intro,rule,steps,logs,tip,grade,hist,rankTxt,evq}
   sk    絕技；act 是動手小關卡的名字（mitachi／volley／charge），成績放在 state.act（0～3）
   E 方固定先動、畫成藍色；W 方是紅色。 */
(() => {
const EN = LANG === 'en', t = (z, e) => EN ? (typeof e === 'string' ? e.replace(/’/g, "'") : e) : z;
const N = n => Math.round(n).toLocaleString();
const row = (r, a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, r]), col = (c, a, b) => Array.from({ length: b - a + 1 }, (_, i) => [c, a + i]);
const LV = {}, CAMP = [];                       // LV[mode]＝所屬戰役；CAMP＝標題順序
const L = () => state && LV[state.mode];
const alive = id => { const u = U(id); return !!u && u.state === 'active'; };
const hurt = (by, e, k, m, txt) => { const d = Math.round(e.troops * k); e.troops -= d; e.morale -= m; state.kills[by] += d; if (!AUTO) fxText(e, (txt ? txt + ' ' : '') + '-' + N(d), '#b3241a'); return d; };
const cheer = (u, n) => { u.morale = Math.min(100, u.morale + n); };
const tell = (msg, side, who) => { log(msg, 'k ' + (side || '').toLowerCase()); if (!AUTO) herald(msg, side || '', who || t('物見', 'Scout')); };
const sc = () => state.act == null ? 2 : state.act;

function addBattle(B) {
  const set = {}; B.map.forEach((ln, r) => [...ln].forEach((ch, c) => { if (ch !== 'p') (set[ch] = set[ch] || []).push([c, r]); }));
  MAPS[B.id] = { set, rivers: B.rivers || [], roads: B.roads || [], labels: B.labels };
  B.U.forEach(d => { const x = d[11] || {}; if (x.crest) B._cr = Object.assign(B._cr || {}, { [d[0]]: x.crest }); });
  B.sides.forEach((S, i) => { LV[S.mode] = B; Object.assign(S, { map: B.id, U: B.U, title: S.title || B.title, sub: B.sub, other: (B.sides[1 - i] || {}).mode, goal: B.goal || null }); SCN[S.mode] = S; });
  CAMP.push(B);
}

/* ---------- 家紋 ---------- */
{ const _cr = crest; crest = function (kind, ch, size = 56, col = '#2a2118', bg = '#f6f0e1') {
  let g = '';
  if (kind === 'takeda') g = [[0, -21], [-21, 0], [21, 0], [0, 21]].map(([x, y]) => `<path d="M${x} ${y - 18}L${x + 18} ${y}L${x} ${y + 18}L${x - 18} ${y}Z" fill="${col}"/>`).join('');
  else if (kind === 'uesugi') g = `<text y="21" font-size="60" font-weight="900" fill="${col}" text-anchor="middle" font-family="Noto Serif TC,serif">毘</text>`;
  else if (kind === 'mokko') g = [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-25" rx="16" ry="15" fill="none" stroke="${col}" stroke-width="7" transform="rotate(${a})"/>`).join('') + `<circle r="10" fill="${col}"/>`;
  else if (kind === 'kiri') g = `<path d="M0 34C-9 20 -9 8 0 -2C9 8 9 20 0 34Z" fill="${col}"/><path d="M-6 22C-30 30 -40 12 -34 0C-20 -4 -8 4 -6 22Z M6 22C30 30 40 12 34 0C20 -4 8 4 6 22Z" fill="${col}"/>` + [[0, -14], [0, -25], [0, -36], [-18, -10], [-18, -21], [18, -10], [18, -21]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" fill="${col}"/>`).join('');
  else return _cr(kind, ch, size, col, bg);
  return `<svg viewBox="-50 -50 100 100" width="${size}" height="${size}" style="flex:none"><circle r="49" fill="${bg}"/>${g}</svg>`; }; }

/* ---------- 川中島 ---------- */
addBattle({
  id: 'kawa', title: t('第四次川中島之戰', 'Fourth Battle of Kawanakajima'), sub: t('永祿四年九月十日・八幡原', '1561 ・ Hachimanbara plain'), place: t('川中島', 'Kawanakajima'), wx: t('霧散・晴', 'Clear'),
  E: t('上杉軍', 'Uesugi'), W: t('武田軍', 'Takeda'), sE: t('上', 'U'), sW: t('武', 'T'), fog: 1,
  gen: { E: [t('毘沙門天保佑！', 'Bishamonten guide us!'), t('衝啊！', 'Charge!'), t('直取信玄本陣！', 'Straight to Shingen!')], W: [t('不動如山！', 'Unmoved as the mountain!'), t('撐到別働隊回來！', 'Hold for the detachment!'), t('擋住他們！', 'Stop them!')] },
  map: ['mmmpppppppppppphhmmm', 'mmppppppppppppppphmm', 'mhpppppppppppppppphh', 'hpppppfppppppppppppp', 'hppppffppppppvpppppp', 'hpppppppppphpppppppf', 'ppppppppppphhpppppff', 'ppvppppppppppppppppp', 'ppppppppppppppppvppp',
        'pppppppppppppppppppp', 'pppppppppppppppppppp', 'hhpphppphhfpppcchhmm', 'mhhmmmpphmmfppcphmmm', 'mmmmmmmpmmmmhhhmmmmm'],
  rivers: [[...row(3, 0, 1), ...row(2, 2, 13), [13, 1], ...row(1, 14, 19)], [[0, 11], [1, 11], [2, 11], ...row(10, 3, 8), ...row(9, 8, 13), ...row(8, 14, 19)]],
  roads: [[[7, 13], [7, 12], [6, 11], [6, 10], [5, 9], [6, 8], [6, 7], [7, 6], [8, 6], [9, 6], [10, 5], [11, 4], [12, 4], [13, 4]], [[14, 11], [14, 10], [13, 9], [13, 8], [12, 7], [12, 6], [12, 5]]],
  labels: [[t('八幡原', 'Hachimanbara'), 9.5, 7.2, 1], [t('妻女山', 'Mt. Saijo'), 4, 12.4, 1], [t('海津城', 'Kaizu Castle'), 15, 12, 1], [t('千曲川', 'Chikuma River'), 10.6, 9.3, 0], [t('犀川', 'Sai River'), 8, 1.9, 0], [t('雨宮渡', 'Amenomiya Ford'), 4.4, 10, 0], [t('廣瀨渡', 'Hirose Ford'), 14.6, 9.2, 0]],
  U: [['kenshin', t('上杉謙信', 'Uesugi Kenshin'), t('謙', 'Ke'), 'E', 3600, 1.45, 1.1, 4, 1, 4, 6, { cmd: 1, role: 'adv', crest: 'uesugi', duel: [97, 'a'], line: [t('運在天，鎧在胸！', 'Fate is in heaven, armor on the breast!'), t('信玄在哪裡！', 'Where is Shingen!')], trait: t('越後之龍。昨夜趁黑渡過千曲川，天一亮就出現在信玄面前。絕技「車懸」讓周圍的隊伍輪番衝擊。', 'The Dragon of Echigo. He crossed the Chikuma by night and stood before Shingen at dawn.') }],
      ['kakizaki', t('柿崎景家', 'Kakizaki Kageie'), t('柿', 'Ka'), 'E', 2400, 1.35, 1.0, 4, 1, 7, 5, { crest: 'uesugi', duel: [90, 'a'], trait: t('上杉軍的先鋒，衝起來誰也攔不住。', 'The Uesugi vanguard. Nobody stops his charge.') }],
      ['shibata', t('新發田重家', 'Shibata Shigeie'), t('新', 'Sh'), 'E', 1700, 1.15, 1.0, 3, 1, 7, 7, {}],
      ['irobe', t('色部勝長', 'Irobe Katsunaga'), t('色', 'Ir'), 'E', 1700, 1.1, 1.05, 3, 1, 6, 4, {}],
      ['murakami', t('村上義清', 'Murakami Yoshikiyo'), t('村', 'Mu'), 'E', 1400, 1.2, 1.0, 3, 1, 5, 7, { trait: t('北信濃的舊主，被信玄奪走領地後投靠謙信。', 'Lost his lands to Shingen and took refuge with Kenshin.') }],
      ['amakasu', t('甘粕景持', 'Amakasu Kagemochi'), t('甘', 'Am'), 'E', 1400, 1.0, 1.35, 3, 2, 7, 9, { role: 'hold', crest: 'uesugi', trait: t('守在千曲川渡口，擋住趕回來的武田別働隊。', 'Guards the ford against the returning Takeda detachment.') }],
      ['shingen', t('武田信玄', 'Takeda Shingen'), t('信', 'Sg'), 'W', 3000, 1.05, 1.35, 2, 1, 12, 6, { cmd: 1, role: 'hold', crest: 'takeda', duel: [82, 'd'], line: [t('慌什麼。坐著打。', 'Why panic? We fight sitting down.'), t('別働隊就快到了！', 'The detachment is close!')], trait: t('甲斐之虎。把一萬兩千人派去妻女山，本陣只剩八千。', 'The Tiger of Kai. He sent 12,000 men to Mt. Saijo and kept only 8,000.') }],
      ['tenkyu', t('武田信繁', 'Takeda Nobushige'), t('典', 'Nb'), 'W', 1800, 1.15, 1.2, 3, 1, 10, 6, { role: 'leash', crest: 'takeda', duel: [84, 'd'], fall: t('武田信繁戰死。信玄抱著弟弟的遺體，很久沒有說話。', 'Takeda Nobushige is dead. Shingen holds his brother and says nothing for a long time.'), trait: t('信玄的弟弟，人稱「典廄」。', "Shingen's younger brother.") }],
      ['kansuke', t('山本勘助', 'Yamamoto Kansuke'), t('勘', 'Ks'), 'W', 1400, 1.2, 1.0, 3, 1, 10, 4, { role: 'leash', duel: [80, 'f'], line: [t('是我的計策害了大家。', 'My plan brought us to this.')], fall: t('山本勘助單騎衝進敵陣，再也沒有回來。', 'Yamamoto Kansuke rides alone into the enemy and does not return.'), trait: t('「啄木鳥戰法」就是他提的。瞎了一隻眼、瘸了一條腿的軍師。', 'The one-eyed, lame strategist who proposed the Woodpecker plan.') }],
      ['yamagata', t('飯富昌景', 'Obu Masakage'), t('昌', 'Mk'), 'W', 1600, 1.3, 1.05, 4, 1, 11, 7, { role: 'leash', crest: 'takeda', duel: [89, 'a'], trait: t('後來的山縣昌景。率領赤備騎馬隊。', 'Later known as Yamagata Masakage. Leads the red-armored cavalry.') }],
      ['yoshinobu', t('武田義信', 'Takeda Yoshinobu'), t('義', 'Yn'), 'W', 1400, 1.05, 1.0, 3, 1, 12, 4, { role: 'leash', crest: 'takeda' }],
      ['morozumi', t('諸角虎定', 'Morozumi Torasada'), t('諸', 'Mz'), 'W', 1100, .95, 1.05, 3, 1, 11, 8, { role: 'leash', trait: t('八十歲的老將。', 'An eighty-year-old veteran.') }],
      ['kosaka', t('高坂昌信', 'Kosaka Masanobu'), t('高', 'Ko'), 'W', 3400, 1.15, 1.1, 4, 1, 6, 11, { arr: 5, duel: [83, 'f'] }],
      ['baba', t('馬場信春', 'Baba Nobuharu'), t('馬', 'Ba'), 'W', 3400, 1.2, 1.1, 4, 1, 7, 12, { arr: 5, duel: [88, 'a'] }],
      ['yukitaka', t('真田幸隆', 'Sanada Yukitaka'), t('幸', 'Yk'), 'W', 2200, 1.15, 1.05, 3, 1, 13, 10, { arr: 6, crest: 'sanada' }]],
  arrive: (w, u) => tell(t(`${u.name}從妻女山趕回來了！${u.troops.toLocaleString()}人殺到千曲川邊！`, `${u.name} is back from Mt. Saijo with ${N(u.troops)} men!`), 'W'),
  sk: {
    kenshin: { n: t('車懸', 'Wheeling Assault'), d: t('3 格內友軍和自己攻擊 +25%、士氣 +10；已經動過的友軍可以再打一次。', 'Allies within 3 and Kenshin: attack +25%, morale +10. Allies that already acted may attack again.'), ai: u => state.turn >= 2 && allies(u, 3).filter(a => adjFoes(a, 1).length).length >= 2, run: u => { [u, ...allies(u, 3)].forEach(a => { cheer(a, 10); buff(a, { atk: 1.25 }, 0); if (a !== u) a.attacked = false; }); return t('一隊退、一隊進，像車輪一樣輾過去！', 'One company in, one company out — roll over them like a wheel!'); } },
    shingen: { n: t('不動如山', 'Unmoved as the Mountain'), d: t('4 格內友軍和自己防禦 +30%、士氣 +12，持續到下回合。', 'Allies within 4 and Shingen: defense +30%, morale +12 until next turn.'), ai: u => adjFoes(u, 2).length >= 2, run: u => { [u, ...allies(u, 4)].forEach(a => { cheer(a, 12); buff(a, { df: 1.3 }, 1); }); return t('風林火山的旗，一面都不准倒。', 'Not one of the Furinkazan banners falls today.'); } },
    kakizaki: { n: t('越後先陣', 'Echigo Vanguard'), d: t('本回合攻擊 +35%、機動 +1。', 'This turn: attack +35%, movement +1.'), ai: u => targets(u).length > 0, run: u => { buff(u, { atk: 1.35, mov: 1 }, 0); return t('第一槍是我的！', 'First spear is mine!'); } },
    kansuke: { n: t('謝罪突擊', 'Atonement'), d: t('本回合攻擊 +60%、士氣打擊 +50%，但自己也會折損 10% 兵力。', 'This turn: attack +60%, morale damage +50%, but loses 10% of his own men.'), ai: u => targets(u).length > 0 && state.turn >= 3, run: u => { u.troops = Math.round(u.troops * .9); buff(u, { atk: 1.6, mor: 1.5 }, 0); return t('御館樣，勘助先走一步。', 'My lord, Kansuke goes on ahead.'); } },
    yamagata: { n: t('赤備', 'Red Cavalry'), d: t('本回合攻擊 +35%、機動 +2。', 'This turn: attack +35%, movement +2.'), ai: u => adjFoes(u, 4).length > 0, run: u => { buff(u, { atk: 1.35, mov: 2 }, 0); return t('赤備，跟上！', 'Red cavalry, on me!'); } }
  },
  sides: [
    { mode: 'kawa', side: 'E', last: 8, name: t('上杉軍', 'Uesugi'), face: 'kenshin', mvp: t('上杉謙信', 'Uesugi Kenshin'), boss: 'shingen', scene: 'kawa', plan: { E: 'push', W: 'hold' }, goalTxt: t('8 回合內擊潰武田信玄', 'Rout Takeda Shingen within 8 turns'),
      intro: t('<p>信玄派一萬兩千人摸黑去妻女山，要把你從山上趕下來。你看見海津城的炊煙比平常多，<b>連夜渡過了千曲川</b>。</p><p>天亮，霧散。信玄的本陣就在眼前，只有八千人。</p>', '<p>Shingen sent 12,000 men by night to flush you off Mt. Saijo. You noticed too much cooking smoke over Kaizu Castle and <b>crossed the Chikuma in the dark</b>.</p><p>Dawn. The fog lifts. Shingen’s camp is right in front of you, with only 8,000 men.</p>'),
      rule: t('8 回合內擊潰<b>武田信玄</b>。第 5 回合起，武田的別働隊會從南邊殺回來。', 'Rout <b>Takeda Shingen</b> within 8 turns. From turn 5 the Takeda detachment returns from the south.'),
      steps: [t('往右邊推進，目標是金框的<b>信玄</b>', 'Push right toward <b>Shingen</b> (gold frame)'), t('隊伍靠在一起再用謙信的<b>車懸</b>，打過的隊伍能再打一次', 'Gather your companies, then use Kenshin’s <b>Wheeling Assault</b>'), t('讓<b>謙信親自</b>攻擊信玄，會進入「三太刀」', 'Have <b>Kenshin himself</b> attack Shingen to start the famous duel')],
      tip() { return state.turn <= 1 ? t('🌫 霧還沒散，看不遠也不能射擊。先往右推進', '🌫 Fog: short sight and no shooting. Advance to the right') : hdist(U('kenshin'), U('shingen')) <= 5 && !state.mitachi ? t('⚔ 謙信離信玄不遠了，讓<b>謙信本人</b>去攻擊他', '⚔ Kenshin is close. Let <b>Kenshin himself</b> attack Shingen') : state.turn === 4 ? t('⏳ 下回合別働隊就會從南邊回來', '⏳ The detachment returns from the south next turn') : null; },
      evq: () => [{ t: [2, 2], c: () => 1, run: () => [t('霧散了', 'The fog lifts'), t('八千對一萬三', '8,000 against 13,000'), t('<p>武田的士兵揉了揉眼睛。該在妻女山上的上杉軍，整整齊齊站在原野對面。</p>', '<p>The Takeda soldiers rub their eyes. The Uesugi army that should be on the mountain is standing in ranks across the field.</p>'), U('kenshin'), 'kawa', { side: 'E', ai: 0, opts: [
        [t('全軍壓上去（攻擊 +15%，兩回合）', 'Everyone forward (attack +15%, 2 turns)'), () => { units.forEach(u => { if (u.side === 'E' && u.state === 'active') buff(u, { atk: 1.15 }, 3); }); return t('上杉軍的鼓聲響遍川中島', 'Uesugi drums roll across the plain'); }],
        [t('分兵守渡口（甘粕隊防禦 +40%，四回合）', 'Reinforce the ford (Amakasu defense +40%, 4 turns)'), () => { const a = U('amakasu'); a.troops += 600; a.max = Math.max(a.max, a.troops); buff(a, { df: 1.4 }, 9); return t('甘粕隊得到增援，在渡口築起木柵', 'Amakasu gets more men and builds barricades at the ford'); }]] }] }],
      logs: [[t('清晨，八幡原起了大霧。', 'Morning. Thick fog over Hachimanbara.'), 'k'], [t('上杉謙信：「不要出聲。霧散的時候，信玄就在前面。」', 'Kenshin: “Quiet. When the fog lifts, Shingen will be right there.”'), 'k e']],
      grade() { const w = !alive('shingen') && alive('kenshin'), n = state.turn, k = state.kills.E; return { win: w, rank: w ? (n <= 5 ? t('特', 'S') : n <= 7 ? t('甲', 'A') : t('乙', 'B')) : k >= 4500 ? t('丙', 'C') : '—', head: w ? t('甲斐之虎倒下', 'The Tiger Falls') : t('川中島・收兵', 'The Uesugi Withdraw'), sub: w ? t(`第 ${n} 回合擊潰信玄本陣`, `Shingen's camp broken on turn ${n}`) : alive('kenshin') ? t('沒能在別働隊回來前分出勝負', 'The detachment came back before it was settled') : t('謙信本隊潰走', 'Kenshin’s own company broke') }; },
      hist: t('史實：上午上杉軍占上風，武田信繁、山本勘助戰死；別働隊趕到後局面反轉，謙信退回善光寺。兩邊都說自己贏了，川中島的地盤最後大多歸武田。', 'History: the Uesugi had the better of the morning and killed Nobushige and Kansuke. When the detachment arrived the tide turned and Kenshin withdrew. Both sides claimed victory.'),
      rankTxt: t('評定：5 回合內擊潰信玄「特」、7 回合內「甲」、8 回合內「乙」；沒擊潰但傷亡 ≥4500「丙」。', 'Rating: rout Shingen by turn 5 = S, by 7 = A, by 8 = B; otherwise 4,500+ casualties = C.') },
    { mode: 'kawaW', side: 'W', last: 9, name: t('武田軍', 'Takeda'), face: 'shingen', mvp: t('武田信玄', 'Takeda Shingen'), boss: 'kenshin', scene: 'kawa', plan: { E: 'push', W: 'hold' }, goalTxt: t('撐過 9 回合，或擊潰上杉謙信', 'Survive 9 turns or rout Uesugi Kenshin'),
      intro: t('<p>你派別働隊夜襲妻女山，自己在八幡原等上杉軍逃下來。</p><p>霧散之後，站在眼前的是<b>毫髮無傷的一萬三千人</b>。別働隊最快也要到第 5 回合才能趕回來。</p>', '<p>You sent a detachment to raid Mt. Saijo and waited here to catch the Uesugi as they fled.</p><p>The fog lifts on <b>13,000 fresh Uesugi soldiers</b>. Your detachment cannot be back before turn 5.</p>'),
      rule: t('讓<b>武田信玄</b>撐過 9 回合，或擊潰<b>上杉謙信</b>。別働隊第 5、6 回合趕到。', 'Keep <b>Shingen</b> standing for 9 turns, or rout <b>Kenshin</b>. Your detachment arrives on turns 5 and 6.'),
      steps: [t('圍著信玄排好，讓敵人不能四面夾擊', 'Form up around Shingen so he cannot be surrounded'), t('謙信殺到面前時，看準方向用<b>軍配</b>擋刀', 'When Kenshin reaches you, block his sword with the <b>war fan</b>'), t('別働隊到了就從背後夾擊', 'Once the detachment arrives, hit them from behind')],
      tip() { return state.turn <= 1 ? t('🛡 先縮小陣形，把信玄的周圍補滿', '🛡 Tighten up and fill the hexes around Shingen') : state.turn <= 4 ? t(`⏳ 再撐 ${5 - state.turn} 回合，別働隊就到`, `⏳ ${5 - state.turn} more turn(s) until the detachment`) : null; },
      evq: () => [{ t: [2, 2], c: () => alive('kansuke'), run: () => [t('勘助的請求', 'Kansuke’s request'), t('啄木鳥撲了個空', 'The woodpecker found nothing'), t('<p>山本勘助跪在地上：「計策是我出的。請讓我帶頭衝一陣。」</p>', '<p>Yamamoto Kansuke kneels. “The plan was mine. Let me lead a charge.”</p>'), U('kansuke'), null, { side: 'W', ai: 1, opts: [
        [t('准他出擊（勘助攻擊 +50%，信繁跟上 +20%）', 'Let him go (Kansuke attack +50%, Nobushige +20%)'), () => { buff(U('kansuke'), { atk: 1.5 }, 5); buff(U('tenkyu'), { atk: 1.2 }, 5); return t('勘助行了一禮，翻身上馬', 'Kansuke bows and mounts his horse'); }],
        [t('留在我旁邊（全軍士氣 +8、防禦 +10%）', 'Stay by me (all morale +8, defense +10%)'), () => { units.forEach(u => { if (u.side === 'W' && u.state === 'active') { cheer(u, 8); buff(u, { df: 1.1 }, 4); } }); return t('「輸贏還沒定。你死了誰幫我想辦法？」', '“It isn’t over. Who will think for me if you die?”'); }]] }] }],
      logs: [[t('清晨，八幡原起了大霧。', 'Morning. Thick fog over Hachimanbara.'), 'k'], [t('武田信玄：「……太安靜了。」', 'Shingen: “…Too quiet.”'), 'k w']],
      grade(why) { const m = alive('shingen'), r = !alive('kenshin'), w = m && (r || why === 'time'), lost = ['tenkyu', 'kansuke'].filter(i => !alive(i)).length; return { win: w, rank: w ? (r || !lost ? t('特', 'S') : lost === 1 ? t('甲', 'A') : t('乙', 'B')) : state.kills.W >= 4500 ? t('丙', 'C') : '—', head: w ? (r ? t('越後之龍敗走', 'The Dragon Retreats') : t('風林火山不倒', 'The Banners Still Stand')) : t('信玄本陣潰散', 'Shingen’s Camp Breaks'), sub: w ? (lost ? t(`守住了本陣，但失去了${['tenkyu', 'kansuke'].filter(i => !alive(i)).map(i => U(i).name).join('、')}`, `The camp held, but you lost ${['tenkyu', 'kansuke'].filter(i => !alive(i)).map(i => U(i).name).join(' and ')}`) : t('信繁和勘助都活著回來了', 'Nobushige and Kansuke both came back alive')) : t(`第 ${state.turn} 回合本陣被攻破`, `The camp fell on turn ${state.turn}`) }; },
      hist: t('史實：信玄守住了本陣，弟弟信繁和軍師勘助卻都死在這天。相傳謙信單騎闖進本陣連砍三刀，信玄用軍配擋下，扇面上留下七道刀痕。', 'History: Shingen held, but his brother Nobushige and Kansuke died that day. Legend says Kenshin rode into the camp and struck three times; Shingen’s war fan was left with seven cuts.'),
      rankTxt: t('評定：擊潰謙信，或守住且信繁、勘助都健在「特」；失去一人「甲」、兩人「乙」；失敗但傷亡 ≥4500「丙」。', 'Rating: rout Kenshin, or hold with both Nobushige and Kansuke alive = S; lose one = A; lose both = B; defeat with 4,500+ casualties = C.') }]
});

/* ---------- 長篠 ---------- */
addBattle({
  id: 'naga', title: t('長篠之戰', 'Battle of Nagashino'), sub: t('天正三年五月二十一日・設樂原', '1575 ・ Shitaragahara'), place: t('設樂原', 'Shitaragahara'), wx: t('梅雨間的晴天', 'Clear between rains'),
  E: t('織田・德川軍', 'Oda–Tokugawa'), W: t('武田軍', 'Takeda'), sE: t('織', 'O'), sW: t('武', 'T'), fog: -1,
  gen: { E: [t('瞄準馬！', 'Aim for the horses!'), t('不要離開馬防柵！', 'Stay behind the fence!'), t('下一排，上前！', 'Next rank, forward!')], W: [t('武田騎馬隊，衝！', 'Takeda cavalry, charge!'), t('踏平那些木柵！', 'Trample that fence!'), t('不要停下來！', 'Do not stop!')] },
  map: ['mmmhhpppppffppphhmmm', 'mmhhppppppfpppphhhmm', 'mhhhpppppppppphhhhhm', 'hhhppppppppppphhfhhh', 'hhhpppppppppphhhffhh', 'hhppppppppppphhpppfh', 'hhpppppppppppphpppph', 'hhhppppppppppphhpppp', 'hhhpppppppppphhppppp',
        'hhvppppppppppphhppcp', 'fhpppppppppppphpppcp', 'ffppppppppvppppppppp', 'fffpppppppppppphmmpp', 'pppppppppppppphmmmmh'],
  rivers: [[[9, 0], [9, 1], [9, 2], [8, 3], [9, 4], [8, 5], [9, 6], [8, 7], [9, 8], [8, 9], [9, 10], [9, 11], [10, 12], [10, 13]], [[19, 8], [19, 9], [19, 10], [18, 11], [17, 11], [16, 11], [15, 11], [14, 11], [14, 12], [13, 13]]],
  roads: [[[2, 9], [3, 9], [4, 9], [5, 9], [6, 9], [7, 9], [8, 9], [9, 9], [10, 9], [11, 9], [12, 9], [13, 9], [14, 9], [15, 9], [16, 9], [17, 9]]],
  labels: [[t('設樂原', 'Shitaragahara'), 11, 5.4, 1], [t('連吾川', 'Rengo River'), 9.2, 2, 0], [t('極樂寺山', 'Oda camp'), 1.4, 5, 1], [t('馬防柵', 'Horse fence'), 5.4, 3, 0], [t('長篠城', 'Nagashino Castle'), 18, 8.3, 1], [t('鳶巢山', 'Mt. Tobigasu'), 16.6, 12.6, 1], [t('豐川', 'Toyo River'), 15, 11.4, 0]],
  U: [['nobunaga', t('織田信長', 'Oda Nobunaga'), t('信', 'Nb'), 'E', 4200, 1.1, 1.1, 3, 1, 3, 6, { cmd: 1, role: 'hold', crest: 'mokko', duel: [80, 'f'], line: [t('放！', 'Fire!'), t('騎馬隊？讓他們來。', 'Cavalry? Let them come.')], trait: t('帶了三千挺鐵砲和做柵欄用的木頭來打仗。絕技「輪番齊射」由你自己抓時機。', 'Brought 3,000 arquebuses and the lumber for a fence. You time his Rolling Volley yourself.') }],
      ['sassa', t('佐佐成政鐵砲隊', 'Sassa Narimasa’s guns'), t('佐', 'Ss'), 'E', 1500, 1.05, 1.1, 3, 2, 7, 4, { role: 'hold', fort: 1, crest: 'mokko', duel: [80, 'a'] }],
      ['maeda', t('前田利家鐵砲隊', 'Maeda Toshiie’s guns'), t('前', 'Mt'), 'E', 1500, 1.05, 1.1, 3, 2, 7, 6, { role: 'hold', fort: 1, duel: [86, 'a'] }],
      ['okubo', t('大久保忠世鐵砲隊', 'Okubo Tadayo’s guns'), t('久', 'Ok'), 'E', 1500, 1.05, 1.15, 3, 2, 7, 8, { role: 'hold', fort: 1, duel: [82, 'd'] }],
      ['hashiba', t('羽柴秀吉', 'Hashiba Hideyoshi'), t('羽', 'Hs'), 'E', 2600, 1.05, 1.05, 3, 1, 6, 2, { role: 'leash', duel: [58, 'f'], line: [t('猴子也會咬人的！', 'Even a monkey bites!')], trait: t('後來的豐臣秀吉，這時還姓羽柴。', 'The future Toyotomi Hideyoshi.') }],
      ['sakuma', t('佐久間信盛', 'Sakuma Nobumori'), t('佐', 'Sk'), 'E', 2200, .95, 1.0, 3, 1, 5, 4, { role: 'leash', crest: 'mokko' }],
      ['ieyasu', t('德川家康', 'Tokugawa Ieyasu'), t('家', 'Iy'), 'E', 3600, 1.05, 1.15, 3, 1, 5, 8, { role: 'leash', crest: 'aoi', trait: t('三年前在三方原被信玄打得落荒而逃。這次不能再輸。', 'Three years ago Shingen chased him off the field at Mikatagahara. Not again.') }],
      ['honda', t('本多忠勝', 'Honda Tadakatsu'), t('本', 'Hd'), 'E', 1800, 1.35, 1.2, 4, 1, 6, 10, { role: 'leash', crest: 'aoi', trait: t('德川家最強的猛將，一生打過五十七場仗沒受過傷。', 'The Tokugawa’s finest. Fifty-seven battles without a wound.') }],
      ['okudaira', t('奧平貞昌', 'Okudaira Sadamasa'), t('奧', 'Od'), 'E', 700, 1.0, 1.4, 2, 2, 18, 9, { role: 'hold', fort: 1, trait: t('五百人守著長篠城，已經快要斷糧。', 'Five hundred men in Nagashino Castle, nearly out of food.') }],
      ['sakaiT', t('酒井忠次', 'Sakai Tadatsugu'), t('酒', 'Sa'), 'E', 2600, 1.15, 1.05, 3, 1, 17, 12, { arr: 3, crest: 'aoi', duel: [80, 'f'] }],
      ['katsuyori', t('武田勝賴', 'Takeda Katsuyori'), t('勝', 'Kt'), 'W', 4000, 1.25, 1.15, 3, 1, 14, 6, { cmd: 1, role: 'leash', crest: 'takeda', duel: [84, 'a'], line: [t('父親能贏，我也能。', 'My father won. So will I.'), t('全軍突擊！', 'All-out charge!')], trait: t('信玄的四子。老臣勸他撤退，他沒有聽。', 'Shingen’s fourth son. The old retainers begged him to withdraw.') }],
      ['yamagata', t('山縣昌景', 'Yamagata Masakage'), t('山', 'Ym'), 'W', 2900, 1.5, 1.2, 4, 1, 12, 9, { crest: 'takeda', duel: [93, 'a'], line: [t('赤備，隨我來！', 'Red cavalry, follow me!')], fall: t('山縣昌景身中數彈，口裡咬著采配，沒有落馬。', 'Yamagata Masakage is hit again and again. He dies in the saddle with his baton between his teeth.'), trait: t('武田四天王，赤備騎馬隊。', 'One of the Four Heavenly Kings of Takeda. Leads the red cavalry.') }],
      ['baba', t('馬場信春', 'Baba Nobuharu'), t('馬', 'Ba'), 'W', 2600, 1.4, 1.25, 4, 1, 12, 2, { duel: [90, 'd'], fall: t('馬場信春留下來斷後，看著勝賴走遠才閉上眼睛。', 'Baba Nobuharu stays behind as rearguard until his lord is out of sight.'), trait: t('打過四十多年的仗，一次傷都沒受過。', 'Forty years of war without a single wound.') }],
      ['naito', t('內藤昌秀', 'Naito Masahide'), t('內', 'Na'), 'W', 2500, 1.35, 1.15, 4, 1, 12, 5, { duel: [85, 'a'], trait: t('武田四天王，正面攻擊的主力。', 'One of the Four Heavenly Kings. Leads the center.') }],
      ['nobutsuna', t('真田信綱', 'Sanada Nobutsuna'), t('真', 'Sn'), 'W', 1700, 1.3, 1.05, 3, 1, 12, 3, { crest: 'sanada', duel: [87, 'a'], fall: t('真田信綱倒在柵欄前。家督後來由弟弟昌幸繼承。', 'Sanada Nobutsuna falls at the fence. His brother Masayuki inherits the house.'), trait: t('真田昌幸的大哥。', 'Elder brother of Sanada Masayuki.') }],
      ['tsuchiya', t('土屋昌續', 'Tsuchiya Masatsugu'), t('土', 'Ts'), 'W', 1400, 1.25, 1.0, 3, 1, 12, 7, { duel: [82, 'a'] }],
      ['nobukado', t('武田信廉', 'Takeda Nobukado'), t('廉', 'Nk'), 'W', 1500, .95, 1.0, 3, 1, 14, 4, { crest: 'takeda' }],
      ['anayama', t('穴山信君', 'Anayama Nobutada'), t('穴', 'An'), 'W', 1700, .95, 1.05, 3, 1, 14, 2, { role: 'leash', trait: t('不太想打這一仗。', 'Does not really want this battle.') }],
      ['tobigasu', t('鳶巢山守軍', 'Tobigasu garrison'), t('鳶', 'Tb'), 'W', 1000, .9, 1.0, 3, 1, 17, 10, { role: 'hold' }]],
  arrive: (w, u) => { tell(t('酒井忠次繞過山路，從背後攻下了鳶巢山！', 'Sakai Tadatsugu came around through the hills and hit Mt. Tobigasu from behind!'), 'E'); units.forEach(x => { if (x.side === 'W' && x.state === 'active') x.morale -= 6; }); },
  sk: {
    nobunaga: { n: t('輪番齊射', 'Rolling Volley'), act: 'volley', d: t('馬防柵後的鐵砲隊本回合攻擊提升，並立刻對 3 格內的敵軍齊射。抓得越準威力越大。', 'Gun companies attack harder this turn and at once fire on foes within 3 hexes. Better timing, more damage.'), ai: () => units.filter(g => g.side === 'E' && g.gun >= 2 && adjFoes(g, 3).length).length >= 2,
      run: () => { const k = .03 + .025 * sc(); const hit = new Set(); units.forEach(g => { if (g.side !== 'E' || g.state !== 'active' || g.gun < 2) return; buff(g, { atk: 1.15 + .1 * sc() }, 0); adjFoes(g, 3).forEach(e => hit.add(e)); }); let n = 0; hit.forEach(e => { n += hurt('E', e, k * (state.wet && state.turn >= state.wet[0] && state.turn <= state.wet[1] ? .4 : 1), 6 + 4 * sc(), t('齊射', 'Volley')); }); if (!AUTO) { gunfx(); setTimeout(gunfx, 260); setTimeout(gunfx, 520); shake(); } log(t(`三排鐵砲輪流開火，敵軍折損 ${N(n)} 人。`, `Three ranks fire in turn. Enemy losses: ${N(n)}.`), 'e'); return t('第一排，放！第二排，上前！', 'First rank, fire! Second rank, forward!'); } },
    katsuyori: { n: t('武田騎馬突擊', 'Takeda Charge'), d: t('全軍本回合攻擊 +20%、機動 +1；4 格內友軍士氣 +12。', 'Whole army: attack +20%, movement +1 this turn. Allies within 4: morale +12.'), ai: u => state.turn >= 2, run: u => { units.forEach(a => { if (a.side === u.side && a.state === 'active') buff(a, { atk: 1.2, mov: 1 }, 0); }); allies(u, 4).forEach(a => cheer(a, 12)); return t('踏過那條河，柵欄後面就是信長！', 'Cross that stream! Nobunaga is right behind the fence!'); } },
    yamagata: { n: t('赤備突擊', 'Red Cavalry Charge'), act: 'charge', d: t('穿過彈雨衝鋒：本回合攻擊提升，跑得越漂亮威力越大。', 'Ride through the gunfire: attack bonus this turn grows with how cleanly you ride.'), ai: u => targets(u).some(x => !x.ranged), run: u => { buff(u, { atk: 1.2 + .15 * sc(), mov: 1, mor: 1.3 }, 0); return t('山縣三郎兵衛，這就過去！', 'Yamagata Saburobei, coming through!'); } },
    baba: { n: t('不死身', 'The Unwounded'), d: t('本回合攻擊時不受損傷，攻擊 +15%。', 'Takes no losses when attacking this turn; attack +15%.'), ai: u => targets(u).some(x => !x.ranged), run: u => { buff(u, { inv: 1, atk: 1.15 }, 0); return t('四十年了，沒有一支箭找得到我。', 'Forty years, and not one arrow has found me.'); } },
    hashiba: { n: t('人誘', 'Smooth Talker'), d: t('3 格內敵軍士氣 -12。', 'Enemies within 3 hexes: morale −12.'), ai: u => adjFoes(u, 3).length >= 2, run: u => { adjFoes(u, 3).forEach(e => { e.morale -= 12; if (!AUTO) fxText(e, t('士氣-12', 'Morale −12'), '#8a6a10'); }); return t('各位，回家吃飯吧！', 'Go home, all of you! Supper’s waiting!'); } },
    sakaiT: { n: t('鳶巢山奇襲', 'Tobigasu Raid'), d: t('2 格內敵軍士氣 -18，本回合攻擊 +25%。', 'Enemies within 2: morale −18. Attack +25% this turn.'), ai: u => adjFoes(u, 2).length > 0, run: u => { adjFoes(u, 2).forEach(e => e.morale -= 18); buff(u, { atk: 1.25 }, 0); return t('把他們的退路燒掉！', 'Burn their way home!'); } }
  },
  sides: [
    { mode: 'naga', side: 'E', last: 9, name: t('織田・德川軍', 'Oda–Tokugawa'), face: 'nobunaga', mvp: t('織田信長', 'Oda Nobunaga'), boss: 'katsuyori', scene: 'naga', plan: { E: 'steady', W: 'hold' }, goalTxt: t('擊潰武田勝賴，或守 9 回合且造成 7000 傷亡', 'Rout Katsuyori, or hold 9 turns and inflict 7,000 losses'),
      intro: t('<p>武田勝賴的騎馬隊是天下最強的騎兵。你在連吾川前立起<b>三重馬防柵</b>，柵後排著鐵砲。</p><p>雨停了，火繩點著了。現在只等他們衝過來。</p>', '<p>Takeda Katsuyori has the best cavalry in the land. Along the Rengo stream you have raised <b>three rows of fence</b>, with guns behind them.</p><p>The rain has stopped. The match cords are lit. Now let them come.</p>'),
      rule: t('擊潰<b>武田勝賴</b>；或守到第 9 回合結束，並造成武田軍 <b>7000</b> 以上傷亡。信長本隊潰走則失敗。', 'Rout <b>Katsuyori</b>, or hold through turn 9 while inflicting <b>7,000+</b> casualties. If Nobunaga breaks, you lose.'),
      steps: [t('三支<b>鐵砲隊</b>有馬防柵，移動就會失去柵欄。站著打', 'The three <b>gun companies</b> lose their fence if they move. Stand and shoot'), t('敵人渡河時點<b>信長</b>用「輪番齊射」，時機由你抓', 'When they cross the stream, use <b>Nobunaga’s</b> Rolling Volley and time it yourself'), t('第 3 回合酒井隊會從敵人背後出現', 'On turn 3 Sakai appears behind the enemy')],
      tip() { const n = U('nobunaga'); if (!n.skUsed && units.filter(g => g.side === 'E' && g.gun >= 2 && adjFoes(g, 3).length).length >= 2) return t('🔥 騎馬隊進入射程了！點<b>信長</b>，按「發動絕技」<b>輪番齊射</b>', '🔥 Cavalry in range! Select <b>Nobunaga</b> and use <b>Rolling Volley</b>'); return state.turn <= 1 ? t('🪵 鐵砲隊先不要動，等他們過河', '🪵 Keep the guns still. Wait for them at the stream') : null; },
      evq: () => [{ t: [1, 1], c: () => 1, run: () => [t('佐久間的假內應', 'A false defector'), t('要不要引他們來？', 'Shall we lure them in?'), t('<p>可以讓佐久間信盛假裝要倒戈，騙勝賴放心進攻。</p>', '<p>Sakuma could pretend to change sides, to make Katsuyori attack without fear.</p>'), U('nobunaga'), null, { side: 'E', ai: 0, opts: [
        [t('放出假消息（武田士氣 +5，但防禦 -15% 三回合）', 'Spread the lie (Takeda morale +5 but defense −15%, 3 turns)'), () => { units.forEach(u => { if (u.side === 'W' && u.state === 'active') { cheer(u, 5); buff(u, { df: .85 }, 6); } }); return t('武田軍以為柵欄後面有內應，衝得毫無防備', 'The Takeda think they have a friend behind the fence and charge carelessly'); }],
        [t('把柵欄再加固（鐵砲隊防禦 +20% 三回合）', 'Strengthen the fence (guns defense +20%, 3 turns)'), () => { units.forEach(u => { if (u.side === 'E' && u.fort) buff(u, { df: 1.2 }, 6); }); return t('木樁又打深了一尺', 'The stakes go another foot into the ground'); }]] }] }],
      logs: [[t('五月二十一日清晨，雨停了。', 'Dawn, twenty-first of the fifth month. The rain has stopped.'), 'k'], [t('織田信長：「火繩別讓它熄了。」', 'Nobunaga: “Don’t let the match cords go out.”'), 'k e']],
      grade(why) { const m = alive('nobunaga'), r = !alive('katsuyori'), k = state.kills.E, w = m && (r || (why === 'time' && k >= 7000)); return { win: w, rank: w ? (r && state.turn <= 7 ? t('特', 'S') : r || k >= 10000 ? t('甲', 'A') : t('乙', 'B')) : k >= 5000 ? t('丙', 'C') : '—', head: w ? t('設樂原・武田軍潰敗', 'The Takeda Break') : t('馬防柵被突破', 'The Fence Is Broken'), sub: t(`造成武田軍傷亡 ${N(k)} 人`, `${N(k)} Takeda casualties`) + (r ? t(`・第 ${state.turn} 回合擊潰勝賴`, ` ・ Katsuyori routed on turn ${state.turn}`) : '') }; },
      hist: t('史實：戰鬥打了大約八小時，山縣昌景、馬場信春、內藤昌秀、真田信綱都死在這天，武田家從此走下坡。「三千挺鐵砲分三排輪射」是後人的說法，實際怎麼打還有爭論。', 'History: after some eight hours Yamagata, Baba, Naito and Sanada Nobutsuna were all dead, and the Takeda never recovered. The famous “three ranks of 3,000 guns” is a later story and still debated.'),
      rankTxt: t('評定：7 回合內擊潰勝賴「特」；擊潰勝賴或傷亡 ≥10000「甲」；守住且 ≥7000「乙」；失敗但 ≥5000「丙」。', 'Rating: rout Katsuyori by turn 7 = S; rout him later or 10,000+ casualties = A; hold with 7,000+ = B; defeat with 5,000+ = C.') },
    { mode: 'nagaW', side: 'W', foe: 0.78, last: 10, name: t('武田軍', 'Takeda'), face: 'katsuyori', mvp: t('武田勝賴', 'Takeda Katsuyori'), boss: 'nobunaga', scene: 'naga', plan: { E: 'steady', W: 'sally' }, goalTxt: t('10 回合內擊潰織田信長', 'Rout Oda Nobunaga within 10 turns'),
      intro: t('<p>老臣們昨晚都勸你退兵。前面是一條小河、一排木柵，還有數不清的鐵砲。</p><p>你是武田信玄的兒子。<b>歷史上這一衝，武田家就完了。</b>換你來指揮，會怎麼打？</p>', '<p>Last night the old retainers all begged you to withdraw. Ahead: a small stream, a wooden fence, and more guns than you can count.</p><p>You are Shingen’s son. <b>In history this charge ruined the Takeda.</b> How will you lead it?</p>'),
      rule: t('10 回合內突破馬防柵，擊潰<b>織田信長</b>。勝賴本隊潰走則失敗。', 'Break the fence and rout <b>Nobunaga</b> within 10 turns. If Katsuyori breaks, you lose.'),
      steps: [t('不要正面撞三支鐵砲隊，先集中打其中<b>一支</b>', 'Do not hit all three gun companies. Mass on <b>one</b>'), t('下雨時鐵砲威力大減，<b>等雨</b>也是辦法', 'Rain ruins gunpowder. <b>Waiting for rain</b> is an option'), t('用<b>山縣昌景</b>的「赤備突擊」撞開缺口', 'Use <b>Yamagata’s</b> charge to open the gap')],
      tip() { return state.wet && state.turn >= state.wet[0] && state.turn <= state.wet[1] ? t('🌧 正在下雨，鐵砲威力大減。就是現在！', '🌧 It is raining. Their guns are weak. Now!') : state.wet && state.turn < state.wet[0] ? t(`☁ 看天色，第 ${state.wet[0]} 回合會下雨。先待在射程外`, `☁ It looks like rain on turn ${state.wet[0]}. Stay out of range until then`) : state.turn <= 2 ? t('🐎 集中打一支鐵砲隊，不要分散', '🐎 Mass on one gun company') : null; },
      evq: () => [{ t: [1, 1], c: () => 1, run: () => [t('最後的軍議', 'The last council'), t('山縣、馬場、內藤都在等你開口', 'Yamagata, Baba and Naito wait for you to speak'), t('<p>馬場信春看了看天：「雲又厚起來了。再等等，說不定會下雨。」</p>', '<p>Baba looks at the sky. “The clouds are back. Wait a little and it may rain.”</p>'), U('baba'), null, { side: 'W', ai: 0, opts: [
        [t('等雨（第 4～6 回合下雨，鐵砲威力 -60%）', 'Wait for rain (turns 4–6: guns −60%)'), () => { state.wet = [4, 6]; return t('全軍待命。等第一滴雨', 'The army waits for the first drop'); }],
        [t('現在就衝（全軍攻擊 +15%、士氣 +10，三回合）', 'Charge now (attack +15%, morale +10, 3 turns)'), () => { units.forEach(u => { if (u.side === 'W' && u.state === 'active') { cheer(u, 10); buff(u, { atk: 1.15 }, 6); } }); return t('老臣們互相看了一眼，喝了一杯水當作告別', 'The old men look at each other and share a cup of water as farewell'); }]] }] }],
      logs: [[t('五月二十一日清晨，雨停了。', 'Dawn, twenty-first of the fifth month. The rain has stopped.'), 'k'], [t('武田勝賴：「我不會輸給父親的名字。」', 'Katsuyori: “I will not lose to my father’s name.”'), 'k w']],
      grade() { const w = !alive('nobunaga') && alive('katsuyori'), n = state.turn, old = ['yamagata', 'baba', 'naito'].filter(alive).length, k = state.kills.W; return { win: w, rank: w ? (old === 3 ? t('特', 'S') : old ? t('甲', 'A') : t('乙', 'B')) : k >= 6500 ? t('丙', 'C') : '—', head: w ? t('馬防柵崩潰・信長敗走', 'Nobunaga Flees') : t('設樂原・武田軍潰敗', 'The Takeda Break'), sub: w ? t(`第 ${n} 回合擊潰信長・三位老臣生還 ${old} 人`, `Nobunaga routed on turn ${n} ・ ${old} of 3 old generals survived`) : t(`造成敵軍傷亡 ${N(k)} 人`, `${N(k)} enemy casualties`) }; },
      hist: t('史實：勝賴逃回甲斐時身邊只剩幾個人。七年後武田家滅亡。', 'History: Katsuyori got home with only a handful of men. Seven years later the Takeda were destroyed.'),
      rankTxt: t('評定：擊潰信長且山縣、馬場、內藤都生還「特」；生還一或兩人「甲」；都沒回來「乙」；失敗但傷亡 ≥6500「丙」。', 'Rating: rout Nobunaga with Yamagata, Baba and Naito all alive = S; one or two alive = A; none = B; defeat with 6,500+ casualties = C.') }]
});

/* ---------- 大坂夏之陣 ---------- */
addBattle({
  id: 'osaka', title: t('大坂夏之陣', 'Summer Siege of Osaka'), sub: t('慶長二十年五月七日・天王寺口', '1615 ・ Tennoji'), place: t('天王寺', 'Tennoji'), wx: t('晴・炎熱', 'Clear and hot'), t0: 8,
  E: t('德川軍', 'Tokugawa'), W: t('豐臣軍', 'Toyotomi'), sE: t('德', 'T'), sW: t('豐', 'Y'), fog: -1, water: t('海', 'Sea'),
  gen: { E: [t('最後一仗了，立功！', 'Last battle! Win your glory!'), t('大坂城就在前面！', 'Osaka Castle is right there!'), t('保護大御所！', 'Protect the retired shogun!')], W: [t('目標只有家康！', 'Only Ieyasu matters!'), t('為了秀賴公！', 'For Lord Hideyori!'), t('今天沒有要回去！', 'Nobody is going home today!')] },
  map: ['wwppppppccccppppppfp', 'wwpppppcccccpppppppp', 'wwpppppvccccvppppppp', 'wwppppppvvvvpppppppp', 'wwpppppppppppppppppf', 'wwppppfpppppppppppff', 'wwpppppppppppppppppp', 'wwpphhhppvvppphhpppp', 'wwpfphhppvvppphhhppp',
        'wwffpppppppppppphppp', 'wpfpppppppppppppppfp', 'wpppppppfppppppppppp', 'ppppppppffpppphpppfp', 'pppphhppppppphhhppff'],
  rivers: [[[17, 0], [17, 1], [18, 2], [17, 3], [18, 4], [17, 5], [18, 6], [18, 7], [18, 8]]],
  roads: [[[9, 3], [9, 4], [9, 5], [9, 6], [9, 7], [9, 8], [9, 9], [9, 10], [9, 11], [10, 12], [10, 13]], [[14, 4], [13, 5], [14, 6], [13, 7], [13, 8], [13, 9], [13, 10], [13, 11], [13, 12]]],
  labels: [[t('大坂城', 'Osaka Castle'), 9.5, 2.3, 1], [t('茶臼山', 'Mt. Chausu'), 5, 6.6, 1], [t('天王寺', 'Tennoji'), 9.6, 7.1, 1], [t('岡山口', 'Okayama Gate'), 15, 6.6, 1], [t('平野川', 'Hirano River'), 18, 5.4, 0], [t('家康本陣', 'Ieyasu’s camp'), 7.4, 13, 0]],
  U: [['nobushige', t('真田信繁', 'Sanada Nobushige'), t('真', 'Sn'), 'W', 4800, 1.55, 1.35, 4, 1, 5, 7, { cmd: 1, crest: 'sanada', role: 'adv', duel: [96, 'a'], line: [t('目標只有一個，家康的馬印！', 'One target: Ieyasu’s standard!'), t('赤備，不要回頭！', 'Red armor, don’t look back!')], trait: t('後世叫他「真田幸村」。全軍穿紅色鎧甲。絕技「真田突擊」由你親自衝過槍陣。', 'Remembered as Sanada Yukimura. His whole company wears red. You ride his charge yourself.') }],
      ['katsunaga', t('毛利勝永', 'Mori Katsunaga'), t('毛', 'Mk'), 'W', 4400, 1.45, 1.2, 3, 1, 9, 7, { crest: 'mori', duel: [90, 'a'], fall: t('毛利勝永退回城裡，和秀賴一起走到最後。', 'Mori Katsunaga falls back to the castle and stays with Hideyori to the end.'), trait: t('這天打得最兇的一支隊伍，卻很少人記得他。', 'His men fought hardest that day, yet few remember his name.') }],
      ['harufusa', t('大野治房', 'Ono Harufusa'), t('房', 'Hf'), 'W', 4000, 1.2, 1.1, 3, 1, 14, 6, { crest: 'kiri', duel: [78, 'a'], trait: t('守岡山口，正面對上秀忠。', 'Holds the Okayama Gate against Hidetada.') }],
      ['akashi', t('明石全登', 'Akashi Takenori'), t('明', 'Ak'), 'W', 1000, 1.35, 1.0, 4, 1, 3, 8, { hid: 1, duel: [84, 'f'], trait: t('天主教徒的隊伍。藏在西邊的樹林裡，等著繞到家康背後。', 'A Christian lord. Hidden in the western woods, waiting to circle behind Ieyasu.') }],
      ['harunaga', t('大野治長', 'Ono Harunaga'), t('長', 'Hn'), 'W', 2800, .95, 1.05, 3, 1, 9, 5, { role: 'leash', crest: 'kiri' }],
      ['hideyori', t('豐臣秀賴', 'Toyotomi Hideyori'), t('秀', 'Hy'), 'W', 3000, .95, 1.3, 2, 2, 9, 1, { role: 'hold', crest: 'kiri', fall: t('大坂城裡冒出了黑煙。', 'Black smoke rises from Osaka Castle.'), trait: t('秀吉的兒子，二十三歲。從來沒有走出城來指揮過。', 'Hideyoshi’s son, twenty-three. He has never led troops outside the walls.') }],
      ['ieyasu', t('德川家康', 'Tokugawa Ieyasu'), t('家', 'Iy'), 'E', 4800, .95, 1.0, 2, 1, 8, 12, { cmd: 1, role: 'hold', crest: 'aoi', line: [t('旗……我的旗呢！', 'The banner… where is my banner!'), t('不許退！', 'No retreat!')], trait: t('七十四歲，最後一次上戰場。', 'Seventy-four years old, on his last battlefield.') }],
      ['tadanao', t('松平忠直', 'Matsudaira Tadanao'), t('忠', 'Td'), 'E', 5000, 1.1, 1.0, 3, 1, 5, 10, { crest: 'aoi', duel: [80, 'a'], trait: t('家康的孫子。昨天睡過頭被罵，今天拼命想立功。', 'Ieyasu’s grandson. Scolded yesterday for oversleeping, desperate for glory today.') }],
      ['tadatomo', t('本多忠朝', 'Honda Tadatomo'), t('朝', 'Tt'), 'E', 1600, 1.2, .95, 3, 1, 9, 9, { crest: 'aoi', duel: [82, 'a'], line: [t('父親的名字，我來扛！', 'I carry my father’s name!')], fall: t('本多忠朝戰死。他是本多忠勝的兒子。', 'Honda Tadatomo, son of Honda Tadakatsu, is killed.'), trait: t('本多忠勝的次子。', 'Second son of Honda Tadakatsu.') }],
      ['ogasawara', t('小笠原秀政', 'Ogasawara Hidemasa'), t('笠', 'Og'), 'E', 1700, 1.05, 1.0, 3, 1, 11, 9, {}],
      ['hidetada', t('德川秀忠', 'Tokugawa Hidetada'), t('秀', 'Hd'), 'E', 6000, .95, 1.1, 3, 1, 14, 11, { role: 'leash', crest: 'aoi', trait: t('第二代將軍。關原遲到過一次，這次早早就到了。', 'The second shogun. Late for Sekigahara, early this time.') }],
      ['toshitsune', t('前田利常', 'Maeda Toshitsune'), t('前', 'Mt'), 'E', 4400, 1.0, 1.0, 3, 1, 15, 9, { role: 'leash' }],
      ['tachibana', t('立花宗茂', 'Tachibana Muneshige'), t('立', 'Tc'), 'E', 900, 1.4, 1.2, 3, 1, 13, 12, { role: 'leash', duel: [94, 'a'], trait: t('關原時在西軍，後來被家康收用。', 'Fought for the West in 1600, later taken in by Ieyasu.') }],
      ['masamune', t('伊達政宗', 'Date Masamune'), t('伊', 'Dt'), 'E', 4200, 1.1, 1.05, 3, 2, 3, 12, { role: 'leash', duel: [85, 'f'], trait: t('獨眼龍。帶著騎馬鐵砲隊在旁邊觀察。', 'The One-Eyed Dragon. Watching from the flank with his mounted gunners.') }]],
  sk: {
    nobushige: { n: t('真田突擊', 'Sanada’s Charge'), act: 'charge', d: t('穿過槍陣直衝本陣：本回合機動 +2、不受敵軍牽制，攻擊大幅提升。跑得越漂亮威力越大。', 'Ride through the spears: movement +2, ignores enemy control zones, and a big attack bonus that grows with how cleanly you ride.'), ai: u => adjFoes(u, 6).some(e => e.id === 'ieyasu') || state.turn >= 4, run: u => { buff(u, { mov: 2, nozoc: 1, atk: 1.25 + .15 * sc(), mor: 1.3 + .1 * sc() }, 0); cheer(u, 15); return t('真田左衛門佐，來取大御所的首級！', 'Sanada Saemon-no-suke, here for the shogun’s head!'); } },
    katsunaga: { n: t('連破', 'Chain Break'), d: t('本回合攻擊 +35%；身邊每有一支敵軍，自己士氣 +8。', 'Attack +35% this turn; morale +8 for each adjacent enemy.'), ai: u => targets(u).some(x => !x.ranged), run: u => { buff(u, { atk: 1.35, mor: 1.2 }, 0); cheer(u, 8 * adjFoes(u, 1).length); return t('下一隊是誰？', 'Who’s next?'); } },
    akashi: { n: t('背後突襲', 'Strike from Behind'), d: t('本回合攻擊 +45%，2 格內敵軍士氣 -10。', 'Attack +45% this turn; enemies within 2: morale −10.'), ai: u => targets(u).some(x => !x.ranged), run: u => { buff(u, { atk: 1.45 }, 0); adjFoes(u, 2).forEach(e => e.morale -= 10); return t('主與我們同在。走！', 'The Lord is with us. Go!'); } },
    ieyasu: { n: t('大御所的馬印', 'The Shogun’s Standard'), d: t('4 格內友軍士氣 +15，自己防禦 +25%，持續到下回合。', 'Allies within 4: morale +15. Ieyasu: defense +25% until next turn.'), ai: u => adjFoes(u, 2).length >= 1, run: u => { allies(u, 4).forEach(a => cheer(a, 15)); buff(u, { df: 1.25 }, 1); return t('金扇馬印立好了！誰敢後退！', 'Raise the golden fan! Who dares step back!'); } },
    hidetada: { n: t('將軍之令', 'Shogun’s Order'), d: t('3 格內友軍攻擊 +20%、士氣 +10。', 'Allies within 3: attack +20%, morale +10.'), ai: u => allies(u, 3).length >= 2, run: u => { allies(u, 3).forEach(a => { cheer(a, 10); buff(a, { atk: 1.2 }, 0); }); return t('這次我沒有遲到。全軍前進！', 'I am not late this time. Forward!'); } },
    tadanao: { n: t('越前突進', 'Echizen Rush'), d: t('本回合攻擊 +30%、機動 +1，但防禦 -15%。', 'Attack +30%, movement +1, but defense −15% this turn.'), ai: u => targets(u).length > 0, run: u => { buff(u, { atk: 1.3, mov: 1, df: .85 }, 0); return t('昨天的恥辱，今天還！', 'Today I pay for yesterday’s shame!'); } },
    masamune: { n: t('騎馬鐵砲', 'Mounted Guns'), d: t('對 2 格內所有敵軍齊射，兵力 -7%、士氣 -8。', 'Fires on every enemy within 2: troops −7%, morale −8.'), ai: u => adjFoes(u, 2).length >= 1, run: u => { adjFoes(u, 2).forEach(e => hurt(u.side, e, .07, 8, t('騎馬鐵砲', 'Volley'))); if (!AUTO) gunfx(); return t('別擋路，獨眼的可不認人。', 'Out of the way. One eye can’t tell friend from foe.'); } }
  },
  sides: [
    { mode: 'osaka', side: 'W', foe: 0.8, last: 8, name: t('豐臣軍', 'Toyotomi'), face: 'nobushige', mvp: t('真田信繁', 'Sanada Nobushige'), boss: 'ieyasu', scene: 'osaka', plan: { E: 'push', W: 'sally' }, goalTxt: t('8 回合內擊潰德川家康', 'Rout Tokugawa Ieyasu within 8 turns'),
      intro: t('<p>護城河去年冬天就被填平了。城裡五萬人，城外十五萬人。</p><p>要贏只有一個辦法：<b>殺到家康面前</b>。你和部下換上紅色鎧甲，在茶臼山上看著南邊那面金扇馬印。</p>', '<p>The moats were filled in last winter. Fifty thousand inside, a hundred and fifty thousand outside.</p><p>There is one way to win: <b>reach Ieyasu</b>. You and your men put on red armor and look south from Mt. Chausu at his golden fan.</p>'),
      rule: t('8 回合內擊潰南邊的<b>德川家康</b>。真田信繁潰走則失敗。', 'Rout <b>Ieyasu</b> in the south within 8 turns. If Nobushige breaks, you lose.'),
      steps: [t('<b>毛利勝永</b>先打散正面的本多、小笠原', '<b>Mori Katsunaga</b> breaks Honda and Ogasawara in the center'), t('真田靠近後用<b>真田突擊</b>，可以從敵軍縫隙鑽過去', 'Once close, use <b>Sanada’s Charge</b> to slip between enemy companies'), t('<b>明石全登</b>藏在左邊樹林，繞到家康背後', '<b>Akashi</b> hides in the woods on the left. Send him behind Ieyasu')],
      tip() { const s = U('nobushige'); return !s.skUsed && hdist(s, U('ieyasu')) <= 6 ? t('🔥 家康就在前面！點<b>真田信繁</b>按「發動絕技」<b>真田突擊</b>', '🔥 Ieyasu is in reach! Select <b>Nobushige</b> and use <b>Sanada’s Charge</b>') : state.turn <= 1 ? t('🎯 目標是下方的<b>家康</b>，其他敵人能繞就繞', '🎯 Target <b>Ieyasu</b> at the bottom. Go around the rest if you can') : null; },
      evq: () => [{ t: [1, 1], c: () => 1, run: () => [t('請秀賴出馬', 'Call for Hideyori'), t('兒子大助站在旁邊', 'Your son Daisuke stands beside you'), t('<p>只要秀賴公在陣前露面，士兵就會拚命。可是派誰去請，他才會相信你不會倒戈？</p>', '<p>If Hideyori shows himself at the front, the men will fight like demons. But whom do you send, so that he trusts you?</p>'), U('nobushige'), null, { side: 'W', ai: 0, opts: [
        [t('派兒子大助回城（真田隊 -300 人；秀賴可能出馬）', 'Send your son Daisuke (−300 men; Hideyori may come out)'), () => { const s = U('nobushige'); s.troops -= 300; state.daisuke = 1; return t('大助一直回頭看，最後還是走了', 'Daisuke keeps looking back, but he goes'); }],
        [t('讓大助留在身邊（真田隊士氣全滿、攻擊 +10% 三回合）', 'Keep Daisuke with you (full morale, attack +10%, 3 turns)'), () => { const s = U('nobushige'); s.morale = 100; buff(s, { atk: 1.1 }, 6); return t('「父親，我跟您去。」', '“Father, I’m coming with you.”'); }]] }] },
        { t: [3, 3], c: () => state.daisuke, run: () => { const ok = Math.random() < .65; if (ok) units.forEach(u => { if (u.side === 'W' && u.state === 'active') { cheer(u, 20); buff(u, { atk: 1.12 }, 6); } }); return ok ? [t('秀賴出馬', 'Hideyori comes out'), t('全軍士氣 +20、攻擊 +12%（三回合）', 'All morale +20, attack +12% (3 turns)'), t('<p>城門開了。太閤的千成瓢簞馬印，隔了十七年又出現在戰場上。</p>', '<p>The castle gate opens. Hideyoshi’s thousand-gourd standard is back on a battlefield after seventeen years.</p>'), U('hideyori'), 'osaka'] : [t('城門沒有開', 'The gate stays shut'), t('秀賴被母親留住了', 'Hideyori’s mother held him back'), t('<p>大助沒有回來，城門也沒有開。</p>', '<p>Daisuke does not come back. Neither does the gate open.</p>'), U('hideyori')]; } }],
      logs: [[t('五月七日正午，天王寺口。', 'Noon, the seventh of the fifth month. Tennoji.'), 'k'], [t('真田信繁：「看到那面金扇了嗎？只看那裡。」', 'Nobushige: “See that golden fan? Look at nothing else.”'), 'k w']],
      grade() { const w = !alive('ieyasu') && alive('nobushige'), n = state.turn, i = U('ieyasu'), near = i.troops < i.max * .55; return { win: w, rank: w ? (n <= 5 ? t('特', 'S') : n <= 7 ? t('甲', 'A') : t('乙', 'B')) : near || state.kills.W >= 9000 ? t('丙', 'C') : '—', head: w ? t('家康的馬印倒下了', 'Ieyasu’s Standard Falls') : t('日本第一的武士', 'First Warrior of Japan'), sub: w ? t(`第 ${n} 回合擊潰家康本陣`, `Ieyasu’s camp broken on turn ${n}`) : near ? t('只差一步，家康逃過一劫', 'One step short. Ieyasu got away') : t('沒能殺到家康面前', 'You never reached Ieyasu') }; },
      hist: t('史實：真田隊三次衝進家康本陣，連馬印都被推倒，家康一度想要自盡。信繁最後力竭，在安居神社附近被討取。島津家的信裡寫他是「日本第一的武士」。隔天大坂城陷落。', 'History: Sanada’s men broke into Ieyasu’s camp three times and knocked down his standard; Ieyasu is said to have thought of killing himself. Exhausted, Nobushige was killed near Yasui Shrine. A Shimazu letter called him the first warrior of Japan. The castle fell the next day.'),
      rankTxt: t('評定：5 回合內擊潰家康「特」、7 回合內「甲」、8 回合內「乙」；沒擊潰但家康兵力低於 55% 或傷亡 ≥9000「丙」。', 'Rating: rout Ieyasu by turn 5 = S, by 7 = A, by 8 = B; otherwise Ieyasu below 55% strength or 9,000+ casualties = C.') },
    { mode: 'osakaE', side: 'E', foe: 0.85, last: 8, name: t('德川軍', 'Tokugawa'), face: 'ieyasu', mvp: t('德川家康', 'Tokugawa Ieyasu'), boss: 'nobushige', scene: 'osaka', plan: { E: 'push', W: 'sally' }, goalTxt: t('保住家康，8 回合內擊潰真田信繁', 'Keep Ieyasu safe and rout Nobushige within 8 turns'),
      intro: t('<p>你七十四歲了。打完這一仗，天下就不用再打仗。</p><p>兵力是對方的三倍，照理說不會輸。可是茶臼山上那片<b>紅色的隊伍</b>，正筆直看著你這邊。</p>', '<p>You are seventy-four. After this battle there will be no more battles.</p><p>You outnumber them three to one. You cannot lose. Yet that <b>company in red</b> on Mt. Chausu is staring straight at you.</p>'),
      rule: t('8 回合內擊潰<b>真田信繁</b>。家康本陣潰走則失敗。', 'Rout <b>Sanada Nobushige</b> within 8 turns. If Ieyasu’s camp breaks, you lose.'),
      steps: [t('家康身邊兵不多，先派人回來護衛', 'Ieyasu is thinly guarded. Bring someone back'), t('讓<b>松平忠直</b>從正面咬住真田隊', 'Pin Sanada from the front with <b>Matsudaira Tadanao</b>'), t('小心左邊樹林的<b>伏兵</b>', 'Watch the woods on the left for an <b>ambush</b>')],
      tip() { const s = U('nobushige'); return s.state === 'active' && hdist(s, U('ieyasu')) <= 4 ? t('⚠ 真田隊逼近本陣！把周圍的隊伍調回來包圍他', '⚠ Sanada is near your camp! Surround him') : state.turn <= 1 ? t('🛡 正面有三倍兵力，但本陣很空', '🛡 Three times their numbers, yet your own camp is nearly empty') : null; },
      evq: () => [{ t: [3, 3], c: () => alive('nobushige'), run: () => [t('馬印倒了', 'The standard is down'), t('旗本開始往後跑', 'Your own guards begin to run'), t('<p>紅色的隊伍撞進來，有人推倒了金扇馬印。上一次馬印倒下，是四十三年前的三方原。</p>', '<p>The red company crashes in and someone knocks over the golden fan. The last time that happened was forty-three years ago, at Mikatagahara.</p>'), U('ieyasu'), 'osaka', { side: 'E', ai: 1, opts: [
        [t('死守原地（家康隊防禦 +30%、士氣 -10，三回合）', 'Stand fast (Ieyasu defense +30%, morale −10, 3 turns)'), () => { const i = U('ieyasu'); i.morale -= 10; buff(i, { df: 1.3 }, 6); return t('「把旗立起來！」', '“Get that banner up!”'); }],
        [t('先往後退（家康機動 +2 兩回合，全軍士氣 -5）', 'Fall back first (Ieyasu movement +2, 2 turns; all morale −5)'), () => { units.forEach(u => { if (u.side === 'E' && u.state === 'active') u.morale -= 5; }); buff(U('ieyasu'), { mov: 2, nozoc: 1 }, 4); return t('輸贏不在這一刻。先活下來', 'This moment decides nothing. Live first'); }]] }] }],
      logs: [[t('五月七日正午，天王寺口。', 'Noon, the seventh of the fifth month. Tennoji.'), 'k'], [t('德川家康：「最後一次了。」', 'Ieyasu: “The last one.”'), 'k e']],
      grade() { const i = U('ieyasu'), w = !alive('nobushige') && alive('ieyasu'), n = state.turn, p = i.troops / i.max; return { win: w, rank: w ? (n <= 6 && p >= .7 ? t('特', 'S') : p >= .5 ? t('甲', 'A') : t('乙', 'B')) : state.kills.E >= 8000 && alive('ieyasu') ? t('丙', 'C') : '—', head: w ? t('元和偃武・戰國結束', 'The Wars Are Over') : t('馬印沒有再立起來', 'The Standard Never Rose Again'), sub: w ? t(`第 ${n} 回合擊潰真田隊・家康本陣剩 ${Math.round(p * 100)}%`, `Sanada routed on turn ${n} ・ Ieyasu’s camp at ${Math.round(p * 100)}%`) : alive('ieyasu') ? t('時限內沒能擊潰真田信繁', 'Nobushige was still standing at the end') : t('真田信繁衝破了本陣', 'Nobushige broke through your camp') }; },
      hist: t('史實：隔天大坂城陷落，豐臣家滅亡，戰國時代到這裡結束。家康隔年過世。', 'History: Osaka Castle fell the next day and the Toyotomi were gone. The age of warring states was over. Ieyasu died the following year.'),
      rankTxt: t('評定：6 回合內擊潰真田且本陣剩 70% 以上「特」；剩 50% 以上「甲」；其餘獲勝「乙」；沒擊潰但傷亡 ≥8000「丙」。', 'Rating: rout Sanada by turn 6 with 70%+ of the camp left = S; 50%+ left = A; other wins = B; no rout but 8,000+ casualties = C.') }]
});

/* ================= 引擎接線 ================= */
/* 東軍／西軍的字樣換成這一戰的雙方 */
{ const _l0 = _L; _L = function (s, ...v) { const o = _l0(s, ...v), B = typeof o === 'string' && L(); if (!B) return o;
  return EN ? o.replace(/\b([Tt]he )?(Eastern Army|Eastern|East)\b/g, B.E).replace(/\b([Tt]he )?(Western Army|Western|West)\b/g, B.W).replace(/Sekigahara: Decisive Battle/g, B.title).replace(/Sekigahara/g, B.place)
    : o.replace(/東軍/g, B.E).replace(/西軍/g, B.W).replace(/關原決戰/g, B.title).replace(/慶長五年九月十五日・天下分け目/g, B.sub).replace(/關原盆地/g, B.place); }; }
{ const _rs = renderStrat; renderStrat = function () { _rs(); if (L()) document.querySelectorAll('#stratBox > .hint').forEach(e => e.remove()); }; }   // 小早川與量表說明不適用
{ const _t = timeStr; timeStr = n => _t(n + ((L() || {}).t0 || 0)); }
{ const _ap = applyPlans; applyPlans = function () { if (!L()) return _ap(); if (state.plan.E === 'steady') units.forEach(u => { if (u.side === 'E' && u.state === 'active') cheer(u, 10); }); }; }
{ const _rt = renderTop; renderTop = function () { _rt(); const B = L(); if (!B) return; const w = document.getElementById('wx'), wet = state.wet && state.turn >= state.wet[0] && state.turn <= state.wet[1];
  w.textContent = fogNow() ? _L('濃霧（視野3格・無法射擊）') : wet ? t('大雨・鐵砲威力 -60%', 'Heavy rain ・ guns −60%') : B.wx;
  document.getElementById('clock').textContent = timeStr(state.turn); }; }
/* 梅雨：射擊威力 -60% */
{ const _c = calc; calc = function (a, d, ranged, rnd) { const p = _c(a, d, ranged, rnd); if (L() && ranged && state.wet && state.turn >= state.wet[0] && state.turn <= state.wet[1]) { p.dd = Math.round(p.dd * .4); p.da = Math.round(p.da * .4); } return p; }; }

function applyLevel(B, mode) {          // 開戰時把這一關的資料灌進遊戲（回標題會重新載入，不必還原）
  SN.E = B.E; SN.W = B.W; GEN.E = B.gen.E; GEN.W = B.gen.W; if (B.water) TER.w.n = B.water;
  B.U.forEach(d => { const x = d[11] || {}, id = d[0]; if (x.crest) CREST[id] = x.crest; else delete CREST[id]; if (x.duel) DUEL[id] = x.duel; if (x.line) LINES[id] = x.line; else if (!['honda'].includes(id)) delete LINES[id]; if (!B.sk[id] && id !== 'honda') delete SK[id]; });
  Object.assign(SK, B.sk);
  document.querySelectorAll('.topbar .str>span').forEach((e, i) => { if (i === 0) e.textContent = B.sE; else if (i === 1) e.textContent = B.sW; });
  document.body.classList.add('camp', 'camp-' + B.id);
}
let starting = null;
{ const _ss = startScn; startScn = async function (mode, diff) { const B = LV[mode]; if (!B) return _ss(mode, diff);
  starting = mode; applyLevel(B, mode); if (!AUTO) window.GSTAT && GSTAT('start'); return _ss(mode, diff); }; }
/* newGame 之後、第一次畫圖之前還沒有部隊；援軍等 startTurn 再處理，先移出場外 */
{ const _up = updPeak; updPeak = function () { if (starting && state && state.map && state.mode === starting) { const B = LV[starting], S = SCN[starting]; starting = null;
    if (S.foe && !state.foeSet) { state.foeSet = 1; units.forEach(u => { if (u.side !== S.side) u.troops = u.max = Math.round(u.troops * S.foe / 50) * 50; }); }   // 對手兵力係數（每個劇本各自調難度）
    state.fogEnd = B.fog; state.evq = S.evq ? S.evq() : []; state.jinba = 1; state.arr = [];
    B.U.forEach(d => { const x = d[11] || {}; if (!x.arr) return; const u = U(d[0]); state.arr.push({ t: x.arr, id: u.id, c: u.c, r: u.r }); Object.assign(u, { state: 'waver', group: 'reserve', c: -30, r: -30 }); }); }
  return _up(); }; }
{ const _st = startTurn; startTurn = async function () { if (L() && !state.over) { for (const a of state.arr || []) if (!a.done && state.turn >= a.t) { a.done = 1; const u = U(a.id);
      let at = null; for (let R = 0; R < 5 && !at; R++) for (let r = 0; r < H && !at; r++) for (let c = 0; c < W; c++) if (hdist({ c, r }, a) === R && !unitAt(c, r) && terr(c, r) !== 'w') { at = [c, r]; break; }
      if (!at) at = [a.c, a.r]; Object.assign(u, { state: 'active', group: null, c: at[0], r: at[1], home: { c: at[0], r: at[1] }, morale: 100 }); L().arrive(state, u); if (!AUTO) { renderAll(); horn(); await sleep(1300); } }
    if (state.wet && state.turn === state.wet[0]) tell(t('下雨了！火繩一根根熄掉，鐵砲威力大減！', 'Rain! The match cords hiss out one by one. Their guns are nearly useless!'), 'W');
    if (state.wet && state.turn === state.wet[1] + 1) tell(t('雨停了。織田軍重新點起火繩。', 'The rain stops. The Oda relight their match cords.'), 'E');
    updPeak(); }
  return _st(); }; }
{ const _cr = checkRout; checkRout = async function (u) { const was = u.state; const r = await _cr(u); if (L() && was === 'active' && u.state === 'routed') { const d = L().U.find(x => x[0] === u.id), f = d && d[11] && d[11].fall; if (f) tell(f, u.side, t('使番', 'Messenger')); } return r; }; }
/* 絕技有 act 的，先讓玩家自己動手 */
{ const _us = useSkill; useSkill = async function (u) { if (!L() || !canSkill(u)) return _us(u); const s = SK[u.id];
  state.act = null; if (s && s.act) { if (!AUTO && mineU(u)) { const b = busy; busy = true; state.act = await playAct(s.act, u); busy = b; } else state.act = 1 + Math.floor(Math.random() * 3) * (AUTO ? 1 : .75) | 0; }
  return _us(u); }; }
/* 三太刀：謙信與信玄第一次近身 */
{ const _at = attack; attack = async function (a, d, ranged, amb) {
  if (L() && L().id === 'kawa' && !ranged && !state.mitachi && [a.id, d.id].sort().join() === 'kenshin,shingen') {
    state.mitachi = 1; const K = U('kenshin'), S = U('shingen'); let n = 1 + Math.floor(Math.random() * 3) * .8 | 0;
    if (!AUTO) { roar(.8, 1.2); n = await playAct('mitachi', state.player === 'E' ? K : S); }
    if (AUTO || state.player === 'E') { const h = hurt('E', S, .02 + .035 * n, 5 + 7 * n, t('太刀', 'Sword')); tell(t(`謙信單騎闖進本陣！信玄隊折損 ${N(h)} 人，士氣大跌。`, `Kenshin rides alone into the camp! Shingen loses ${N(h)} men and his soldiers waver.`), 'E'); }
    else { const h = hurt('E', S, .09 - .025 * n, 20 - 6 * n); K.morale -= 7 * n; if (n >= 2) cheer(S, 10); tell(n >= 2 ? t('信玄坐著用軍配擋下了謙信的刀！武田軍士氣大振。', 'Still seated, Shingen turns Kenshin’s sword with his war fan! The Takeda roar.') : t(`謙信的刀砍中了信玄的肩膀！折損 ${N(h)} 人。`, `Kenshin’s blade finds Shingen’s shoulder! ${N(h)} men lost.`), n >= 2 ? 'W' : 'E'); }
    for (const e of [S, K]) if (e.state === 'active') await checkRout(e);
    if (state.over || a.state !== 'active' || d.state !== 'active') { a.attacked = a.moved = true; return; }
  }
  return _at(a, d, ranged, amb); }; }
/* 結局 */
{ const _se = scnEnd; scnEnd = async function (winner, why) { const B = L(); if (!B) return _se(winner, why); const S = SCN[state.mode], mode = state.mode;
  state.scnWin = winner; const g = S.grade(why), P = S.side;
  if (AUTO) { document.title = `RESULT scn ${mode} ${g.win ? 'win' : 'lose'} rank${g.rank} turn${state.turn} kills E${state.kills.E} W${state.kills.W} why${why}`; return; }
  updIntensity(); renderAll(); horn(); await sleep(1000);
  BATTLE = { head: g.head, sub: g.sub.replace(/<[^>]+>/g, ''), side: P, rank: g.rank, diff: DIFF[state.diff].n, time: timeStr(state.turn), mvp: S.mvp, kills: state.kills[P] };
  const i = CAMP.indexOf(B), nx = CAMP[i + 1], btns = [[t('回到標題', 'Title'), 0], [t('再打一次', 'Retry'), mode], [t('換邊打：', 'Switch: ') + SCN[S.other].name, S.other]]; if (nx) btns.push([t('下一戰：', 'Next: ') + nx.title, nx.sides[0].mode]);
  const res = await modal(`${sceneImg(S.scene)}<div class="mhead">${faceOf(U(S.face), 72)}<div><h2 class="${P === 'E' ? 'res-e' : 'res-w'}">${g.head}</h2><div class="mt" style="margin:0">${t('評定', 'Rating')} ${g.rank}・${DIFF[state.diff].n}</div></div></div><p>${g.sub}</p>
    <table><tr><th></th><th>${B.E}</th><th>${B.W}</th></tr><tr><td>${t('造成敵軍傷亡', 'Casualties inflicted')}</td><td>${N(state.kills.E)}</td><td>${N(state.kills.W)}</td></tr></table>
    <div class="quote">${S.hist}</div><p style="font-size:13.5px;color:var(--muted)">${S.rankTxt}</p>${SHAREBTN}${XPROMO}`, btns, 'scroll');
  if (res) location.href = location.pathname + '?pre=' + res + '&d=' + state.diff + (/[?&]lang=en/.test(location.search) ? '&lang=en' : '') + (/[?&]embed=1/.test(location.search) ? '&embed=1' : ''); else location.reload(); }; }

/* ================= 動手小關卡（全螢幕畫布；回傳 0～3）================= */
const ACT = {
  mitachiE: [t('三太刀', 'Three Strikes'), t('軍配露出空檔的那一邊會<b>發亮</b>，馬上砍過去', 'Slash the side that <b>lights up</b>, where his guard is open'), t('點左／中／右，或按 ← ↑ →', 'Tap left / middle / right, or ← ↑ →')],
  mitachiW: [t('軍配擋刀', 'Block the Blade'), t('看刀從哪一邊<b>亮起</b>，把軍配擋到那邊', 'Watch where the blade <b>gleams</b> and block that side'), t('點左／中／右，或按 ← ↑ →', 'Tap left / middle / right, or ← ↑ →')],
  volley: [t('輪番齊射', 'Rolling Volley'), t('等騎馬隊跑進<b>金色範圍</b>再開火，一共三排', 'Hold until the cavalry enters the <b>gold band</b>, then fire. Three ranks'), t('點畫面，或按空白鍵', 'Tap anywhere, or press Space')],
  charge: [t('突擊', 'Charge'), t('左右閃開<b>長槍</b>和<b>彈丸</b>，一路衝到本陣', 'Dodge the <b>spears</b> and <b>bullets</b> all the way to the camp'), t('點左半邊／右半邊，或按 ← →', 'Tap left / right half, or ← →')]
};
const css = document.createElement('style'); css.textContent = `
#act{position:fixed;inset:0;z-index:400;background:#1a1410;touch-action:none;user-select:none;-webkit-user-select:none}
#act canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#act .a-top{position:absolute;left:0;right:0;top:max(10px,env(safe-area-inset-top));text-align:center;pointer-events:none;color:#fff;text-shadow:0 1px 5px #000,0 0 14px #000;padding:0 64px}
#act .a-top b.n{display:block;font:900 clamp(20px,4.5vw,32px)/1.3 "Noto Serif TC",serif;letter-spacing:.15em}
#act .a-top span{font-size:clamp(14px,2.6vw,17px)} #act .a-top span b{color:#ffd76a} #act .a-top small{display:block;opacity:.85;font-size:13px}
#act .a-skip{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));min-height:40px;padding:4px 12px;background:rgba(0,0,0,.5);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:6px;font:inherit;font-size:14px;cursor:pointer}
.camp-row{grid-column:1/-1;display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr))}
.camp-card{position:relative;overflow:hidden;background:#fbf6e9;border:1px solid #c9b98f;border-radius:8px;text-align:left;color:#2a2118;display:flex;flex-direction:column;box-shadow:0 2px 8px rgba(0,0,0,.18)}
.camp-card .pic{height:118px;background:#4a3f33 center/cover;position:relative}
.camp-card .pic::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(20,14,8,.82))}
.camp-card h2{position:absolute;left:12px;right:12px;bottom:6px;z-index:1;margin:0;color:#fff;font-size:20px;text-shadow:0 1px 4px #000}
.camp-card h2 small{display:block;font-size:12.5px;font-weight:400;opacity:.9}
.camp-card .cs{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px}
.camp-card .cs button{display:grid;grid-template-columns:44px 1fr;gap:2px 8px;align-items:center;text-align:left;font:inherit;padding:8px;min-height:64px;cursor:pointer;background:#fff;border:2px solid #d8cba8;border-radius:6px;color:inherit}
.camp-card .cs button.e{border-color:#9db2d6}.camp-card .cs button.w{border-color:#dba79f}
.camp-card .cs button.on.e{background:#2d4777;color:#fff;border-color:#ffd76a}.camp-card .cs button.on.w{background:#962a22;color:#fff;border-color:#ffd76a}
.camp-card .cs b{font-size:16px;line-height:1.25}.camp-card .cs small{grid-column:1/-1;font-size:13px;line-height:1.4}
.camp-card .cs i{font-style:normal;font-size:12px;opacity:.8;margin-left:4px}
.camp-card .cs svg,.camp-card .cs img{width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:top}
@media(max-width:420px){.camp-card .cs{grid-template-columns:1fr}.camp-card .cs button{min-height:56px}}`;
document.head.appendChild(css);

function horse(g, x, y, s, ph, col, dir, flag) {      // 剪影騎馬武者（側面）
  g.save(); g.translate(x, y + Math.sin(ph * 2) * 3 * s); g.scale(s * dir, s); g.fillStyle = g.strokeStyle = col; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, 30, 12, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(18, -6); g.quadraticCurveTo(34, -20, 40, -32); g.lineTo(56, -22); g.lineTo(52, -16); g.lineTo(44, -18); g.quadraticCurveTo(38, 0, 24, 8); g.fill();
  g.lineWidth = 3; g.beginPath(); g.moveTo(-28, -4); g.quadraticCurveTo(-46, -10 + Math.sin(ph) * 5, -52, 6); g.stroke();
  g.lineWidth = 5; for (const [bx, o] of [[-20, 0], [-14, 2.4], [16, 1.2], [22, 3.6]]) { const a = Math.sin(ph + o) * .9; g.beginPath(); g.moveTo(bx, 6); g.lineTo(bx + Math.sin(a) * 14, 20); g.lineTo(bx + Math.sin(a) * 14 + Math.sin(a - .7) * 13, 34); g.stroke(); }
  g.beginPath(); g.moveTo(-9, -8); g.lineTo(-7, -30); g.lineTo(8, -30); g.lineTo(9, -8); g.fill(); g.beginPath(); g.arc(1, -37, 7.5, 0, 7); g.fill();
  g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -43); g.lineTo(-10, -54); g.moveTo(6, -43); g.lineTo(12, -54); g.stroke();
  g.lineWidth = 2.6; g.beginPath(); g.moveTo(-18, -12); g.lineTo(62, -30); g.stroke();
  if (flag) { g.lineWidth = 2; g.beginPath(); g.moveTo(-8, -26); g.lineTo(-13, -84); g.stroke(); g.fillStyle = flag; g.beginPath(); g.moveTo(-13, -84); g.quadraticCurveTo(-26, -80 + Math.sin(ph) * 3, -36, -83); g.lineTo(-33, -46); g.quadraticCurveTo(-22, -44, -10, -48); g.fill(); }
  g.restore();
}
function playAct(kind, u) {
  return new Promise(done => {
    const mit = kind === 'mitachi', atkSide = state.player === 'E', K = mit ? 'mitachi' + (atkSide ? 'E' : 'W') : kind, [nm, how, keys] = ACT[K];
    const o = document.createElement('div'); o.id = 'act'; o.innerHTML = `<canvas></canvas><div class="a-top"><b class="n">${nm}</b><span>${how}</span><small>${keys}</small></div><button class="a-skip" type="button">${t('略過', 'Skip')}</button>`; document.body.appendChild(o);
    const cv = o.querySelector('canvas'), g = cv.getContext('2d'); let w, h, raf, dead = false, T = 0, last = performance.now(), flash = 0, shk = 0, msg = null; const parts = [];
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); }; size(); addEventListener('resize', size);
    const end = n => { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('keydown', key, true); o.remove(); done(Math.max(0, Math.min(3, n))); };
    const say = (s, good) => { msg = { s, good, t: .8 }; };
    const spark = (x, y, n, c) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 260; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .5 + Math.random() * .4, c }); } };
    // 水墨素材：頭像白底用 multiply 疊上去；背景取場景圖的天空與遠山
    const im = src => { const i = new Image(); i.src = src; return i; }, rdy = i => i.complete && i.naturalWidth;
    const face = mit ? im(`img/p_${atkSide ? 'shingen' : 'kenshin'}.webp`) : null, far = mit ? null : im(`img/e_${state.map === 'naga' || kind === 'volley' ? 'naga' : 'osaka'}.jpg`);
    const farPic = (r, hh) => { if (!rdy(far)) return; const [x, y, W, H] = r, k = Math.max((w + 40) / W, (hh + 20) / H), a = (w + 40) / k, b = (hh + 20) / k; const sx = x > 0 ? Math.max(445, 545 - a / 2) : x + (W - a) / 2; g.drawImage(far, sx, y + H - b, a, b, -20, -20, w + 40, hh + 20); const sh = g.createLinearGradient(0, 0, 0, Math.min(hh, 120)); sh.addColorStop(0, 'rgba(30,22,14,.62)'); sh.addColorStop(1, 'rgba(30,22,14,0)'); g.fillStyle = sh; g.fillRect(-20, -20, w + 40, Math.min(hh, 120) + 20); };
    let G;
    /* 三太刀／軍配擋刀 */
    if (mit) G = { n: 0, ok: 0, st: 'wait', tm: 1.6, side: 1, hit: 0,
      tap(x) { if (this.st !== 'go') return; const s = x == null ? 1 : x; this.st = 'res'; this.tm = .85; this.pick = s; const good = s === this.side; if (good) { this.ok++; roar(.4, .4); } this.good = good; shk = good ? .25 : .45; flash = .16; spark(w / 2 + (s - 1) * w * .24, h * .5, good ? 34 : 12, good ? '#ffd76a' : '#c9c2b5'); say(good ? (atkSide ? t('砍中！', 'Hit!') : t('擋住了！', 'Blocked!')) : (atkSide ? t('被擋下', 'Blocked') : t('被砍中', 'Cut!')), good); },
      step(dt) { this.tm -= dt; if (this.tm > 0) return; if (this.st === 'wait') { this.st = 'go'; this.side = Math.floor(Math.random() * 3); this.tm = [1.25, 1.0, .85][this.n]; } else if (this.st === 'go') this.tap(-1); else { if (++this.n >= 3) return end(this.ok); this.st = 'wait'; this.tm = .45 + Math.random() * .6; } },
      draw() {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9d2c2'); gr.addColorStop(.6, '#b9ab92'); gr.addColorStop(1, '#6e5f49'); g.fillStyle = gr; g.fillRect(-20, -20, w + 40, h + 40);
        g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse((i * w * .3 + T * 18) % (w * 1.4) - w * .2, h * (.24 + i * .07), w * .28, 16, 0, 0, 7); g.fill(); }
        const s = Math.min(w / 560, h / 460), cx = w / 2, by = h * .93;
        if (rdy(face)) { const S = Math.min(h * .74, w * 1.02), hurt = this.st === 'res' && this.good === atkSide && this.pick >= 0, lean = atkSide ? 0 : this.st === 'res' ? S * .05 : 0; g.save(); g.globalCompositeOperation = 'multiply'; g.translate(cx + (hurt ? Math.sin(T * 60) * 7 : 0), h + 2 + lean + Math.sin(T * 2.2) * S * .008); g.drawImage(face, -S / 2, -S, S, S); g.restore(); }
        else if (atkSide) { // 對面坐著的信玄
          g.save(); g.translate(cx, by - 40 * s); g.scale(s * 1.35, s * 1.35); g.fillStyle = '#2b1a14'; g.beginPath(); g.moveTo(-86, 30); g.quadraticCurveTo(-78, -60, -38, -84); g.lineTo(38, -84); g.quadraticCurveTo(78, -60, 86, 30); g.fill();
          g.fillStyle = '#7c1f18'; for (let i = 0; i < 4; i++) g.fillRect(-34, -74 + i * 18, 68, 11);
          g.fillStyle = '#d8b48a'; g.beginPath(); g.ellipse(0, -108, 21, 25, 0, 0, 7); g.fill(); g.fillStyle = '#1c1410'; g.beginPath(); g.moveTo(-30, -112); g.quadraticCurveTo(0, -156, 30, -112); g.quadraticCurveTo(0, -124, -30, -112); g.fill();
          g.fillStyle = '#efe9dc'; g.beginPath(); g.moveTo(-30, -118); g.quadraticCurveTo(-54, -104, -46, -66); g.quadraticCurveTo(-30, -90, -24, -112); g.moveTo(30, -118); g.quadraticCurveTo(54, -104, 46, -66); g.quadraticCurveTo(30, -90, 24, -112); g.fill();
          g.fillStyle = '#e0b43c'; g.beginPath(); g.moveTo(-6, -138); g.lineTo(-30, -166); g.lineTo(-13, -134); g.moveTo(6, -138); g.lineTo(30, -166); g.lineTo(13, -134); g.fill();
          g.strokeStyle = '#1c1410'; g.lineWidth = 3; g.beginPath(); g.moveTo(-13, -110); g.lineTo(-5, -107); g.moveTo(13, -110); g.lineTo(5, -107); g.moveTo(-9, -94); g.quadraticCurveTo(0, -99, 9, -94); g.stroke(); g.restore();
        } else { // 馬上的謙信
          horse(g, cx - 20 * s, by - 110 * s, s * 3.1, T * 5, '#221a16', 1, '#f3efe4'); g.fillStyle = '#efeae0'; g.beginPath(); g.arc(cx - 17 * s, by - 226 * s, 25 * s, Math.PI, 0); g.lineTo(cx + 14 * s, by - 196 * s); g.lineTo(cx - 48 * s, by - 196 * s); g.fill(); }
        for (let i = 0; i < 3; i++) { const x = cx + (i - 1) * w * .24, y = h * .5, lit = this.st === 'go' && i === this.side; g.strokeStyle = lit ? '#ffd23e' : 'rgba(255,255,255,.38)'; g.lineWidth = lit ? 6 : 2; g.beginPath(); g.arc(x, y, Math.min(w * .1, 62) * (lit ? 1 + Math.sin(T * 22) * .06 : 1), 0, 7); g.stroke(); if (lit) { g.fillStyle = 'rgba(255,210,62,.3)'; g.fill(); if (!atkSide) { g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + (i - 1) * 46, y - 130 * s); g.lineTo(x, y + 12); g.stroke(); } } }
        // 軍配
        const fx = atkSide ? (this.st === 'go' ? (this.side + 1.5 + Math.sin(T * 9) * .3) % 3 - 1 : Math.sin(T * 3)) : (this.st === 'res' && this.pick >= 0 ? this.pick - 1 : 0), X = cx + fx * w * .24, Y = atkSide ? h * .58 : h * .8 - (this.st === 'res' ? h * .28 : 0);
        g.save(); g.translate(X, Y); g.rotate(fx * .35); g.fillStyle = '#231913'; g.beginPath(); g.ellipse(0, -34 * s, 40 * s, 46 * s, 0, 0, 7); g.fill(); g.fillStyle = '#e0b43c'; g.beginPath(); g.arc(0, -36 * s, 16 * s, 0, 7); g.fill(); g.fillStyle = '#5a3a20'; g.fillRect(-5 * s, 4 * s, 10 * s, 62 * s); g.restore();
        if (this.st === 'res' && this.tm > .5) { const x = cx + ((atkSide ? this.pick : this.side) - 1) * w * .24; g.strokeStyle = '#fff'; g.lineWidth = 12 * (this.tm - .5) * 3; g.beginPath(); g.moveTo(x + 120 * s, h * .2); g.quadraticCurveTo(x + 10, h * .46, x - 120 * s, h * .82); g.stroke(); }
        for (let i = 0; i < 3; i++) { g.fillStyle = i < this.n || (i === this.n && this.st === 'res') ? '#c0392b' : 'rgba(0,0,0,.35)'; g.fillRect(cx - 50 + i * 38, h - 22, 28, 8); }
      } };
    /* 輪番齊射 */
    else if (kind === 'volley') G = { n: 0, ok: 0, x: 1.15, st: 'go', tm: 0, smoke: [],
      tap() { if (this.st !== 'go' || this.x > 1.02) return; this.st = 'res'; this.tm = 1; const d = Math.abs(this.x - .5), good = d < .1; if (good) this.ok++; this.good = good; flash = .14; shk = .35; try { gunfx(7); } catch (e) { } for (let i = 0; i < 16; i++) this.smoke.push({ x: .2 + Math.random() * .06, y: .5 + Math.random() * .34, r: 10, t: 1.6 }); if (good) spark(w * this.x, h * .66, 40, '#3a2c20'); say(good ? t('命中！', 'Direct hit!') : this.x > .5 ? t('太早了', 'Too early') : t('太近了', 'Too late'), good); },
      step(dt) { if (this.st === 'go') { this.x -= dt * [.34, .43, .52][this.n]; if (this.x < .24) { this.good = false; this.st = 'res'; this.tm = 1; shk = .5; say(t('來不及了', 'Too late'), false); } } else { this.tm -= dt; if (!this.good) this.x -= dt * .1; if (this.tm <= 0) { if (++this.n >= 3) return end(this.ok); this.x = 1.18; this.st = 'go'; } } this.smoke.forEach(s => { s.t -= dt; s.r += dt * 60; s.x += dt * .05; }); this.smoke = this.smoke.filter(s => s.t > 0); },
      draw() {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8c9aa0'); gr.addColorStop(.45, '#d8d2bd'); gr.addColorStop(.46, '#8e8a58'); gr.addColorStop(1, '#5c5a35'); g.fillStyle = gr; g.fillRect(-20, -20, w + 40, h + 40);
        if (rdy(far)) farPic([0, 0, 820, 135], h * .46); else { g.fillStyle = '#5f6f62'; g.beginPath(); g.moveTo(0, h * .46); for (let i = 0; i <= 8; i++) g.lineTo(w * i / 8, h * (.4 - (i % 2 ? .07 : .02))); g.lineTo(w, h * .46); g.fill(); }
        g.fillStyle = '#7fa0a8'; g.beginPath(); g.moveTo(w * .66, h * .46); g.quadraticCurveTo(w * .6, h * .7, w * .7, h); g.lineTo(w * .76, h); g.quadraticCurveTo(w * .66, h * .7, w * .69, h * .46); g.fill();
        g.fillStyle = `rgba(255,205,60,${.32 + Math.sin(T * 6) * .08})`; g.fillRect(w * .4, h * .46, w * .2, h * .54); g.strokeStyle = '#ffd23e'; g.lineWidth = 3; g.strokeRect(w * .4, h * .46, w * .2, h * .54);
        const s = Math.min(w / 640, h / 420); const down = this.st === 'res' && this.good;
        for (let i = 0; i < 5; i++) { const y = h * (.56 + i * .085), x = w * this.x + ((i * 37) % 5 - 2) * 26 * s; if (down) { g.save(); g.globalAlpha = Math.max(0, this.tm); g.translate(x, y + 14 * s); g.rotate((1 - this.tm) * 1.4); horse(g, 0, 0, s * .85, 0, '#4a1712', -1, '#b3241a'); g.restore(); } else horse(g, x, y, s * .85, T * 13 + i, '#4a1712', -1, '#b3241a'); }
        g.strokeStyle = '#4b3520'; g.lineWidth = 7 * s; for (let i = 0; i < 8; i++) { const y = h * (.5 + i * .062); g.beginPath(); g.moveTo(w * .25, y + 40 * s); g.lineTo(w * .25 + 8 * s, y - 34 * s); g.stroke(); } g.lineWidth = 5 * s; for (const k of [.2, .235]) { g.beginPath(); g.moveTo(w * (k + .03), h * .46); g.lineTo(w * (k + .025), h); g.stroke(); }
        for (let i = 0; i < 7; i++) { const y = h * (.55 + i * .065), x = w * .17 - (i % 2) * 34 * s; g.fillStyle = '#26324a'; g.beginPath(); g.ellipse(x, y, 11 * s, 17 * s, 0, 0, 7); g.fill(); g.fillStyle = '#1a1410'; g.beginPath(); g.moveTo(x - 17 * s, y - 14 * s); g.lineTo(x, y - 30 * s); g.lineTo(x + 17 * s, y - 14 * s); g.fill(); g.strokeStyle = '#1a1410'; g.lineWidth = 4 * s; g.beginPath(); g.moveTo(x, y - 6 * s); g.lineTo(x + 46 * s, y - 8 * s); g.stroke(); if (this.st === 'res' && this.tm > .86) { g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(x + 54 * s, y - 8 * s, 13 * s, 0, 7); g.fill(); } }
        this.smoke.forEach(p => { g.fillStyle = `rgba(240,236,225,${Math.min(.5, p.t * .4)})`; g.beginPath(); g.arc(w * p.x, h * p.y, p.r, 0, 7); g.fill(); });
        for (let i = 0; i < 3; i++) { g.fillStyle = i < this.n ? '#6b5a44' : i === this.n ? '#ffd23e' : 'rgba(0,0,0,.35)'; g.fillRect(w / 2 - 50 + i * 38, h - 20, 28, 8); }
      } };
    /* 突擊 */
    else G = { x: 1, px: 1, d: 0, hit: 0, obs: [], nx: .9, inv: 0,
      tap(s, dir) { const v = dir != null ? dir : s; this.x = Math.max(0, Math.min(2, this.x + v)); },
      step(dt) { this.d += dt; this.px += (this.x - this.px) * Math.min(1, dt * 14); this.inv -= dt; this.nx -= dt; if (this.nx <= 0 && this.d < 8.2) { this.nx = .78 - this.d * .035; const a = Math.floor(Math.random() * 3), two = this.d > 3 && Math.random() < .5, b = (a + 1 + Math.floor(Math.random() * 2)) % 3; this.obs.push({ l: a, z: 0, k: Math.random() < .55 ? 'spear' : 'ball' }); if (two) this.obs.push({ l: b, z: 0, k: 'spear' }); }
        this.obs.forEach(q => { const was = q.z; q.z += dt * (.62 + this.d * .035); if (was < .84 && q.z >= .84 && Math.abs(q.l - this.px) < .55 && this.inv <= 0) { this.hit++; this.inv = .6; shk = .45; flash = .12; spark(w / 2 + (this.px - 1) * Math.min(w, h) * .26, h * .8, 24, '#b3241a'); say(t('中槍！', 'Hit!'), false); } }); this.obs = this.obs.filter(q => q.z < 1.15); if (this.d > 9.6) end(3 - this.hit); },
      draw() {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e0a45a'); gr.addColorStop(.34, '#f0d9a6'); gr.addColorStop(.35, '#a48a58'); gr.addColorStop(1, '#6c5533'); g.fillStyle = gr; g.fillRect(-20, -20, w + 40, h + 40);
        const cx = w / 2, U = Math.min(w, h * 1.1), hz = h * .34, P = (l, z) => { const e = z * z; return [cx + (l - 1) * U * (.05 + .24 * e), hz + (h * .92 - hz) * e, .16 + e]; };
        farPic(state.map === 'naga' ? [0, 0, 820, 135] : [445, 0, 375, 158], hz);
        const big = .5 + Math.min(1, this.d / 9) * 1.5; g.fillStyle = '#4a3b2b'; for (let i = -6; i <= 6; i++) { g.fillRect(cx + i * 22 * big, hz - 24 * big, 2 * big, 26 * big); } g.fillStyle = '#e8dcc0'; g.fillRect(cx - 70 * big, hz - 16 * big, 140 * big, 17 * big); g.fillStyle = state.map === 'naga' ? '#e8c23c' : '#e0b43c'; g.beginPath(); g.moveTo(cx, hz - 16 * big); g.arc(cx, hz - 16 * big, 24 * big, Math.PI * 1.2, Math.PI * 1.8); g.fill();
        g.strokeStyle = 'rgba(60,40,20,.28)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const z = ((i / 9 + T * .7) % 1), [x, y, s] = P(1, z); g.beginPath(); g.moveTo(cx - U * .5 * s, y); g.lineTo(cx - U * .42 * s, y); g.moveTo(cx + U * .42 * s, y); g.lineTo(cx + U * .5 * s, y); g.stroke(); }
        g.strokeStyle = 'rgba(255,255,255,.2)'; for (const l of [.5, 1.5]) { const a = P(l, 0), b = P(l, 1.1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
        const drawO = q => { const [x, y, s] = P(q.l, q.z), k = U / 620 * s; if (q.k === 'ball') { g.fillStyle = '#1a1410'; g.beginPath(); g.arc(x, y - 60 * k, 15 * k, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,170,60,.8)'; g.lineWidth = 7 * k; g.beginPath(); g.moveTo(x, y - 76 * k); g.lineTo(x + (cx - x) * .1, y - 130 * k); g.stroke(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y, 20 * k, 6 * k, 0, 0, 7); g.fill(); }
          else for (const dx of [-34, 0, 34]) { g.fillStyle = '#26324a'; g.beginPath(); g.ellipse(x + dx * k, y - 30 * k, 15 * k, 28 * k, 0, 0, 7); g.fill(); g.fillStyle = '#14100c'; g.beginPath(); g.moveTo(x + (dx - 20) * k, y - 56 * k); g.lineTo(x + dx * k, y - 78 * k); g.lineTo(x + (dx + 20) * k, y - 56 * k); g.fill(); g.strokeStyle = '#3a2a18'; g.lineWidth = 4 * k; g.beginPath(); g.moveTo(x + dx * k, y - 26 * k); g.lineTo(x + dx * k * .8, y - 128 * k); g.stroke(); g.fillStyle = '#e9e9e9'; g.beginPath(); g.moveTo(x + dx * k * .8 - 5 * k, y - 126 * k); g.lineTo(x + dx * k * .8, y - 152 * k); g.lineTo(x + dx * k * .8 + 5 * k, y - 126 * k); g.fill(); } };
        this.obs.filter(q => q.z < .84).forEach(drawO);
        const [x, y] = P(this.px, .92), k = U / 520, b = Math.sin(T * 16) * 5 * k; if (this.inv <= 0 || Math.floor(T * 18) % 2) { g.save(); g.translate(x, y + b); g.rotate((this.x - this.px) * .28); g.scale(k, k);
          g.strokeStyle = '#231913'; g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 15, -20); g.lineTo(s * (18 + Math.sin(T * 16 + s) * 5), 14 - Math.max(0, Math.sin(T * 16 + s * 1.6)) * 16); g.stroke(); }
          g.fillStyle = '#3a2418'; g.beginPath(); g.ellipse(0, -36, 27, 32, 0, 0, 7); g.fill(); g.fillStyle = '#17100c'; g.beginPath(); g.moveTo(-5, -44); g.quadraticCurveTo(Math.sin(T * 9) * 12, -10, 0, 8); g.lineTo(8, -44); g.fill();
          g.fillStyle = '#a3231b'; g.beginPath(); g.moveTo(-25, -58); g.lineTo(-21, -104); g.lineTo(21, -104); g.lineTo(25, -58); g.fill(); g.fillStyle = '#e0b43c'; for (let i = 0; i < 3; i++) g.fillRect(-20, -96 + i * 13, 40, 3);
          g.fillStyle = '#a3231b'; g.beginPath(); g.arc(0, -116, 16, 0, 7); g.fill(); g.fillStyle = '#e0b43c'; g.beginPath(); g.moveTo(-9, -126); g.quadraticCurveTo(-30, -134, -32, -156); g.quadraticCurveTo(-18, -142, -4, -132); g.moveTo(9, -126); g.quadraticCurveTo(30, -134, 32, -156); g.quadraticCurveTo(18, -142, 4, -132); g.fill();
          g.strokeStyle = '#2a1c10'; g.lineWidth = 4; g.beginPath(); g.moveTo(34, -40); g.lineTo(48, -190); g.stroke(); g.fillStyle = '#e9e9e9'; g.beginPath(); g.moveTo(44, -188); g.lineTo(50, -220); g.lineTo(53, -188); g.fill(); g.restore(); }
        this.obs.filter(q => q.z >= .84).forEach(q => { g.globalAlpha = Math.max(0, 1 - (q.z - .84) * 3.5); drawO(q); g.globalAlpha = 1; });
        g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(cx - 90, h - 20, 180, 8); g.fillStyle = '#ffd23e'; g.fillRect(cx - 90, h - 20, 180 * Math.min(1, this.d / 9.6), 8);
      } };
    const key = e => { const k = e.key; if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'Enter'].includes(k)) return; e.preventDefault(); e.stopPropagation(); if (e.repeat) return; if (mit) { const s = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2 }[k]; if (s != null) G.tap(s); } else if (kind === 'volley') G.tap(); else if (k === 'ArrowLeft') G.tap(0, -1); else if (k === 'ArrowRight') G.tap(0, 1); };
    addEventListener('keydown', key, true);
    cv.addEventListener('pointerdown', e => { e.preventDefault(); if (mit) G.tap(e.clientX < w * .38 ? 0 : e.clientX > w * .62 ? 2 : 1); else if (kind === 'volley') G.tap(); else G.tap(0, e.clientX < w / 2 ? -1 : 1); });
    o.querySelector('.a-skip').onclick = () => end(1);
    window._act = G;
    const loop = now => { if (dead) return; const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; G.step(dt); if (dead) return; shk = Math.max(0, shk - dt); g.save(); if (shk) g.translate((Math.random() - .5) * shk * 34, (Math.random() - .5) * shk * 34); G.draw(); 
      parts.forEach(p => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; g.fillStyle = p.c; g.fillRect(p.x, p.y, 4, 4); }); for (let i = parts.length; i--;) if (parts[i].t <= 0) parts.splice(i, 1); g.restore();
      if (flash > 0) { flash -= dt; g.fillStyle = `rgba(255,255,255,${Math.max(0, flash) * 4})`; g.fillRect(0, 0, w, h); }
      if (msg) { const my = Math.max(h * .36, 142); msg.t -= dt; g.font = `900 ${Math.min(58, w * .11, h * .1)}px "Noto Serif TC",serif`; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(msg.s, w / 2, my); g.fillStyle = msg.good ? '#ffd76a' : '#f0a49b'; g.fillText(msg.s, w / 2, my); if (msg.t <= 0) msg = null; }
      raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  });
}

FACES.push('kenshin', 'shingen', 'nobunaga', 'katsuyori');
/* ================= 標題卡片與網址直開 ================= */
(() => {
  const qs = location.search, au = (qs.match(/[?&]scn=(\w+)/) || [])[1], pre = (qs.match(/[?&]pre=(\w+)/) || [])[1];
  if (AUTO) { if (LV[au]) startScn(au, +(qs.match(/[?&]d=(\d)/) || [0, 1])[1]); return; }
  if (LV[pre]) setTimeout(() => { auInit(); startScn(pre, +(qs.match(/[?&]d=(\d)/) || [0, 1])[1]); }, 80);
  const sides = document.querySelector('.sides'); if (!sides) return;
  const hd = document.createElement('div'); hd.className = 't-group'; hd.textContent = t('戰國戰役集：另外三場大戰（兩邊都能打）', 'Sengoku Battles: three more great battles, playable from both sides');
  const best = (() => { try { return bestLoad(); } catch (e) { return {}; } })();
  const cards = CAMP.map(B => { const c = document.createElement('div'); c.className = 'camp-card r'; c.innerHTML = `<div class="pic" style="background-image:url(img/e_${B.sides[0].scene}.jpg)"><h2>${B.title}<small>${B.sub}</small></h2></div><div class="cs">${B.sides.map(S => `<button type="button" class="${S.side.toLowerCase()}" data-camp="${S.mode}">${hasFace(S.face) ? `<img src="img/p_${S.face}.webp" alt="">` : crest(((B.U.find(d => d[0] === S.face)[11]) || {}).crest || 'char', S.name[0], 44, '#f6f0e1', S.side === 'E' ? '#2d4777' : '#962a22')}<b>${S.name}${best[S.mode] ? `<i>${best[S.mode]}</i>` : ''}</b><small>${S.goalTxt}</small></button>`).join('')}</div>`; return c; });
  const multi = [...sides.querySelectorAll('.t-group')].find(x => /多人|Multiplayer/i.test(x.textContent));
  const rowEl = document.createElement('div'); rowEl.className = 'camp-row'; rowEl.append(...cards);
  [hd, rowEl].forEach(e => multi ? sides.insertBefore(e, multi) : sides.appendChild(e));
  const sb = document.getElementById('startBtn'), old = sb.onclick, all = sides.querySelectorAll('[data-camp]');
  all.forEach(b => b.onclick = () => { chosenSide = 'C'; sb.dataset.camp = b.dataset.camp; document.querySelectorAll('.side-card').forEach(x => x.classList.remove('on')); all.forEach(x => x.classList.toggle('on', x === b)); sb.disabled = false; const S = SCN[b.dataset.camp]; sb.textContent = t('出陣：', 'March: ') + S.title;
    const bar = document.querySelector('.t-bar'), p = document.querySelector('.t-pick'); if (bar) bar.classList.remove('idle'); if (p) p.textContent = _L('已選：') + S.title + '・' + S.name; });
  document.querySelectorAll('.side-card').forEach(c => c.addEventListener('click', () => { all.forEach(x => x.classList.remove('on')); delete sb.dataset.camp; }));
  sb.onclick = () => { if (!sb.dataset.camp) return old(); auInit(); musicStart(); startScn(sb.dataset.camp, chosenDiff); };
})();
window._camp = { playAct, LV, CAMP };
})();
