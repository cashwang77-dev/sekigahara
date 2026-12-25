// 關原決戰：本週天下大勢（全部玩家的勝場）、軍帖。
// 詞句表只能往後加，不能改順序或刪除：線上存的是編號，改了舊留言會變成別句。
PLAZA.init({
  game: 'sekigahara', en: function () { return LANG === 'en'; },
  theme: { bg: '#fff8e6', fg: '#3a2a1c', accent: '#8c2f1b', on: '#fff8e6', line: '#cbb48a', btn: '#f3e6c6', radius: '8px' },
  words: {
    who: [['小早川秀秋', 'Kobayakawa'], ['吉川廣家', 'Kikkawa'], ['島津義弘', 'Shimazu'], ['本多忠勝', 'Honda Tadakatsu'], ['島左近', 'Shima Sakon'], ['大谷吉繼', 'Otani Yoshitsugu'], ['宇喜多秀家', 'Ukita'], ['福島正則', 'Fukushima'], ['黑田長政', 'Kuroda'], ['井伊直政', 'Ii Naomasa']],
    place: [['松尾山', 'Mt. Matsuo'], ['南宮山', 'Mt. Nangu'], ['笹尾山', 'Mt. Sasao'], ['天滿山', 'Mt. Tenma'], ['中央的盆地', 'the central basin']],
    do: [['先佔住高地', 'take the high ground first'], ['把騎馬隊留到後面', 'save the cavalry for later'], ['讓鐵砲先開火', 'let the guns fire first'], ['不要急著進攻', 'do not rush the attack'], ['早點派人去勸', 'send your envoys early'], ['把受傷的隊伍撤下來', 'pull back the wounded units']]
  },
  lines: [
    [['小心{0}。', 'Beware of {0}.'], 'who'],
    [['{0}救了我一整場。', '{0} saved my whole battle.'], 'who'],
    [['我等{0}，等到申刻。', 'I waited for {0} until the very end.'], 'who'],
    [['盯緊{0}。', 'Keep your eyes on {0}.'], 'place'],
    [['勝負在{0}就定了。', 'It was decided at {0}.'], 'place'],
    [['{0}。', 'My advice: {0}.'], 'do'],
    [['{0}那邊，{1}。', 'Around {0}, {1}.'], 'place', 'do'],
    [['東軍的各位，明天再戰。', 'To the Eastern Army: again tomorrow.']],
    [['西軍的各位，明天再戰。', 'To the Western Army: again tomorrow.']],
    [['打得好。', 'Well fought.']]
  ]
});
window.PZ_SEKI = function (winner) {
  var c = document.getElementById('mcard'), s = c && c.querySelector('.sharebtn'); if (!s || !PLAZA.on) return;
  var h = document.createElement('div'); s.closest('p').before(h);
  PLAZA.poll(h, { id: 'war-' + PLAZA.week(), again: true, mine: winner === 'E' ? 0 : 1, title: ['本週的天下大勢', "This week's war"], sub: ['把這一戰的結果，算進所有玩家的戰績。星期一重新開始。', 'Add this result to the war fought by all players. Resets every Monday.'], see: ['報上戰果', 'Report this battle'], opts: [['東軍勝', 'East wins'], ['西軍勝', 'West wins']] });
  PLAZA.wall(h, PZ_CAMP);
};
window.PZ_CAMP = { id: 'camp', title: ['軍帖', 'Camp notes'], sub: ['其他玩家留給下一位主帥的話。', 'Words other players left for the next commander.'], btn: ['打開軍帖', 'Read the notes'] };
