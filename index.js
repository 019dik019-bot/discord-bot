require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  Partials,
  Events,
  EmbedBuilder
} = require('discord.js');

const express = require('express');
const app = express();

// =====================
// 🔥 Render用ポート対策（必須）
// =====================
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Bot is alive');
});

app.listen(PORT, () => {
  console.log(`Web server running on ${PORT}`);
});

// =====================
// Discord bot
// =====================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.Guilds // 追加（安定化）
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction,
    Partials.User // 🔥追加（リアクション事故防止）
  ]
});

const voiceStartTimes = new Map();

const CONFIG = {

  welcomeMessage: (member) =>
    `専修大学アイドルマスター研究会へようこそ ${member.user.username}プロデューサー。`,

  keywordReplies: [
    {
      keywords: ["アロナ"],
      reply: "こんにちアロナ！",
      name: "アロナ",
      icon: "https://cdn.discordapp.com/attachments/1517811050307915826/1517821570175864952/E382A2E383ADE3838A_E382A2E383ADE3838A5FE585A8E8BAAB2E706E67.jpeg",
      color: "#00DCFF"
    },

    {
  keywords: ["財布", "さいふ", "サイフ"],
  reply: () => {
    const r = Math.random() * 10;

    if (r < 8) return {
      text: "財布ないわ",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581271589159444613/rectangle_large_type_2_8ddc5500278ef33aafd5fa86f479a2d7.jpeg?ex=6b1e816d&is=6b1d2fed&hm=4c87696dbdc0219a898c67cfa18372e8d1bf2c7223b2f6466bb17b756f14a6c2&"
    };

    if (r < 9) return {
      text: "財布あ、あ、ないわ",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581271589159444613/rectangle_large_type_2_8ddc5500278ef33aafd5fa86f479a2d7.jpeg?ex=6b1e816d&is=6b1d2fed&hm=4c87696dbdc0219a898c67cfa18372e8d1bf2c7223b2f6466bb17b756f14a6c2&"
    };

    if (r < 9.7) return {
      text: "財布あるわ",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581271589159444613/rectangle_large_type_2_8ddc5500278ef33aafd5fa86f479a2d7.jpeg?ex=6b1e816d&is=6b1d2fed&hm=4c87696dbdc0219a898c67cfa18372e8d1bf2c7223b2f6466bb17b756f14a6c2&"
    };

    return {
      text: "財布な、あるわ",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582439722981138585/1000056098.png?ex=6b22c156&is=6b216fd6&hm=55f9fab9910d06f0c88efb060e03874423077f20fee8646e9cf22aa93e182e74&"
    };
  },
  name: "浅倉透",
  icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581271589159444613/rectangle_large_type_2_8ddc5500278ef33aafd5fa86f479a2d7.jpeg?ex=6b1e816d&is=6b1d2fed&hm=4c87696dbdc0219a898c67cfa18372e8d1bf2c7223b2f6466bb17b756f14a6c2&",
  color: "#50D0D0"
  },
    
    {
      keywords: ["餃子", "ぎょうざ", "ギョウザ","パリ"],
      reply: "餃子、パリッとさせたくて",
      name: "風野灯織",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581574619104813078/rectangle_large_type_2_c0d89a4f7359261d6312cf43521fee1c.jpeg?ex=6b1f9ba5&is=6b1e4a25&hm=6ca81abb6453c883b2af6c7783521ecc98a8d0fcca4457a4c687535033de4a10&",
      color: "#144384"
    },

    {
      keywords: ["幸せ", "しあわせ", "あは〜","やは〜", "あはー","やはー","あは～","やは～"],
      reply: "今日も一日楽し〜く、しあわせ〜♡",
      name: "市川雛菜",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581577286401130606/idol_main_1-1.jpeg?ex=6b1f9e21&is=6b1e4ca1&hm=b13de15d1fcdb571a002dca9a5ec4045fea80a4758346002c738428492aae485&",
      color: "#FFC639"
    },

    {
      keywords: ["月曜", "げつよう"],
      reply: "月曜が近いよ",
      name: "園田智代子",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581582436003741830/r1280x720l_2.jpeg?ex=6b1fa2ed&is=6b1e516d&hm=b43c4dd86c6d6c42d0ca7998c727f7e1be6616eae7a1d87c239a74ac691adff2&",
      color: "#F93B90"
    },

    {
      keywords: ["そろり"],
      reply: "そろりそろりと参ります！",
      name: "園田智代子",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581584295552749608/1762661348563_2.jpg?ex=6b1fa4a8&is=6b1e5328&hm=e579633ef8cecf902b4f55047ec5dea54f6bc329f372a531f9b4819d9f08c06e&",
      color: "#F93B90"
    },

    {
      keywords: ["ジョラゴン","智代子さん"],
      reply: "智代子さん……！ありがとう……！　オレ、やるよ……！",
      name: "ジョラゴン",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581586802899288185/HY_p-RQbcAAVr-__2.jpg?ex=6b1fa6fe&is=6b1e557e&hm=6d7acdf443da9ece97ddfe6df2c00051f9957f4aadb49a061652f47b903662d2&",
      color: "#b31b1b"
    },

    {
      keywords: ["とりあえず","ビール","生で"],
      reply: "とりあえず生で",
      name: "小宮果穂",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581589157111660576/55FA421C-2062-4A15-87A5-B635B706F98B_1_201_a.jpeg?ex=6b1fa92f&is=6b1e57af&hm=3c5983729bddf7b5373224257f73fa2927d080dcb6fd00d47f9ac356cb042b7b&",
      color: "#E5461C"
    },

    {
      keywords: ["ひぃん","ひいん"],
      reply: "ひぃん",
      name: "大崎甜花",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581594131241631754/idol_main_1-2.jpeg?ex=6b1fadd1&is=6b1e5c51&hm=585aa845d8551c7290cda0cb9493b5e7d696dda6b732fc059663f7932da89d95&",
      color: "#E75BEC"
    },

    {
      keywords: ["やわらか","柔らか","昼寝"],
      reply: "昼寝したい　昼寝したい",
      name: "やわらか甜花",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581595381563662336/2026-12-13_17.54.32.jpeg?ex=6b1faefb&is=6b1e5d7b&hm=0ba3b75d50ef2778dce06da5c8620625d4dce44721a34acf3a7eb072842370a9&",
      color: "#E75BEC"
    },

    {
      keywords: ["甜花ちゃん","てんかちゃん"],
      reply: "甜花ちゃん！？",
      name: "大崎甘奈",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581596550587617320/hqdefault_2.jpg?ex=6b1fb012&is=6b1e5e92&hm=efa9e148a60d82faca742a0c4391d3608e34f5ce39dc5319b620c46ef17fa293&",
      color: "#F54275"
    },

    {
      keywords: ["牛丼","ぎゅうどん"],
      reply: "わぁ！　牛丼！",
      name: "桑山千雪",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582428104071192778/20190728115247.jpeg?ex=6b22b684&is=6b216504&hm=4bf486fe4cba0fbd22b910ed9f99c96f1e1c5b3ba823c80ebb5a5e1f5cbdff34&",
      color: "#FBFAFA"
    },

    {
      keywords: ["牛丼","ぎゅうどん","膳"],
      reply: "出された膳はお客様の流れを止めぬよう…急ぎ…食する…",
      name: "杜野凛世",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581585759599722517/HY_pmn_bAAAyFxc_2.jpg?ex=6b1fa605&is=6b1e5485&hm=9aa228f7078fc953a45bb743bddde15b41ab40f245a448582cf48965bddfa675&",
      color: "#89C3EB"
    },

    {
      keywords: ["ばか","バカ","馬鹿","ばーか","あほ","アホ","阿呆","阿保","まぬけ","マヌケ","間抜け"],
      reply: "ばーかばーかあほまぬけー！！",
      name: "七草にちか",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582431739416940755/2026-12-16_1.17.45.jpeg?ex=6b22b9e6&is=6b216866&hm=39f7526552c22502f43bd83be678f5732ca3dda7ed0c3c60a9e8267694789754&",
      color: "#A5CFB6"
    },

    {
      keywords: ["天気"],
      reply: "明日のお天気も晴れだね？",
      name: "お天気ヤクザ",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581597874410758244/LACM-14862.jpg?ex=6b1fb14d&is=6b1e5fcd&hm=32a39d854d25f525bfa52f1f7a9e1b8004ea09b730da43b25ca6e0fb016f56ea&",
      color: "#FFA200",
      channelId: "1581234081650319470"
    },

    {
      keywords: ["海老","えび","エビ","揉め","もめ","Every moment","every moment","Every　moment","every　moment"],
      reply: "エビ揉め！",
      name: "illuminationSTARS",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581600332981473300/images-1_2.jpg?ex=6b1fb398&is=6b1e6218&hm=cb3ea09f12bacef02598c9ba6f8cf72ed4f6ebec8935bb3ccbe167026ce01a0c&",
      color: "#FFA200"
    },

    {
      keywords: ["ンゴ"],
      reply: "たべるんごー",
      name: "辻野あかり",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581591225067372574/2026-12-13_17.38.12.jpeg?ex=6b1fab1c&is=6b1e599c&hm=19ffc98a896a929e5aec61295c54968ebcf44c00196a09d9214d76342204cdda&",
      color: "#D3161C"
    },
  
    {
      keywords: ["はみ出し","はみだし"],
      reply: "はみ出したい",
      name: "姫崎莉波",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581603316041912381/2026-12-13_18.23.24.jpeg?ex=6b1fb65f&is=6b1e64df&hm=c1b6db448b886b5a39012e2a04041907eb11aca78a0b613dc56031c739c2384d&",
      color: "#F9C4D6"
    },

    {
      keywords: ["働く","はたらく","労働"],
      reply: "働くぞ！　いっぱい　いっぱい　働け！",
      name: "campus労働",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581604097251868802/2026-12-13_18.28.59.jpeg?ex=6b1fb719&is=6b1e6599&hm=b21221df9ca45c75cfba263f7a36fef7c65b27c6ac804a9ef413b555a3ee9140&",
      color: "#FAD356"
    },

    {
      keywords: ["夕日","うるさい"],
      reply: "A.うるさいよ、バカヤロー！",
      name: "藤田ことね",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581612624775221358/images-2_2.jpg?ex=6b1fbf0a&is=6b1e6d8a&hm=b1e0a1831abe3cb1ca553f9e6b46ed39bf235d2bebf79f1475ef500c1617afd3&",
      color: "#FAD356"
    },

    {
      keywords: ["ナー"],
      reply: "ナー",
      name: "藤田ことね",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581619342875951214/2463172789_2.jpg?ex=6b1fc54c&is=6b1e73cc&hm=fcb61716495d114cd961a080ef9aa129653ceef9b1eabdee65580d809611ce39&",
      color: "#FAD356"
    },

    {
      keywords: ["殺す","足を"],
      reply: "────足を引っ張ったら、殺すから。",
      name: "月村手毬",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581605437667676202/2026-12-13_18.34.41.jpeg?ex=6b1fb859&is=6b1e66d9&hm=4a4f66b80167c369a58bbc8fe598a58a78c3380798b1c107fdccff30e6da3f61&",
      color: "#4FA0CE"
    },

    {
      keywords: ["機械"],
      reply: "私たちは機械じゃない！　人間なんだ……！",
      name: "月村手毬",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581618479583461376/mqdefault_2.jpg?ex=6b1fc47e&is=6b1e72fe&hm=de353dc7bd5be1471470b84038a020064454413878c593a6eb6f1b6b30928f63&",
      color: "#4FA0CE"
    },

    {
      keywords: ["ざこ","ザコ","雑魚"],
      reply: "そっ、そんなこと言ってませんっ！",
      name: "葛城リーリヤ",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581608242977574946/Screenshot_2024-06-07-00-03-32-852_com.bandainamcoent.idolmaster_gakuen_2.jpg?ex=6b1fbaf5&is=6b1e6975&hm=1c3a85e74c11c5d99f4cfc2d71a6df8f7b7c02e7b39728c2209434807663f294&",
      color: "#EFFDFF"
    },

    {
      keywords: ["なんてない","でもそ","前提"],
      reply: "でもそれは、前提だから。",
      name: "葛城リーリヤ",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581620281280303104/images-3_2.jpg?ex=6b1fc62c&is=6b1e74ac&hm=83d3d9b75eaeacf103f915dad3ec905378f84f67637cabd64331558a39b41959&",
      color: "#EFFDFF"
    },

    {
      keywords: ["おお"],
      reply: "おお。",
      name: "篠澤広",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581613634541453312/41OpBumNJYL_2.jpg?ex=6b1fbffb&is=6b1e6e7b&hm=97fe9ca02c0cb9c70a51b6b1600b8b2be7e13daecc4b54ce0438e79215952d41&",
      color: "#48C6DA"
    },

    {
      keywords: ["ままな"],
      reply: () =>
      Math.random() < 0.3
      ? "ままなる。"
      : "……ふふ、ままならないね。",
      name: "篠澤広",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581621358687821834/GTzvoqRbwAMjCyb_2.jpg?ex=6b1fc72d&is=6b1e75ad&hm=9d24428b9f150350cc1b3aa744f613fbd6534e4ba715890f700284fe6b729c58&",
      color: "#48C6DA"
    },

    {
      keywords: ["まりちゃん"],
      reply: "……あなた、まりちゃんのなんなんですか？",
      name: "秦谷美鈴",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581614385758085250/r1280x720l-1.jpeg?ex=6b1fc0ae&is=6b1e6f2e&hm=d1082c223ba02aa2879505a1e90538592fb823a9c1f4ff47bfdc2a8df1fd411b&",
      color: "#A0B6DC"
    },

    {
      keywords: ["まあ","まぁ"],
      reply: "まあ……",
      name: "秦谷美鈴",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581624734020276365/c0fc7cd7a7cebc8101672986218ed1908_2.jpg?ex=6b1fca51&is=6b1e78d1&hm=15a72acd4649fadd010d0a3e480bdbdbdb2aac555c80b7d8172654c2e98b9081&",
      color: "#A0B6DC"
    },
    
    {
      keywords: ["抵抗","無駄","格闘技","嗜"],
      reply: "抵抗は無駄ですよ、格闘技を嗜んでいるので。",
      name: "有村麻央",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581622361336057978/picture_pc_65ab7131e63eb8d75de38a67dee82269.jpeg?ex=6b1fc81c&is=6b1e769c&hm=960257c39f858af26688deb97da6465256dc9abd04a7b7db127cb0abe128d814&",
      color: "#A453A6"
    },

    {
      keywords: ["粉物","お好み焼き","たこ焼き"],
      reply: "ボクは粉物にはうるさくてね",
      name: "有村麻央",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581623811437105202/unnamed_2.jpg?ex=6b1fc975&is=6b1e77f5&hm=9612978b1ac19c820c878e0162071b163f5f94c4f5a70fa690fc152ad6d4e4d1&",
      color: "#A453A6"
    },

    {
      keywords: ["アジフライ","イカフライ","カキフライ","ポテトフライ","カツ","とんかつ","揚げ物"],
      reply: "衣を剥がしておいたわよ！",
      name: "花海咲季",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581616819641262080/GetspgQbsAAa2Fd_2.jpg?ex=6b1fc2f2&is=6b1e7172&hm=ab51cae6316e60178ed44df583007b577f2837e09dbd098895209e958d9c5e4e&",
      color: "#EA4A5B"
    },

    {
      keywords: ["4時"],
      reply: "朝の4時よ！これから走りに出るんでしょ？",
      name: "花海咲季",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581617816384184412/1743604148-HjPNTnsWwkUuy7lAMdRm3V6B.jpeg?ex=6b1fc3e0&is=6b1e7260&hm=e53d29fb06422fcb6362b155a6794889e71d0919d0ae303fed5049d3b4b5edf2&",
      color: "#EA4A5B"
    },

    {
      keywords: ["えっち","エッチ"],
      reply: "え、えっちですよ！　プロデューサーさん！？",
      name: "花海佑芽",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581625868361670707/GO-akZwaMAAex8-_2.jpg?ex=6b1fcb60&is=6b1e79e0&hm=96eb0cd25486c32a14b49bf3f8fdfc03896adfb2e6377c4027fc8189c9065a46&",
      color: "#EF8472"
    },

    {
      keywords: ["びっくり","ビックリ","驚","おどろ","メタモルフォーゼ","!?","！？","まじ","マジ"],
      reply: ":interrobang:",
      name: "氷渡香名江",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581628187425775657/2026-12-13_20.04.27.jpeg?ex=6b1fcd89&is=6b1e7c09&hm=53ab6b06dacb7c28e08b8675030702bf5c139929984012db99191eee0fcbce21&",
      color: "#008969"
    },

    {
      keywords: ["サマーマ"],
      reply: "サマーマ",
      name: "キミとセミブルー",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1581627022902562826/images-4_2.jpg?ex=6b1fcc73&is=6b1e7af3&hm=9490456b101ba371e64231eb44549eaccbf2d46055a1c08402742396cc37ebc9&",
      color: "#00f7ff"
    },

    {
      keywords: ["儚い","そんなこと","会えない","儚くない"],
      reply: "そんなことないだろ！どう見たって儚いだろ！明日にはもう会えなそうだろ！",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["儚い","そんなこと","会えない","儚くない"],
      reply: "女の実家とされていた古民家に行ってももぬけの殻だろ！",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["儚い","そんなこと","会えない","儚くない"],
      reply: "もうお前は！会えないだろう！！",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["儚い","そんなこと","会えない","儚くない"],
      reply: "儚いよってだから　儚いんだってだから",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["儚い","そんなこと","会えない","儚くない"],
      reply: "儚いよって　儚いの！",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["儚い","そんなこと","会えない","儚くない"],
      reply: "ちょごめん見て！ねぇ！？どこが儚くない逆に！？",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["儚い","そんなこと","会えない","儚くない"],
      reply: "見てこれ！えどこが！？　どこが儚くないかな！？",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["ワザップ","ジョルノ","詐欺罪","器物損壊罪"],
      reply: "あなたを詐欺罪と器物損壊罪で訴えます！理由はもちろんお分かりですね？",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["ワザップ","ジョルノ","詐欺罪","器物損壊罪"],
      reply: "あなたが皆をこんなウラ技で騙し、セーブデータを破壊したからです！",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["ワザップ","ジョルノ","詐欺罪","器物損壊罪"],
      reply: "覚悟の準備をしておいて下さい。",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["ワザップ","ジョルノ","詐欺罪","器物損壊罪"],
      reply: "ちかいうちに訴えます。裁判も起こします。裁判所にも問答無用できてもらいます。",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["ワザップ","ジョルノ","詐欺罪","器物損壊罪"],
      reply: "慰謝料の準備もしておいて下さい！貴方は犯罪者です！",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },

    {
      keywords: ["ワザップ","ジョルノ","詐欺罪","器物損壊罪"],
      reply: "刑務所にぶち込まれる楽しみにしておいて下さい！いいですね！",
      name: "河野ひより",
      icon: "https://cdn.discordapp.com/attachments/1581234081650319470/1582440397412638871/image.jpeg?ex=6b22c1f7&is=6b217077&hm=fcc6b612ec530a5ab378c6ed71e730d00c0cdd454383d77acff1f50e1a765305&",
      color: "#fa8333"
    },
  ],

  voiceStartMessage: (channel) =>
    `通話が始まったみたいだね`,

  voiceEndMessage: (channel, durationText) =>
    `通話が終わったみたいだね
${durationText}`,
};


//通話ログ対応//
const VOICE_LOG_CHANNELS = {
  "1488908186042896680": "1490605529209376838",
  "1581234120590360657": "1581234081650319470",
};


//リアクションロール

//const reactionRoles = {
  //'1517773559814946926': {
    //'🎮': 'ロールID1',
    //'1️⃣':'1517225234577490211',
    //'2️⃣':'1517225899202711674',
    //'3️⃣':'1517225954286768188',
    //'4️⃣':'1517226056170340605',
    //'5️⃣':'1517227002137153546',
    //'6️⃣':'1517227086710964414',
    //'🇪':'1517227124803637339',
    //'🔚':'1517227212493819904',
    //'0️⃣':'1517227266441084989',
    //'🇽':'1517227294270292089',
    //'🆕':'1517227729186066484',
    //'⭕':'1517231254250983434',
  //},
//};

// サーバー参加
client.on(Events.GuildMemberAdd, member => {
  const channel = member.guild.systemChannel;
  if (!channel) return;
  channel.send(CONFIG.welcomeMessage(member));
});

// 🔥 自動返信（全部出す版）
client.on(Events.MessageCreate, async message => {
  if (message.author.bot) return;

    // 返信しないチャンネル
  const ignoredChannels = [
    //告知
    "1496165420565266614",
    //自己紹介
    "1488909124375941201",
    //各種連絡
    "1490592261249957938",
    //配布資料
    "1578950998272245841",
    //サークル企画
    "1531547239737069686",
    //会議場
    "1579123303807848448",
    //botキーワード募集
    "1581278754913919008"
  ];

  if (ignoredChannels.includes(message.channel.id)) return;

  const embeds = [];

  for (const item of CONFIG.keywordReplies) {
    
  　if (item.channelId && message.channel.id !== item.channelId) continue;

    const allMatch = item.match === "AND"
  ? item.keywords.every(word => message.content.includes(word))
  : item.keywords.some(word => message.content.includes(word));

    if (allMatch) {
  const result = typeof item.reply === "function"
    ? item.reply()
    : item.reply;

  const embed = new EmbedBuilder()
    .setColor(item.color || '#00DCFF')
    .setDescription(
      typeof result === "string" ? result : result.text
    )
    .setAuthor({
      name: item.name,
      iconURL: typeof result === "string"
        ? item.icon
        : result.icon
    });

  embeds.push(embed);
}
  }

  if (embeds.length === 0) return;

  // 10個制限対策
  for (let i = 0; i < embeds.length; i += 10) {
    await message.reply({ embeds: embeds.slice(i, i + 10) });
  }
});

// 通話ログ
client.on(Events.VoiceStateUpdate, (oldState, newState) => {

  if (!oldState.channel && newState.channel) {

    const vc = newState.channel;
    const logChannelId = VOICE_LOG_CHANNELS[vc.id];
    if (!logChannelId) return;

    const logChannel = vc.guild.channels.cache.get(logChannelId);
    if (!logChannel) return;

    if (vc.members.size === 1) {
  voiceStartTimes.set(vc.id, Date.now());

  const member = newState.member;

  const embed = new EmbedBuilder()
    .setColor('#ff8e8e')
    .setDescription(
  `### ${CONFIG.voiceStartMessage(vc)}\n\n始めた人：${member.displayName}`
    )
    .setThumbnail(member.displayAvatarURL({ size: 128 }));

  logChannel.send({ embeds: [embed] });
  }
  }

  if (oldState.channel && !newState.channel) {

    const vc = oldState.channel;

    const logChannelId = VOICE_LOG_CHANNELS[vc.id];
    if (!logChannelId) return;

    const logChannel = vc.guild.channels.cache.get(logChannelId);
    if (!logChannel) return;

    if (vc.members.size === 0) {

      const startTime = voiceStartTimes.get(vc.id);

      let durationText = "不明";

      if (startTime) {
        const seconds = Math.floor((Date.now() - startTime) / 1000);

        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;

        durationText = `${h}時間${m}分${s}秒の通話だったよ`;

        voiceStartTimes.delete(vc.id);
      }

      const embed = new EmbedBuilder()
        .setColor('#8e8eff')
        .setDescription(`### ${CONFIG.voiceEndMessage(vc, durationText)}`);

      logChannel.send({ embeds: [embed] });
    }
  }
});

// リアクションロール（そのまま）
client.on(Events.MessageReactionAdd, async (reaction, user) => {
  if (user.bot) return;
  try {
    if (reaction.partial) await reaction.fetch();

    const roleMap = reactionRoles[reaction.message.id];
    if (!roleMap) return;

    const emojiKey = reaction.emoji.id || reaction.emoji.name;
    const roleId = roleMap[emojiKey];
    if (!roleId) return;

    const member = await reaction.message.guild.members.fetch(user.id);

    if (!member.roles.cache.has(roleId)) {
      await member.roles.add(roleId);
    }
  } catch (err) {
    console.error(err);
  }
});

client.on(Events.MessageReactionRemove, async (reaction, user) => {
  if (user.bot) return;
  try {
    if (reaction.partial) await reaction.fetch();

    const roleMap = reactionRoles[reaction.message.id];
    if (!roleMap) return;

    const emojiKey = reaction.emoji.id || reaction.emoji.name;
    const roleId = roleMap[emojiKey];

    const member = await reaction.message.guild.members.fetch(user.id);

    if (member.roles.cache.has(roleId)) {
      await member.roles.remove(roleId);
    }
  } catch (err) {
    console.error(err);
  }
});

client.once(Events.ClientReady, readyClient => {
  console.log(`Discord logged in as ${readyClient.user.tag}`);
});

client.login(process.env.TOKEN);
