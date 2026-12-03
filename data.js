// ゲーム内データ：数値はバランス調整用の初期値です。
window.GAME_DATA = {
  birds: [
    {id:"chick",emoji:"🐤",name:"ひよこ",hp:100,atk:20,range:48,rate:1.1,speed:38,cost:50,ability:"バランス型",desc:"攻守のバランスがよい基本キャラクター"},
    {id:"egg",emoji:"🐣",name:"たまごひよこ",hp:55,atk:12,range:40,rate:.9,speed:44,cost:25,ability:"量産型",desc:"低コストで素早く出撃できる"},
    {id:"baby",emoji:"🐥",name:"こひよこ",hp:160,atk:35,range:50,rate:1.35,speed:34,cost:80,ability:"クリティカル",desc:"20%の確率で攻撃力2倍"},
    {id:"rooster",emoji:"🐔",name:"にわとり",hp:700,atk:15,range:35,rate:1.4,speed:17,cost:150,ability:"鉄壁",desc:"体力が高く前線を守る"},
    {id:"penguin",emoji:"🐧",name:"ペンギン",hp:180,atk:45,range:95,rate:1.8,speed:25,cost:120,ability:"範囲攻撃",desc:"近くの敵をまとめて攻撃"},
    {id:"bird",emoji:"🐦",name:"ことり",hp:120,atk:55,range:145,rate:2,speed:28,cost:100,ability:"遠距離",desc:"離れた位置から攻撃する"},
    {id:"goose",emoji:"🪿",name:"ガチョウ",hp:500,atk:65,range:55,rate:1.8,speed:20,cost:180,ability:"ノックバック",desc:"攻撃した敵を後退させる"},
    {id:"duck",emoji:"🦆",name:"あひる",hp:250,atk:40,range:75,rate:1.6,speed:26,cost:100,ability:"スロウ",desc:"敵の移動速度を少し低下"},
    {id:"crow",emoji:"🐦‍⬛",name:"カラス",hp:200,atk:85,range:105,rate:2.1,speed:29,cost:180,ability:"追加ダメージ",desc:"攻撃時に追加ダメージ"},
    {id:"eagle",emoji:"🦅",name:"ワシ",hp:300,atk:150,range:210,rate:3,speed:22,cost:300,ability:"超遠距離",desc:"非常に長い射程と高火力"},
    {id:"owl",emoji:"🦉",name:"フクロウ",hp:250,atk:60,range:130,rate:2.2,speed:21,cost:220,ability:"停止",desc:"攻撃した敵を短時間停止"},
    {id:"cock",emoji:"🐓",name:"おんどり",hp:450,atk:90,range:58,rate:1.3,speed:27,cost:250,ability:"連撃",desc:"一定確率で追加攻撃"},
    {id:"turkey",emoji:"🦃",name:"七面鳥",hp:800,atk:100,range:78,rate:2.5,speed:15,cost:350,ability:"重量級範囲",desc:"高耐久で周囲を攻撃"},
    {id:"dodo",emoji:"🦤",name:"ドードー",hp:600,atk:130,range:60,rate:2.3,speed:18,cost:320,ability:"防御無視",desc:"敵の防御力を無視する"},
    {id:"peacock",emoji:"🦚",name:"クジャク",hp:350,atk:40,range:120,rate:2.5,speed:19,cost:280,ability:"攻撃力強化",desc:"味方全体の攻撃力を上昇"},
    {id:"parrot",emoji:"🦜",name:"オウム",hp:220,atk:75,range:115,rate:1.5,speed:24,cost:200,ability:"連続攻撃",desc:"攻撃時に2連続でダメージ"},
    {id:"swan",emoji:"🦢",name:"ハクチョウ",hp:400,atk:110,range:100,rate:2.4,speed:20,cost:300,ability:"回復",desc:"近くの味方を少しずつ回復"},
    {id:"flamingo",emoji:"🦩",name:"フラミンゴ",hp:280,atk:95,range:90,rate:1.9,speed:25,cost:260,ability:"後退",desc:"敵を大きく後退させる"},
    {id:"dove",emoji:"🕊️",name:"ハト",hp:180,atk:30,range:115,rate:2,speed:32,cost:150,ability:"速度強化",desc:"味方全体の移動速度を上昇"}
  ],
  enemies: [
    {emoji:"🐶",name:"いぬ",hp:100,atk:12,speed:20,range:34,rate:1.5,score:100},
    {emoji:"🐱",name:"ねこ",hp:80,atk:14,speed:34,range:32,rate:1.2,score:100},
    {emoji:"🐹",name:"ハムスター",hp:55,atk:8,speed:24,range:28,rate:1.1,score:80},
    {emoji:"🐰",name:"うさぎ",hp:90,atk:13,speed:39,range:30,rate:1.3,score:100},
    {emoji:"🦊",name:"きつね",hp:130,atk:20,speed:28,range:38,rate:1.5,score:130},
    {emoji:"🐻",name:"くま",hp:420,atk:35,speed:12,range:42,rate:2.2,score:250},
    {emoji:"🐭",name:"ねずみ",hp:45,atk:7,speed:48,range:25,rate:1,score:80},
    {emoji:"🐼",name:"パンダ",hp:300,atk:22,speed:14,range:40,rate:1.8,score:200},
    {emoji:"🐻‍❄️",name:"シロクマ",hp:500,atk:42,speed:11,range:45,rate:2.5,score:300},
    {emoji:"🐨",name:"コアラ",hp:220,atk:15,speed:13,range:38,rate:2,score:170},
    {emoji:"🐯",name:"トラ",hp:260,atk:38,speed:25,range:40,rate:1.4,score:220},
    {emoji:"🦁",name:"ライオン",hp:900,atk:65,speed:13,range:50,rate:2,score:600,boss:true},
    {emoji:"🐮",name:"うし",hp:350,atk:30,speed:17,range:45,rate:1.8,score:240},
    {emoji:"🐷",name:"ぶた",hp:380,atk:24,speed:12,range:40,rate:1.9,score:230},
    {emoji:"🐵",name:"さる",hp:160,atk:25,speed:31,range:55,rate:1.1,score:160},
    {emoji:"🐺",name:"おおかみ",hp:210,atk:34,speed:32,range:36,rate:1.3,score:200},
    {emoji:"🐗",name:"いのしし",hp:320,atk:40,speed:36,range:35,rate:1.5,score:260},
    {emoji:"🐴",name:"うま",hp:260,atk:29,speed:42,range:38,rate:1.4,score:220},
    {emoji:"🦄",name:"ユニコーン",hp:600,atk:55,speed:23,range:100,rate:2.2,score:450},
    {emoji:"🫎",name:"ヘラジカ",hp:1500,atk:85,speed:10,range:55,rate:2.4,score:1200,boss:true}
  ],
  stages: [
    ["ひよこの草原","基本の敵が登場"],["動物たちの森","すばやい敵に注意"],["ねこねこ平原","敵の数が増加"],["くまさん山脈","高耐久の敵が登場"],["猛獣の王国","中ボスが待ち受ける"],["氷の動物園","特殊な敵が登場"],["大草原の決戦","敵の大群が襲来"],["幻獣の谷","強力な敵に注意"],["動物大連合","強敵が次々と登場"],["最終決戦","最強のボスに挑め"]
  ],
  items: [
    {id:"heal",emoji:"💚",name:"お城回復",desc:"味方のお城を25%回復",cost:1},
    {id:"bomb",emoji:"💥",name:"全体攻撃",desc:"画面内の敵全員に大ダメージ",cost:1},
    {id:"energy",emoji:"⚡",name:"ポイント補給",desc:"出撃ポイントを300回復",cost:1}
  ]
};