/* ================= v16 書狀戰：天下分歧的六十日（2026-12-19）=================
   決戰之前的外交篇。七旬時間，每旬三名使者；看穿每位大名在乎什麼，用信說服他。
   結果帶進本戰：小早川／脇坂／南宮山的去就、諸將士氣、兵力，甚至援軍（榊原康政或立花宗茂）。 */
(() => {
'use strict';
if (AUTO) return;
const t = (z, e) => LANG === 'en' ? e : z, $ = s => root.querySelector(s), E_ = 'E', cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = n => Math.random() * n;
const st = document.createElement('style'); st.textContent = `
.t-pre{grid-column:1/-1;margin:14px auto;max-width:980px;display:flex;gap:16px;align-items:center;padding:14px 18px;background:linear-gradient(100deg,#2a1c12,#4a2f1c 60%,#2a1c12);border:2px solid #c9a24a;color:#f6ecd4;box-shadow:0 8px 24px rgba(40,20,5,.35);flex-wrap:wrap}
.t-pre h2{font:700 23px/1.3 var(--brush);letter-spacing:.1em;margin:0;color:#f0cf7c}.t-pre p{margin:4px 0 0;font-size:14.5px;line-height:1.65;color:#e6d8ba}.t-pre>div:first-child{flex:1 1 340px}.t-pre .go2{display:flex;gap:8px;flex-wrap:wrap}
.t-pre button{font:700 16px var(--brush);padding:11px 18px;border:1px solid #f0cf7c;color:#fff;cursor:pointer;letter-spacing:.08em}.t-pre .e{background:#2d4777}.t-pre .w{background:#962a22}.t-pre .c{background:#6a5224}.t-pre button:hover{filter:brightness(1.2)}
#pre{position:fixed;inset:0;z-index:40;background:#1b120b url(img/e_council.jpg) center/cover;color:#2a1d12;font-family:var(--brush);display:grid;grid-template:auto 1fr auto/1fr 390px;gap:12px;padding:12px;animation:preIn .6s both;overflow:auto}
#pre:before{content:'';position:fixed;inset:0;background:rgba(22,13,6,.8);z-index:-1}
@keyframes preIn{from{opacity:0}}
#pre .ph{grid-column:1/-1;display:flex;align-items:center;gap:18px;color:#f3e4c0;flex-wrap:wrap}#pre .ph b{font-size:24px;letter-spacing:.12em;color:#f0cf7c}#pre .ph .sp{flex:1}#pre .ph small{font-size:15px}
#pre .ph i{display:inline-block;width:18px;height:24px;margin-right:4px;background:#f6ecd4;border:1px solid #7a5a35;border-left:5px solid #b8322c;vertical-align:middle;transition:.3s}#pre .ph i.u{opacity:.22;transform:translateY(6px)}
#pre .ph button{background:none;border:1px solid #b99a5a;color:#f3e4c0;font:inherit;font-size:14px;padding:5px 12px;cursor:pointer}
#pre .pm{position:relative;background:radial-gradient(circle at 50% 45%,#f3e8cd,#dcc798 78%,#bd9f68);border:3px solid #3b2a1c;outline:1px solid #c9a24a;outline-offset:-9px;overflow:hidden;min-height:200px}
#pre .pm svg{position:absolute;inset:0;width:100%;height:100%}
#pre .pin{cursor:pointer}#pre .pin text{font:700 17px var(--brush);paint-order:stroke;stroke:#f3e8cd;stroke-width:5px}#pre .pin.on circle.h{animation:pinp 1.2s infinite}@keyframes pinp{0%{r:8;opacity:.9}100%{r:30;opacity:0}}
#pre .lt{offset-rotate:0deg}
#pre .pc{display:grid;grid-template-columns:repeat(7,1fr);gap:9px;grid-column:1}
#pre .pcd{background:#f6ecd4;border:2px solid #5a4426;cursor:pointer;padding:0 0 7px;text-align:center;font:inherit;color:inherit;transition:.2s;position:relative;min-width:0}#pre .pcd:hover{transform:translateY(-4px)}#pre .pcd.on{border-color:#e5b93c;box-shadow:0 0 0 2px #e5b93c,0 8px 18px rgba(0,0,0,.5);transform:translateY(-6px)}
#pre .pcd img{width:100%;aspect-ratio:1.15;object-fit:cover;object-position:50% 12%;display:block}#pre .pcd b{display:block;font-size:15px;line-height:1.5;white-space:nowrap;overflow:hidden}#pre .pcd small{font-size:12px;color:#7a6242;display:block;height:16px;overflow:hidden}
.gm{height:9px;margin:4px 7px 0;background:linear-gradient(90deg,#2d4777,#7f93b8 34%,#d9cba4 50%,#c98a7d 66%,#962a22);position:relative;border-radius:5px}.gm u{position:absolute;top:-3px;height:15px;background:rgba(255,250,230,.6);border:1.5px solid #2a1d12;border-radius:4px;transition:left .8s,width .8s}
#pre .pd{grid-column:2;grid-row:2/4;background:#f6ecd4;border:3px solid #3b2a1c;padding:14px 16px;overflow:auto;display:flex;flex-direction:column;gap:10px;min-height:0}
#pre .pd .hd{display:flex;gap:12px;align-items:center}#pre .pd .hd img{width:96px;height:96px;object-fit:cover;object-position:50% 10%;border:2px solid #5a4426}#pre .pd h3{margin:0;font-size:23px;letter-spacing:.08em}#pre .pd .ro{font-size:14px;color:#d9c69a;line-height:1.5}
#pre .rp{background:#fffaf0;border-left:4px solid #b8322c;padding:10px 13px;font-size:16px;line-height:1.8;min-height:92px}#pre .rp em{font-style:normal;color:#b8322c;font-weight:700}
#pre .ar{display:grid;grid-template-columns:1fr 1fr;gap:7px}#pre .ar button{font:700 16px var(--brush);padding:9px 8px;border:1.5px solid #5a4426;background:#fffaf0;cursor:pointer;text-align:left;line-height:1.3}#pre .ar button small{display:block;font-weight:400;font-size:12.5px;color:#7a6242}#pre .ar button:hover:not(:disabled){background:#2a1d12;color:#f6ecd4}#pre .ar button:disabled{opacity:.4;cursor:default}
#pre .ar .w2{grid-column:1/-1}#pre .stk{font-size:13.5px;color:#7a6242;line-height:1.6}#pre .nx{margin-top:auto;background:#8c2321;color:#fff;border:2px solid #c9a24a;font:700 18px var(--brush);padding:11px;cursor:pointer;letter-spacing:.12em}
#pre .gain{position:absolute;left:50%;top:30%;font-size:26px;font-weight:700;transform:translateX(-50%);animation:btx 1.5s both;-webkit-text-stroke:4px #fff8e6;paint-order:stroke fill;pointer-events:none;z-index:3}
#modal{z-index:60}
@media(max-width:980px){#pre{display:flex;flex-direction:column;flex-wrap:nowrap;padding:8px;gap:8px}#pre .ph{gap:8px 12px}#pre .ph b{font-size:19px}#pre .pm{flex:none;height:150px;min-height:0}#pre .pc{display:flex;overflow-x:auto;flex:none;padding:6px 2px}#pre .pcd{flex:0 0 86px}#pre .pd{flex:none;overflow:visible}#pre .pd .hd img{width:70px;height:70px}}
@media(max-width:980px) and (orientation:landscape){#pre{display:grid;grid-template:auto 1fr/1fr 340px}#pre .pm{display:none}#pre .pc{grid-column:1;grid-row:2;display:grid;grid-template-columns:repeat(4,1fr);overflow:auto}#pre .pd{grid-row:2;overflow:auto}}
`; document.head.appendChild(st);

const ARG = { gi: [t('曉以大義', 'Duty'), t('太閤遺命、豐臣公儀', 'The Taikō\'s will')], ri: [t('許以實利', 'Profit'), t('領地、恩賞、前程', 'Land and reward')], wi: [t('示以兵威', 'Might'), t('大勢所趨、後果自負', 'See who is winning')], jo: [t('動之以情', 'Sentiment'), t('舊誼、體諒、尊重', 'Old ties, respect')] };
/* 去就：0＝東軍 100＝西軍。like／hate 要靠來信的口氣看出來（或派忍者探底） */
const WHO = [
  { id: 'koba', n: t('小早川秀秋', 'Kobayakawa Hideaki'), p: [432, 318], pl: t('伏見', 'Fushimi'), v: 50, like: 'jo', hate: 'wi', ro: t('筑前名島　一萬五千', 'Najima, 15,000 men'), ef: t('決定松尾山大軍的去就', 'Decides the army on Mt. Matsuo'),
    hint: [t('「……從小到大，每個人都在教訓我。太閤、三成、還有那些老臣。沒有人問過我怎麼想。」', '"All my life people have lectured me. No one ever asked what I think."'), t('「朝鮮的事，我明明拚了命，換來的卻是減封。你們懂什麼叫委屈嗎？」', '"I fought my heart out in Korea, and they cut my lands for it."')],
    good: t('「你是第一個……這樣跟我說話的人。我會記住。」', '"You are the first to speak to me like this. I will remember."'), bad: t('「又來威脅我？你們都一樣！」信紙被揉成一團。', '"Threats again? You are all the same!" The letter is crushed.'), mid: t('「我知道了。讓我再想想。」', '"I see. Let me think."') },
  { id: 'wakisaka', n: t('脇坂安治', 'Wakisaka Yasuharu'), p: [452, 262], pl: t('近江', 'Ōmi'), v: 48, like: 'ri', hate: 'gi', ro: t('淡路洲本　與朽木、小川、赤座同進退', 'Sumoto, with three allied lords'), ef: t('決定松尾山麓四將的去就', 'Decides the four lords below Mt. Matsuo'),
    hint: [t('「大道理就免了。我有三百多口家臣要吃飯。」', '"Spare me the sermon. I have three hundred retainers to feed."'), t('「賤岳七本槍？都是陳年往事了。現在的我，只看帳本。」', '"The Seven Spears? Old tales. These days I read ledgers."')],
    good: t('「這個數字……可以談。」他把信收進了袖裡。', '"This figure… we can talk." He tucks the letter into his sleeve.'), bad: t('「義？義能當飯吃嗎？」', '"Duty? Can one eat duty?"'), mid: t('「嗯，信我收下了。」', '"Hm. I have your letter."') },
  { id: 'kikkawa', n: t('吉川廣家', 'Kikkawa Hiroie'), p: [424, 352], pl: t('大坂', 'Osaka'), v: 40, like: 'wi', hate: 'ri', ro: t('毛利家重臣　出雲富田', 'Mōri clan elder, Toda'), ef: t('決定南宮山毛利大軍會不會下山', 'Decides whether the Mōri come down Mt. Nangū'),
    hint: [t('「惠瓊那個和尚，要把毛利家一百二十萬石賭在一場沒有勝算的仗上！」', '"That monk Ekei is gambling the whole Mōri domain on a war he cannot win!"'), t('「我不要什麼恩賞。我只想知道——最後會是誰贏？」', '"I want no reward. I only want to know: who will win?"')],
    good: t('「……情勢我看明白了。毛利家該站在哪裡，我心裡有數。」', '"I see how things stand. I know where the Mōri belong."'), bad: t('「你當吉川廣家是可以買的嗎？」', '"Do you think Kikkawa Hiroie is for sale?"'), mid: t('「此事關係毛利家存亡，容我慎重。」', '"The clan\'s survival is at stake. I must be careful."') },
  { id: 'fukushima', n: t('福島正則', 'Fukushima Masanori'), p: [588, 274], pl: t('清洲', 'Kiyosu'), v: 22, like: 'jo', hate: 'wi', ro: t('尾張清洲　東軍先鋒・豐臣恩顧', 'Kiyosu, vanguard of the East'), ef: t('影響福島與豐臣恩顧諸將的士氣', 'Morale of Fukushima and the Toyotomi veterans'),
    hint: [t('「我是太閤殿下一手帶大的！秀賴公要是少一根頭髮，老子跟誰都沒完！」', '"The Taikō raised me! Harm one hair of young Hideyori and you answer to me!"'), t('「三成那小子我看不順眼。但是……唉，來，先喝酒！」', '"I can\'t stand Mitsunari. But… ah, drink first!"')],
    good: t('「好！這話我愛聽！」他仰頭乾了一大碗。', '"Ha! Now that I like to hear!" He drains a great bowl.'), bad: t('「敢嚇唬我？信我拿去擦槍了！」', '"You dare threaten me? I\'ll polish my spear with this!"'), mid: t('「哼，知道了知道了。」', '"Hmph. Yes, yes."') },
  { id: 'shimazu', n: t('島津義弘', 'Shimazu Yoshihiro'), p: [60, 520], pl: t('薩摩', 'Satsuma'), v: 66, like: 'gi', hate: 'ri', ro: t('薩摩　只帶了一千多人上洛', 'Satsuma, with barely 1,500 men'), ef: t('影響島津隊的兵力與士氣', 'Strength and morale of the Shimazu'),
    hint: [t('「本國不肯派兵，來的都是自願跑來的孩子。老夫不能讓他們死得不明不白。」', '"Home sent no army. These boys came on their own. They must not die for nothing."'), t('「金銀就不必了。武士出陣，要的是一個說得出口的理由。」', '"Keep your silver. A warrior needs a reason he can speak aloud."')],
    good: t('「……好。這個理由，老夫可以帶去見祖先。」', '"Good. That is a reason I can take to my ancestors."'), bad: t('「薩摩人不賣命，只交命。把東西拿回去。」', '"Satsuma men are not for sale. Take it back."'), mid: t('「來意，老夫明白了。」', '"I understand why you write."') },
  { id: 'takatsugu', n: t('京極高次', 'Kyōgoku Takatsugu'), p: [446, 304], pl: t('大津', 'Ōtsu'), v: 50, like: 'jo', hate: 'wi', ro: t('近江大津城　扼守琵琶湖', 'Ōtsu Castle on Lake Biwa'), ef: t('倒向西軍時，立花宗茂四千人能趕上決戰', 'If he sides West, Tachibana\'s 4,000 reach the battle'),
    hint: [t('「世人笑我是靠妻子和妹妹出頭的螢火蟲大名。……我也想有一次，為自己決定。」', '"They call me the firefly lord, shining by my wife\'s light. Just once I want to decide for myself."'), t('「內人是淀殿的妹妹，也是秀忠夫人的姊姊。你說，我該站哪邊？」', '"My wife has one sister in Osaka and one in Edo. Where should I stand?"')],
    good: t('「你沒有笑我……這座城，我知道該怎麼守了。」', '"You did not laugh at me. Now I know how to hold this castle."'), bad: t('「連你也覺得嚇一嚇我就行了嗎！」', '"So you too think a scare will do!"'), mid: t('「我再和內人商量看看……」', '"I shall talk it over with my wife…"') },
  { id: 'masayuki', n: t('真田昌幸', 'Sanada Masayuki'), p: [724, 196], pl: t('上田', 'Ueda'), v: 74, like: 'ri', hate: 'gi', ro: t('信濃上田　人稱「表裏比興」', 'Ueda, the famous double-dealer'), ef: t('肯放行的話，德川秀忠軍先鋒榊原康政能趕上決戰', 'If he lets Hidetada pass, Sakakibara reaches the battle'),
    hint: [t('「大義？哈哈哈！那種東西，武田滅亡的時候老夫就看穿啦。」', '"Duty? Ha! I saw through that the day the Takeda fell."'), t('「沼田那塊地，從前就是真田的。這件事，老夫可沒忘。」', '"Numata was always Sanada land. I have not forgotten."')],
    good: t('「喔？開的價碼倒是不小氣。」老狐狸笑了。', '"Oh? Not a stingy offer." The old fox grins.'), bad: t('「寫得真好，老夫差點就哭了。」他打了個呵欠。', '"Beautifully written. I almost wept." He yawns.'), mid: t('「再看看，再看看嘛。」', '"Let us wait and see."') },
];
const W_ = id => WHO.find(w => w.id === id), DATE = [t('七月中旬', 'Mid 7th month'), t('七月下旬', 'Late 7th month'), t('八月上旬', 'Early 8th month'), t('八月中旬', 'Mid 8th month'), t('八月下旬', 'Late 8th month'), t('九月上旬', 'Early 9th month'), t('九月十四日', '14th, 9th month')];
/* 每旬一件大事：[標題, 內文, [選項, 後果文字, 效果]×2, 插圖, 人物] */
const ev = (T, b, a, c, img, who) => ({ T, b, o: [a, c], img, who });
const EV = {
  E: [
    ev(t('伏見城的酒', 'Sake at Fushimi'), t('出征會津前夜，家康在伏見城與老臣鳥居元忠對飲。兩人都明白：大軍一走，這座城就會成為第一個祭品。<br>「主公，城裡的人手請再帶走一些吧。天下若定，有老臣一個就夠了。」', 'On the eve of the march, Ieyasu drinks with old Torii Mototada. Both know Fushimi will fall first. "Take more men with you, my lord. I alone am enough here."'),
      [t('照元忠的話，把兵帶走', 'Do as he asks'), t('元忠以一千八百人死守十餘日。消息傳來，三河武士們沒有人說話，只是握緊了槍。', 'He holds out for ten days with 1,800. The Mikawa men say nothing, and grip their spears.'), { mor: 8 }], [t('留下更多守軍', 'Leave more men'), t('元忠嘆了口氣：「主公還是這麼心軟。」城多撐了數日，替你爭取到寫信的時間。', 'Mototada sighs. The castle holds longer and buys time for letters.'), { man: 1 }], 'council'),
    ev(t('小山評定', 'The Oyama Council'), t('下野小山。三成舉兵的消息傳來，諸將的妻子兒女都在大坂當人質。帳中一片死寂，所有人都在看福島正則。', 'At Oyama comes news of Mitsunari\'s rising. Every lord\'s family is hostage in Osaka. All eyes turn to Fukushima.'),
      [t('「想回大坂的人，我絕不阻攔。」', '"Any who wish to return may go."'), t('福島拍案而起：「妻兒算什麼！我跟內府走！」山內一豐當場獻出了自己的城。', 'Fukushima slams the mat: "I go with you!" Yamauchi offers his own castle.'), { fukushima: -10, mor: 4 }], [t('「違令者，以敵論處。」', '"Any who leave are enemies."'), t('沒有人離開。也沒有人抬頭看你。軍令倒是格外順暢。', 'No one leaves. No one looks up either. But orders move swiftly.'), { fukushima: 14, cp: 1 }], 'council', 'fukushima'),
    ev(t('伽羅奢', 'Gracia'), t('大坂玉造，細川屋敷。西軍要帶走細川忠興的妻子當人質，她選擇死在火中。忠興接到信，一整夜沒有出帳。', 'In Osaka the West came for Hosokawa\'s wife as a hostage; she chose to die in the flames. Tadaoki did not leave his tent all night.'),
      [t('親自去他的帳中坐一會兒', 'Go and sit with him'), t('你什麼也沒說。天亮時，忠興磨好了刀。', 'You said nothing. By dawn his blade was sharp.'), { unit: ['hosokawa', 1.2] }], [t('把這件事寫進給諸大名的信', 'Tell every lord'), t('挾持女眷的惡名傳遍諸國，西軍被迫停止收押人質。', 'The shame spreads across the provinces. The West stops taking hostages.'), { all: -4 }], 'betray'),
    ev(t('岐阜城', 'Gifu Castle'), t('福島正則與池田輝政搶著要當攻打岐阜城的先鋒，差點在營中拔刀。', 'Fukushima and Ikeda nearly draw swords over who leads the attack on Gifu.'),
      [t('讓兩人分兩路，同時進攻', 'Let both attack at once'), t('兩軍比賽似的衝上金華山，岐阜城一天就陷落了。', 'They race each other up the mountain. Gifu falls in a day.'), { unit: ['ikeda', 1.1], fukushima: -5, all: -2 }], [t('命本多忠勝居中調度', 'Put Honda in charge'), t('井然有序地拿下城池，傷亡極少。只是兩位大將都悶悶不樂。', 'A tidy victory with few losses, and two sulking generals.'), { cp: 1, fukushima: 5 }], 'teppo'),
    ev(t('遲到的大軍', 'The Late Army'), t('秀忠率三萬八千人走中山道，卻在上田城下被真田昌幸拖住了腳步。', 'Hidetada\'s 38,000 are stuck before Ueda, toyed with by Sanada Masayuki.'),
      [t('「別理上田，立刻西進！」', '"Ignore Ueda. March west!"'), t('快馬在大雨中奔馳。至少先鋒有希望趕上。', 'Riders race through the rain. The vanguard may yet arrive.'), { masayuki: -16 }], [t('「不准留後患，攻下它。」', '"Leave no threat behind. Take it."'), t('真田的計謀一環扣著一環，秀忠軍陷在神川的泥水裡。但昌幸也無暇他顧。', 'Trick after trick. Hidetada flounders in the mud of the Kan River.'), { masayuki: 10, mor: 3 }], 'duel', 'masayuki'),
    ev(t('杭瀬川', 'The Kuise River'), t('家康剛抵達赤坂，島左近就在杭瀬川設下伏兵，引誘中村隊渡河。有馬隊也跟著追了過去。', 'You have barely reached Akasaka when Shima Sakon baits the Nakamura troops across the Kuise River.'),
      [t('立刻鳴金收兵', 'Sound the recall'), t('損失不大。家康邊看邊吃飯，飯粒掉了一身：「讓人家看笑話了。」', 'Losses are light. "We have made fools of ourselves," Ieyasu mutters over his rice.'), { sak: 1.05 }], [t('派本多忠勝去接應', 'Send Honda to cover them'), t('忠勝一馬當先殺入敵陣，把殘兵全帶了回來。全軍歡聲雷動。', 'Honda rides in alone and brings them all home. The army roars.'), { mor: 4, hon: .85 }], 'sakon'),
    ev(t('決戰前夜的誓紙', 'The Oath'), t('雨越下越大。黑田長政的密使跪在帳外：小早川秀秋要一張寫得清清楚楚的誓紙。', 'The rain grows heavier. A secret envoy kneels outside: Kobayakawa wants an oath in writing.'),
      [t('寫：「上方兩國，必予加封」', 'Promise him two provinces'), t('井伊直政與本多忠勝在誓紙上聯名。墨跡未乾，使者已消失在雨中。', 'Ii and Honda sign below. The envoy is gone before the ink is dry.'), { koba: -12, pledge: 1 }], [t('只寫：「過去之事，既往不咎」', 'Promise only forgiveness'), t('秀秋讀了很久，把信摺好收進懷裡。', 'Hideaki reads it for a long time, and puts it in his robe.'), { koba: -6 }], 'betray', 'koba')],
  W: [
    ev(t('十三條檄文', 'The Thirteen Charges'), t('大坂城。奉行們圍著燭火，要寫一篇聲討家康的檄文。大谷吉繼說：「佐吉，你的字裡總是帶刺。」', 'Osaka Castle. The magistrates draft their charges against Ieyasu. "Your words always have thorns, Sakichi," says Ōtani.'),
      [t('一條一條，寫得毫不留情', 'Spare him nothing'), t('檄文震動天下，大坂城裡熱血沸騰。豐臣恩顧的將領們卻皺起了眉。', 'The realm shakes. Osaka burns with zeal. The old Toyotomi generals frown.'), { mor: 6, fukushima: -4 }], [t('請毛利、宇喜多列名在前，自己退居其後', 'Put Mōri and Ukita first'), t('少了你的名字，願意讀完的人反而多了。', 'Without your name on top, more people read to the end.'), { all: 4 }], 'council'),
    ev(t('伏見城外的老將', 'The Old General at Fushimi'), t('島津義弘想進伏見城協防，卻被守將鳥居元忠拒於門外，進退兩難。他只帶了一千多人。', 'Shimazu Yoshihiro came to help hold Fushimi, and the gate was shut in his face. He has barely a thousand men.'),
      [t('親自出城迎接，奉為上賓', 'Ride out to welcome him'), t('老將看了你很久：「治部少輔，原來你也會低頭啊。」', 'The old man studies you. "So you do know how to bow, Mitsunari."'), { shimazu: 14 }], [t('命他立刻參加攻城', 'Order him to join the siege'), t('薩摩的鐵砲果然名不虛傳，伏見城提早陷落。義弘一句話也沒說。', 'Satsuma\'s guns live up to their name. Fushimi falls early. Yoshihiro says nothing.'), { shimazu: -10, mor: 5 }], 'shimazu', 'shimazu'),
    ev(t('玉造的火光', 'Fire in Tamatsukuri'), t('為了牽制東軍，部下們要把諸將妻女押入大坂城。細川屋敷的方向，忽然升起了火光。', 'Your men are rounding up the wives of eastern lords. Flames rise from the Hosokawa mansion.'),
      [t('立刻停止收押人質', 'Stop at once'), t('「……我做錯了。」你在火場前站到天亮。人質計畫就此作罷。', '"I was wrong." You stand before the ashes until dawn.'), { koba: 4, takatsugu: 8, fukushima: 4 }], [t('繼續，戰爭沒有餘地', 'Continue. War allows no mercy'), t('東軍諸將投鼠忌器，軍令遲疑。但細川忠興的恨意，再也無法化解。', 'The eastern lords hesitate. Hosokawa\'s hatred is now beyond cure.'), { emor: -5, unit: ['hosokawa', 1.15], cp: 1 }], 'betray'),
    ev(t('信長之孫', 'Nobunaga\'s Grandson'), t('岐阜城的織田秀信派人求援。東軍三萬五千已經渡過木曾川。', 'Oda Hidenobu in Gifu begs for aid. 35,000 eastern troops have crossed the Kiso.'),
      [t('派舞兵庫率精兵馳援', 'Send picked men'), t('岐阜還是陷落了，但東軍也付出了代價。', 'Gifu falls all the same, but the East pays for it.'), { mor: -3, ecut: .95 }], [t('固守大垣，集中兵力', 'Hold Ōgaki and gather strength'), t('岐阜一日而陷。大垣的兵力完好無損，士兵們卻竊竊私語。', 'Gifu falls in a day. Your army is intact, and whispering.'), { mor: -5, cp: 1, man: 1 }], 'teppo'),
    ev(t('大津城', 'Ōtsu'), t('京極高次突然率軍回到大津，關上了城門。從琵琶湖到美濃的糧道，眼看就要斷了。', 'Kyōgoku Takatsugu slips back to Ōtsu and bars the gates. Your supply road is in danger.'),
      [t('請北政所派人進城勸和', 'Ask the Taikō\'s widow to mediate'), t('孝藏主捧著北政所的信進了城。城門沒有開，但城上的旗少了幾面。', 'Her envoy enters with a letter. The gate stays shut, but some banners come down.'), { takatsugu: 14 }], [t('派立花宗茂立刻攻城', 'Send Tachibana to storm it'), t('西國無雙的鐵砲聲震動湖面。可是攻城，是要花時間的。', 'Tachibana\'s guns shake the lake. But sieges take time.'), { takatsugu: -8, mor: 5 }], 'duel', 'takatsugu'),
    ev(t('左近獻策', 'Sakon\'s Plan'), t('家康的金扇馬印出現在赤坂，軍中一陣騷動。島左近笑著說：「給我五百人，我讓大家笑一笑。」', 'Ieyasu\'s golden fan appears at Akasaka and the men grow uneasy. "Give me five hundred," laughs Sakon, "and I\'ll cheer them up."'),
      [t('「去吧，左近。」', '"Go, Sakon."'), t('杭瀬川邊，東軍被打得大亂。大垣城裡久違地響起了歡呼聲。', 'The East is thrown into chaos at the Kuise River. Ōgaki cheers again at last.'), { mor: 7, emor: -4 }], [t('「保存兵力，留到決戰。」', '"Save your strength."'), t('左近聳聳肩，回去磨他的槍。他的部隊一人未損。', 'Sakon shrugs and goes back to his spear. His men are fresh.'), { sak: 1.3 }], 'sakon'),
    ev(t('雨夜的提案', 'A Plan in the Rain'), t('九月十四日夜。島津義弘派外甥豐久來見你：「家康剛到，人馬疲憊。今夜，由我們薩摩去夜襲。」', 'The night of the 14th. Shimazu sends his nephew: "Ieyasu\'s men are tired. Let Satsuma raid them tonight."'),
      [t('採納夜襲', 'Approve the raid'), t('雨中殺聲四起，赤坂一夜無眠。天亮時，東軍每個人的眼睛都是紅的。', 'Cries in the rain. Akasaka does not sleep. At dawn every eastern eye is red.'), { emor: -8, shimazu: 8, smen: -200 }], [t('「堂堂正正，在關原決戰。」', '"We fight in the open, at Sekigahara."'), t('豐久默默行了一禮。大軍在雨中連夜西行，搶下了所有的高地。', 'Toyohisa bows in silence. Your army marches all night and takes every height.'), { shimazu: -10, cp: 1, mor: 4 }], 'shimazu', 'shimazu')],
};

let root, G, cur, busy2 = false;
const dir = () => G.side === E_ ? -1 : 1;
const SV = 'sekiPre', save = () => { try { localStorage.setItem(SV, JSON.stringify(G)); } catch (e) { } }, load = () => { try { return JSON.parse(localStorage.getItem(SV)); } catch (e) { return null; } };
function fresh(side, diff) { return { side, diff, w: 0, m: 3, gold: 3, pledge: 0, v: Object.fromEntries(WHO.map(w => [w.id, w.v + Math.round(rnd(8) - 4)])), seen: {}, used: {}, said: {}, fx: { mor: 0, emor: 0, cp: 0, sak: 1, hon: 1, ecut: 1, smen: 0, unit: {} }, log: [], ev: false }; }
const mov = (id, d) => { const o = G.v[id]; G.v[id] = cl(Math.round(o + d), 0, 100); return G.v[id] - o; };

/* ---- 地圖 ---- */
const smoothP = P => { const n = P.length; let s = `M${P[0]}`; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; s += `C${b[0] + (c[0] - a[0]) / 7} ${b[1] + (c[1] - a[1]) / 7} ${c[0] - (d[0] - b[0]) / 7} ${c[1] - (d[1] - b[1]) / 7} ${c[0]} ${c[1]}`; } return s + 'Z'; };
const LAND = [[[60, 362], [140, 327], [230, 287], [300, 277], [370, 264], [420, 256], [455, 240], [478, 200], [503, 150], [532, 126], [530, 166], [580, 172], [640, 140], [700, 95], [760, 40], [800, -40], [980, -40], [958, 60], [940, 140], [945, 200], [968, 236], [936, 272], [914, 304], [904, 266], [884, 262], [872, 292], [842, 284], [826, 328], [808, 290], [760, 300], [700, 320], [640, 318], [604, 304], [576, 288], [570, 332], [592, 376], [544, 432], [492, 442], [456, 402], [434, 366], [380, 350], [300, 356], [220, 376], [140, 396], [80, 392]], [[236, 420], [330, 396], [412, 406], [402, 450], [332, 468], [292, 520], [232, 490], [202, 450]], [[56, 404], [112, 420], [132, 470], [112, 546], [74, 600], [22, 600], [-30, 520], [-10, 430]]];
const HQ = () => G.side === E_ ? [G.w < 5 ? 894 : 528, G.w < 5 ? 256 : 280] : [506, 278];
function mapSVG() {
  const h = HQ(), mt = [[690, 220], [720, 250], [660, 235], [745, 222], [620, 225], [770, 250], [800, 190], [520, 400], [330, 310], [240, 330], [840, 130], [880, 90], [320, 440]];
  return `<svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice"><defs><filter id="pb"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter></defs>
  <g fill="none" stroke="#8aa0a0" stroke-width="1.3" opacity=".5">${[[150, 190], [330, 150], [700, 440], [850, 420], [600, 500], [180, 540], [420, 520], [620, 60]].map(([x, y]) => `<path d="M${x} ${y}q12-10 24 0t24 0t24 0M${x + 14} ${y + 11}q12-10 24 0t24 0"/>`).join('')}</g>
  <g filter="url(#pb)">${LAND.map(p => `<path d="${smoothP(p)}" fill="#cdb682" stroke="#4a3520" stroke-width="3"/>`).join('')}<path d="M448 280q10-22 18-14q4 14-6 32q-8 12-13 6q-4-10 1-24z" fill="#9fb6b4" stroke="#4a3520" stroke-width="1.6"/></g>
  <g fill="none" stroke="#5f5233" stroke-width="2.4" stroke-linecap="round" opacity=".65">${mt.map(([x, y]) => `<path d="M${x - 15} ${y + 8}L${x} ${y - 13}L${x + 15} ${y + 8}M${x - 2} ${y - 8}L${x + 4} ${y + 5}"/>`).join('')}</g>
  <path d="M894 256L840 280L760 292L690 308L620 300L588 274L540 284L500 290L462 300L432 318L424 350" fill="none" stroke="#8c2321" stroke-width="2.5" stroke-dasharray="3 7" opacity=".8"/><path d="M894 256L850 215L790 190L724 196L690 240L630 250L560 274" fill="none" stroke="#8c2321" stroke-width="2" stroke-dasharray="3 7" opacity=".55"/>
  <g transform="translate(506 290)"><path d="M-9-9L9 9M9-9L-9 9" stroke="#8c2321" stroke-width="4"/><text x="4" y="34" text-anchor="middle" style="font:700 19px var(--brush)" fill="#8c2321">${t('關原', 'Sekigahara')}</text></g>
  <g transform="translate(${h})"><circle r="19" fill="${G.side === E_ ? '#2d4777' : '#962a22'}" stroke="#f0cf7c" stroke-width="3"/><text y="7" text-anchor="middle" fill="#fff" style="font:700 19px var(--brush)">${t('我', 'We')}</text></g>
  ${WHO.map(w => `<g class="pin ${cur === w.id ? 'on' : ''}" data-w="${w.id}" transform="translate(${w.p})"><circle class="h" r="8" fill="none" stroke="#b8322c" stroke-width="3" opacity="0"/><circle r="22" fill="transparent"/><circle r="7" fill="${col(G.v[w.id])}" stroke="#2a1d12" stroke-width="2"/><text x="${w.p[0] < 450 ? -13 : 13}" y="6" text-anchor="${w.p[0] < 450 ? 'end' : 'start'}" fill="#2a1d12">${w.pl}</text></g>`).join('')}<g id="preL"></g></svg>`;
}
const col = v => v < 35 ? '#2d4777' : v > 65 ? '#962a22' : '#b99f62';
const gauge = id => { const s = G.seen[id] ? 4 : 22, o = G.off || (G.off = {}), k = o[id] ?? (o[id] = Math.round(rnd(14) - 7)), c = cl(G.v[id] + (G.seen[id] ? 0 : k), 0, 100); return `<div class="gm"><u style="left:${cl(c - s / 2, 0, 100 - s)}%;width:${s}%"></u></div>`; };
const img = id => `<img src="img/p_${id}.webp" alt="" onerror="this.style.visibility='hidden'">`;

function draw(reply) {
  const w = W_(cur), sd = G.side === E_;
  root.innerHTML = `<div class="ph"><b>${t('慶長五年', 'Keichō 5')} ${DATE[G.w]}</b><small>${t(`第 ${G.w + 1}／7 旬`, `Period ${G.w + 1}/7`)}</small><span>${[0, 1, 2, 3, 4].slice(0, Math.max(3, G.mx || 3)).map(i => `<i class="${i < G.m ? '' : 'u'}"></i>`).join('')}<small>${t('使者', 'Envoys')}</small></span><small>${t('金子', 'Gold')} ${G.gold}・${t('許諾', 'Pledges')} ${G.pledge}</small><span class="sp"></span><button data-a="help">${t('說明', 'Help')}</button><button data-a="quit">${t('離開（會保存）', 'Leave (saved)')}</button></div>
  <div class="pm">${mapSVG()}</div>
  <div class="pc">${WHO.map(x => `<button class="pcd ${cur === x.id ? 'on' : ''}" data-w="${x.id}">${img(x.id)}<b>${LANG === 'en' ? x.n.split(" ")[0] : x.n}</b><small>${x.pl}</small>${gauge(x.id)}</button>`).join('')}</div>
  <div class="pd"><div class="hd">${img(w.id)}<div><h3>${w.n}</h3><div class="ro">${w.ro}<br>${w.ef}</div></div></div><div>${gauge(w.id)}<div class="stk" style="display:flex;justify-content:space-between;margin-top:5px"><span>${t('← 東軍', '← East')}</span><span>${G.seen[w.id] ? `${t('吃這套：', 'Moved by: ')}${ARG[w.like][0]}　${t('反感：', 'Hates: ')}${ARG[w.hate][0]}` : t('心意不明（傳聞）', 'Rumour only')}</span><span>${t('西軍 →', 'West →')}</span></div></div>
  <div class="rp">${reply || w.hint[G.w % 2]}</div>
  <div class="ar">${Object.keys(ARG).map(k => `<button data-l="${k}" ${G.m ? '' : 'disabled'}>${ARG[k][0]}<small>${ARG[k][1]}${G.used[w.id + k] ? t('・說過了', ' · used') : ''}</small></button>`).join('')}
  <button data-l="gift" ${G.m && G.gold ? '' : 'disabled'}>${t('附上金子', 'Send gold')}<small>${t('穩定見效，金子 -1', 'Reliable, gold -1')}</small></button><button data-l="pledge" ${G.m ? '' : 'disabled'}>${t('許諾加封', 'Pledge land')}<small>${t('效果最大，但開太多會失信', 'Strongest, but too many ruin trust')}</small></button>
  <button class="w2" data-l="ninja" ${G.m && !G.seen[w.id] ? '' : 'disabled'}>${t('派忍者探底', 'Send a ninja')}<small>${t('看清真正的心意，以及他吃哪一套', 'Learn his true leaning and what moves him')}</small></button></div>
  <button class="nx" data-a="next">${G.w < 6 ? t('進入下一旬', 'Next period') : t('天亮了，出陣關原', 'Dawn. To Sekigahara')}${G.m ? `<small style="font-size:13px;opacity:.8">（${t(`還有 ${G.m} 名使者`, `${G.m} envoys left`)}）</small>` : ''}</button></div>`;
  const c = $('.pcd.on'); if (c && innerWidth < 980 && innerHeight > innerWidth) { const p = c.parentNode; p.scrollLeft = c.offsetLeft - p.clientWidth / 2 + 43; }
}
const typeIn = s => { const el = $('.rp'); if (!el) return; el.innerHTML = s; el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 650, easing: 'ease-out' }); };
function fly(id, from, back) { const g = $('#preL'); if (!g) return sleep(0); const w = W_(id), a = from || HQ(), b = w.p, mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 60 - Math.abs(a[0] - b[0]) * .12, e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = `<rect x="-12" y="-8" width="24" height="16" fill="${back ? '#e9c9c0' : '#fffaf0'}" stroke="#4a3520" stroke-width="1.5"/><path d="M-12-8L0 2L12-8" fill="none" stroke="#4a3520"/><circle r="3.4" cy="3" fill="#b8322c"/>`; g.appendChild(e);
  return new Promise(r => { const t0 = performance.now(), D = 620; const f = n => { const k = Math.min(1, (n - t0) / D), q = 1 - k; e.setAttribute('transform', `translate(${q * q * a[0] + 2 * q * k * mx + k * k * b[0]} ${q * q * a[1] + 2 * q * k * my + k * k * b[1]}) rotate(${Math.sin(k * 9) * 9})`); if (k < 1 && root) requestAnimationFrame(f); else { e.remove(); r(); } }; requestAnimationFrame(f); }); }
function gain(id, d) { const c = $(`.pcd[data-w="${id}"]`); if (!c || !d) return; const g = document.createElement('div'), me = Math.sign(d) === dir(); g.className = 'gain'; g.style.color = me ? '#2f7a36' : '#b8322c'; g.textContent = (me ? '▲' : '▼') + Math.abs(d); c.appendChild(g); setTimeout(() => g.remove(), 1500); }

async function act(k) {
  if (busy2 || !G.m) return; const w = W_(cur); busy2 = true; G.m--; $('.ph i:nth-of-type(' + (G.m + 1) + ')')?.classList.add('u'); root.querySelectorAll('.ar button,.nx').forEach(b => b.disabled = true);
  try { sfx2('paper'); } catch (e) { }
  await fly(w.id); if (!root) return; let d = 0, r = w.mid;
  if (k === 'ninja') { G.seen[w.id] = 1; r = t(`忍者回報：他聽得進<em>${ARG[w.like][0]}</em>，最討厭<em>${ARG[w.hate][0]}</em>。`, `The ninja reports: he is moved by <em>${ARG[w.like][0]}</em> and despises <em>${ARG[w.hate][0]}</em>.`); }
  else if (k === 'gift') { G.gold--; d = w.hate === 'ri' ? 2 : 9; r = w.hate === 'ri' ? w.bad : t('使者帶回一封措辭客氣的謝函。', 'Your envoy returns with a courteous note of thanks.'); }
  else if (k === 'pledge') { G.pledge++; d = w.hate === 'ri' ? 5 : w.like === 'ri' ? 19 : 14; r = w.hate === 'ri' ? w.bad : t('「此話當真？」他把信讀了三遍，收進了匣子最底層。', '"Is this true?" He reads it three times and locks it away.'); if (G.pledge === 4) r += `<br><em>${t('開出去的支票太多，諸將開始懷疑你的承諾。', 'Too many promises. Your generals begin to doubt your word.')}</em>`; }
  else { const u = G.used[w.id + k] || 0; d = k === w.like ? 13 : k === w.hate ? -7 : 5; if (d > 0) d = d / (1 + u * .8) + rnd(4) - 1; G.used[w.id + k] = u + 1; r = k === w.like ? w.good : k === w.hate ? w.bad : w.mid; if (u && k === w.like) r += `<br><small>${t('同樣的話說第二次，分量就輕了。', 'The same words weigh less the second time.')}</small>`; }
  const real = d ? mov(w.id, d * dir() * (G.diff === 2 ? .88 : G.diff === 0 ? 1.2 : 1)) : 0; save(); busy2 = false; draw(r); typeIn(r); gain(w.id, real);
}
function apply(e) { for (const k in e) { const v = e[k], f = G.fx; if (W_(k)) mov(k, v); else if (k === 'all') WHO.forEach(w => mov(w.id, v)); else if (k === 'man') { G.nm = v; } else if (k === 'pledge') G.pledge += v; else if (k === 'unit') f.unit[v[0]] = (f.unit[v[0]] || 1) * v[1]; else if (['sak', 'hon', 'ecut'].includes(k)) f[k] *= v; else f[k] += v; } }
async function event() {
  if (G.ev) return; const e = EV[G.side][G.w], r = await modal(`${sceneImg(e.img)}${e.who ? `<div class="mhead">${face(e.who, 72, G.side)}<div><h2>${e.T}</h2><div class="mt" style="margin:0">${DATE[G.w]}</div></div></div>` : `<h2>${e.T}</h2><div class="mt">${DATE[G.w]}</div>`}<p>${e.b}</p>`, e.o.map((o, i) => [o[0], i]), 'scroll choice-btns');
  if (!root) return; G.ev = true; apply(e.o[r][2]); G.log.push(`${e.T}：${e.o[r][0]}`); if (G.nm) { G.m += G.nm; G.mx = G.m; G.nm = 0; } save();
  await modal(`<h2>${e.T}</h2><p style="font-size:17px;line-height:2">${e.o[r][1]}</p>`, [[t('繼續', 'Continue'), 1]], 'scroll'); if (root) draw();
}
async function next() {
  if (busy2) return; busy2 = true; root.querySelectorAll('button').forEach(b => b.disabled = true);
  // 對手也在寫信：專挑最容易動搖的人
  const foe = [...WHO].sort((a, b) => Math.abs(G.v[a.id] - 50) - Math.abs(G.v[b.id] - 50)).slice(0, 4).sort(() => Math.random() - .5).slice(0, G.diff === 0 ? 1 : 2), src = G.side === E_ ? [506, 278] : [894, 256], hit = [];
  if (G.w < 6) { await Promise.all(foe.map(w => fly(w.id, src, 1))); if (!root) return; foe.forEach(w => { const r = mov(w.id, -dir() * (5 + rnd(6) + G.diff * 1.5)); if (r) hit.push([w, r]); }); }
  busy2 = false; if (G.w >= 6) return finish();
  G.w++; G.m = G.mx = 3; G.ev = false; G.off = {}; save(); draw(); hit.forEach(([w, r]) => gain(w.id, r));
  typeIn(`${G.side === E_ ? t('三成的密使', "Mitsunari's envoys") : t('家康的密使', "Ieyasu's envoys")}${t('也在四處奔走：', ' are busy too: ')}${hit.map(([w]) => `<em>${w.n}</em>`).join('、')}${t(' 動搖了。', ' wavered.')}`); await sleep(1500); if (root) event();
}
function verdict() {   // 去就 → 本戰條件
  const v = G.v, L = [], E = G.side === E_, f = { L: cl(50 + (v.koba - 50) * .62, 8, 92), F: cl(45 + (v.wakisaka - 48) * .6, 8, 92), D: cl(20 + (v.kikkawa - 40) * .55, 0, 62) };
  const ad = (ic, txt, side) => L.push([ic, txt, side]);
  ad('koba', v.koba < 35 ? t('小早川秀秋已經和東軍暗通款曲。', 'Kobayakawa has a secret understanding with the East.') : v.koba > 65 ? t('小早川秀秋答應為西軍下山。', 'Kobayakawa has promised to fight for the West.') : t('小早川秀秋仍然舉棋不定。', 'Kobayakawa is still undecided.'), v.koba < 35 ? 'E' : v.koba > 65 ? 'W' : '');
  ad('wakisaka', v.wakisaka < 38 ? t('脇坂等四將收下了東軍的好處。', 'Wakisaka and his allies have taken eastern gold.') : v.wakisaka > 62 ? t('脇坂等四將會守在松尾山麓。', 'Wakisaka and his allies will hold for the West.') : t('脇坂等四將看著小早川的臉色。', 'Wakisaka watches Kobayakawa.'), v.wakisaka < 38 ? 'E' : v.wakisaka > 62 ? 'W' : '');
  ad('kikkawa', v.kikkawa < 45 ? t('吉川廣家打算堵住南宮山的山道。', 'Kikkawa means to block the road down Mt. Nangū.') : v.kikkawa > 65 ? t('吉川廣家願意讓毛利大軍下山。', 'Kikkawa will let the Mōri army come down.') : t('吉川廣家還在打量勝負。', 'Kikkawa is still weighing the odds.'), v.kikkawa < 45 ? 'E' : v.kikkawa > 65 ? 'W' : '');
  ad('fukushima', v.fukushima < 20 ? t('福島正則與豐臣恩顧諸將鬥志高昂。', 'Fukushima and the Toyotomi veterans burn with zeal.') : v.fukushima > 42 ? t('福島正則心裡有了疙瘩，恩顧諸將士氣低落。', 'Fukushima has doubts; the veterans lose heart.') : t('福島正則照常擔任先鋒。', 'Fukushima leads the vanguard as planned.'), v.fukushima < 20 ? 'E' : v.fukushima > 42 ? 'W' : '');
  ad('shimazu', v.shimazu > 78 ? t('薩摩的年輕人聞訊趕來，島津隊增加八百人。', 'Young Satsuma men run to join: the Shimazu gain 800.') : v.shimazu < 50 ? t('島津義弘心灰意冷，只肯守在自己的陣地。', 'Shimazu is disheartened.') : t('島津義弘沉默地擦著鐵砲。', 'Shimazu silently cleans his guns.'), v.shimazu > 78 ? 'W' : v.shimazu < 50 ? 'E' : '');
  ad('takatsugu', v.takatsugu >= 62 ? t('大津開城，立花宗茂率四千人趕到關原！', 'Ōtsu opens its gates. Tachibana arrives with 4,000!') : t('京極高次死守大津，立花宗茂被拖在城下。', 'Kyōgoku holds Ōtsu and pins Tachibana there.'), v.takatsugu >= 62 ? 'W' : 'E');
  ad('masayuki', v.masayuki <= 45 ? t('真田昌幸放行，榊原康政率三千先鋒趕到！', 'Sanada stands aside. Sakakibara arrives with 3,000!') : t('秀忠的三萬八千人被真田拖在上田，趕不上了。', "Sanada delays Hidetada's 38,000. They will not arrive."), v.masayuki <= 45 ? 'E' : 'W');
  return { f, L, tac: v.takatsugu >= 62, san: v.masayuki <= 45 };
}
async function finish() {
  const V = verdict(), E = G.side === E_, n = V.L.filter(x => x[2] === G.side).length, g = n >= 6 ? t('天下歸心', 'The Realm Is With You') : n >= 4 ? t('勢在我方', 'The Tide Is Yours') : n >= 2 ? t('五五之局', 'An Even Field') : t('孤軍奮戰', 'Alone Against the Tide');
  const r = await modal(`${sceneImg('fog')}<h2>${g}</h2><div class="mt">${t('九月十五日黎明，六十日的書信有了結果', 'Dawn of the 15th. Sixty days of letters bear fruit')}</div>${V.L.map(x => `<p style="display:flex;gap:10px;align-items:center;margin:8px 0"><img src="img/p_${x[0]}.webp" alt="" style="width:42px;height:42px;object-fit:cover;object-position:50% 10%;border:2px solid ${x[2] === 'E' ? '#2d4777' : x[2] === 'W' ? '#962a22' : '#a08c62'}"><span>${x[1]}</span></p>`).join('')}${G.pledge > 3 ? `<div class="quote">${t(`你許下了 ${G.pledge} 份加封。帳中諸將在算：那些土地，要從誰身上割？`, `You have pledged land ${G.pledge} times. Your generals are counting: whose land will it be?`)}</div>` : ''}`, [[t('出陣！', 'To battle!'), 1]], 'scroll');
  if (!root || !r) return; const g0 = G; close(); try { localStorage.removeItem(SV); } catch (e) { } PRE = { G: g0, V, g }; musicStart(); startGame(g0.side, g0.diff, false);
}
let PRE = null;
function freeNear(c, r) { for (let d = 0; d < 5; d++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hdist({ c: x, r: y }, { c, r }) === d && !unitAt(x, y) && !'rwm'.includes(T[y][x])) return [x, y]; }
{ const f = applyPlans; applyPlans = function () {
  f(); if (!PRE || state.mode) return; const { G: g, V, g: ttl } = PRE, x = g.fx, v = g.v, E = g.side === E_; PRE = null;
  const bs = { L: state.L - 50, F: state.F - 45, D: state.D - 20 }; for (const k in bs) state[k] = cl(Math.round(V.f[k] + bs[k]), 0, 100);
  const lose = g.pledge > 3 ? (g.pledge - 3) * 4 : 0; units.forEach(u => { if (u.state !== 'active') return; const d = u.side === g.side ? x.mor - lose : x.emor; u.morale = cl(u.morale + d, 40, 100); if (u.side === 'E' && !E) u.troops = u.max = Math.round(u.max * x.ecut); });
  const U2 = id => units.find(u => u.id === id), men = (id, k) => { const u = U2(id); if (u) u.troops = u.max = Math.max(300, Math.round(u.max * k)); };
  for (const id in x.unit) { const u = U2(id); if (u) u.atk *= x.unit[id]; } men('sakon', x.sak); men('honda', x.hon); if (x.smen) men('shimazu', 1 + x.smen / 1500);
  ['fukushima', 'kuroda', 'kato', 'tanaka', 'hosokawa', 'ikeda', 'asano'].forEach(id => { const u = U2(id); if (u) u.morale = cl(u.morale + (v.fukushima < 20 ? 10 : v.fukushima > 42 ? -15 : 0), 40, 100); if (u && v.fukushima < 20 && id === 'fukushima') u.atk *= 1.1; });
  { const u = U2('shimazu'); if (v.shimazu > 78) { u.troops += 800; u.max += 800; } else if (v.shimazu < 50) u.morale = 60; }
  state.cp[g.side] += x.cp; state.prePlus = x.cp;
  const add = (d, c, r) => { const p = freeNear(c, r); if (p) units.push(mkU([...d.slice(0, 9), ...p, d[9]])); };
  if (V.tac) add(['tachibana', t('立花宗茂', 'Tachibana Muneshige'), t('花', 'Ta'), 'W', 4000, 1.4, 1.2, 4, 2, { role: 'adv', trait: t('西國無雙。大津開城，讓他趕上了這場決戰。', 'Peerless in the west. Ōtsu opened its gates, and he made it in time.') }], 2, 7);
  if (V.san) add(['sakakibara', t('榊原康政', 'Sakakibara Yasumasa'), t('榊', 'Sk'), 'E', 3000, 1.25, 1.1, 3, 0, { role: 'adv', trait: t('德川四天王。秀忠軍的先鋒，從中山道日夜兼程趕到。', "One of the Four Heavenly Kings, vanguard of Hidetada's army.") }], 14, 7);
  V.L.forEach(l => { if (l[2]) log((t('【書狀】', '[Letters] ')) + l[1], 'k'); }); state.events.push(t(`決戰之前　書狀戰「${ttl}」`, `Before the battle: War of Letters, "${ttl}"`)); g.log.slice(-7).forEach(s => state.events.push('　' + s)); updPeak(); renderAll();
}; }

const help = () => modal(`<h2>${t('書狀戰', 'War of Letters')}</h2><p>${t('決戰還有六十天。這段時間打的不是刀槍，而是信。', 'Sixty days until the battle. This war is fought with letters.')}</p><ul><li>${t('每旬有三名使者。選一位大名，決定用什麼話打動他。', 'Each period you have three envoys. Choose a lord and how to sway him.')}</li><li>${t('每個人在乎的東西不同。<b>讀他說的話</b>，猜出他吃哪一套；說錯話會把他推向對面。', 'Each cares about something different. <b>Read his words</b> to guess what moves him; the wrong tone pushes him away.')}</li><li>${t('派忍者可以直接看清底細，但也要花一名使者。', 'A ninja reveals everything, but costs an envoy.')}</li><li>${t('對手同樣在寫信，專挑搖擺不定的人下手。', 'Your rival writes letters too, aiming at the undecided.')}</li><li>${t('許諾加封最有效，但超過三份，自己人就會動搖。', 'Pledging land works best, but after three your own side loses faith.')}</li></ul><p>${t('結果會直接帶進關原決戰：誰倒戈、誰下山、誰趕到戰場。', 'The result carries into the battle: who turns, who comes down the mountain, who arrives.')}</p>`, [[t('開始寫信', 'Begin'), 1]], 'scroll');
function close() { root && root.remove(); root = null; busy2 = false; document.body.style.overflow = ''; }
async function open(g) {
  G = g; cur = 'koba'; busy2 = false; root = document.createElement('div'); root.id = 'pre'; document.body.appendChild(root); document.body.style.overflow = 'hidden';
  root.addEventListener('click', e => { const w = e.target.closest('[data-w]'), l = e.target.closest('[data-l]'), a = e.target.closest('[data-a]'); if (w && !busy2) { cur = w.dataset.w; draw(); } else if (l && !l.disabled) act(l.dataset.l); else if (a && !a.disabled) { if (a.dataset.a === 'next') next(); else if (a.dataset.a === 'help') help(); else { save(); close(); card(); } } });
  draw(); if (G.w === 0 && !G.ev) await help(); if (root) event();
}
function card() {
  let c = document.querySelector('.t-pre'); if (!c) { c = document.createElement('div'); c.className = 't-pre'; const a = document.querySelector('.t-first') || document.querySelector('.sides'); a.after(c); }
  const s = load(); c.innerHTML = `<div><h2>${t('戰役模式　天下分歧的六十日', 'Campaign: Sixty Days That Divided the Realm')}</h2><p>${t('從一封信開始打關原。先用書狀爭取小早川、吉川、島津、真田，你拉攏到的人，會真的出現在決戰的戰場上。', 'Begin Sekigahara with a letter. Win over Kobayakawa, Kikkawa, Shimazu and Sanada, and meet them on the battlefield.')}</p></div><div class="go2">${s ? `<button class="c" data-p="c">${t('繼續：', 'Continue: ')}${DATE[s.w]}</button>` : ''}<button class="e" data-p="E">${t('東軍・德川家康', 'East: Ieyasu')}</button><button class="w" data-p="W">${t('西軍・石田三成', 'West: Mitsunari')}</button></div>`;
  c.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; auInit(); musicStart(); open(b.dataset.p === 'c' ? load() : fresh(b.dataset.p, chosenDiff)); };
}
card(); window.__pre = { open, fresh, get G() { return G; }, verdict, finish, act, next };
})();
