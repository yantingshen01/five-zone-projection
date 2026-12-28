'use strict';
function makePanoramaSearch(panoramaIndex, extraTitles = new Map()) {
  const normalize = s => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').normalize('NFC')
    .replace(/[_\-·,，、。/／\s]+/g, ' ').trim();

  // Each line connects user vocabulary to words in the photo metadata.
  const words = new Map();
  const groups = {
    '日落 落日 夕阳 晚霞 斜阳 夕日 夕焼け 日の入り 夕陽 atardecer atardeceres ocaso': 'sunset',
    '黄昏 傍晚 暮色 薄暮 夕暮れ 夕方 anochecer crepúsculo': 'dusk evening twilight sunset',
    '日出 朝阳 朝霞 晨曦 破晓 黎明 朝日 日の出 夜明け amanecer alba': 'sunrise dawn',
    '清晨 早晨 早上 晨 朝 早朝 mañana': 'morning dawn sunrise', '中午 正午 昼 mediodía': 'midday', '下午 午后 午後 tarde': 'afternoon',
    '夜 晚上 夜晚 夜间 夜色 夜景 深夜 晩 夜間 noche nocturno nocturna night': '夜景 night', '夜空 星空 星星 星辰 星夜 星 estrellado estrellas': 'stars starry galaxy astronomy',
    '银河 星河 天の川 銀河 galaxia': 'galaxy milky', '月亮 月光 明月 月 luna lunar': 'moon moonlit',
    '雪 下雪 雪景 积雪 雪景色 nieve nevado nevada': 'snow snowy', '冬 冬天 冬季 冬日 invierno invernal': 'winter snow frozen',
    '秋 秋色 秋天 秋季 金秋 紅葉 otoño otoñal': 'autumn fall', '春天 春季 春 primavera': 'spring', '夏天 夏季 夏 verano': 'summer', '冰 冰面 冰冻 氷 hielo congelado': 'ice frozen',
    '雨 雨天 下雨 雨降り lluvia lluvioso': 'rain rainy', '雾 云雾 大雾 雾气 霧 靄 niebla neblina': 'fog mist misty foggy',
    '云 多云 云彩 云层 雲 nubes nube nublado': 'cloud clouds cloudy', '天空 纯天空 空 cielo sky': '天空 puresky', '阴天 曇り': 'overcast',
    '晴天 晴空 蓝天 晴れ 青空 soleado despejado': 'clear sunny', '阳光 太阳 太陽 sol': 'sun sunny', '风暴 暴风雨 嵐 tormenta': 'storm',
    '海 大海 海边 海滨 海岸 海岸线 海洋 海上 海景 海辺 海浜 costa mar océano coast sea seaside': '海岸 coast',
    '沙滩 海滩 沙滩边 浜辺 浜 ビーチ playa playas': 'beach beaches', '海浪 浪花 波 olas': 'wave waves', '悬崖 峭壁 崖 acantilado': 'cliff cliffs',
    '港口 海港 港 puerto': 'harbor harbour port marina', '码头 桟橋 muelle': 'pier dock jetty', '灯塔 灯台 faro': 'lighthouse',
    '湖 湖边 湖泊 湖畔 湖面 湖水 lago lagos': 'lake lakes lakeside', '河 江 江边 河边 江畔 河畔 河流 川 川辺 川沿い río ríos': 'river riverside riverbank',
    '运河 運河 canal': 'canal', '池塘 水池 池 estanque': 'pond', '瀑布 滝 cascada': 'waterfall', '水族馆 海洋馆 水族館 acuario': 'aquarium',
    '山 山顶 山脉 高山 山峰 山頂 山脈 山々 montaña montañas monte cima': 'mountain mountains hill hilltop hillside summit peak alps',
    '山谷 峡谷 谷 valle cañón': 'valley canyon', '沙漠 荒漠 砂漠 desierto': 'desert arid', '沙丘 砂丘 dunas': 'dunes dune',
    '森林 树林 林间 林地 森 林 bosque bosques selva': 'forest woodland woods', '树 树木 木 木々 樹木 árbol árboles': 'tree trees', '松林 松树 松 pino pinos': 'pine pines',
    '草地 草原 草甸 草坪 芝生 prado hierba pradera': 'grass meadow lawn grassland', '花 花海 花田 鲜花 花畑 flor flores': 'flower flowers sunflowers',
    '向日葵 ひまわり ヒマワリ girasol girasoles': 'sunflowers sunflower', '田野 田园 农田 畑 田園 campo granja': 'field farm meadow', '乡村 乡下 田舎 pueblo rural': 'rural countryside farm',
    '自然 大自然 风景 风光 自然风光 風景 景色 自然風景 naturaleza paisaje paisajes nature': '自然 nature', '户外 室外 屋外 exterior': 'outdoor', '公园 公園 parque': 'park', '花园 园林 庭 庭園 jardín': 'garden',
    '城 城市 都市 市区 都会 市街地 ciudad ciudades urbano urbana city urban': '城市 city urban', '小镇 城镇 町 villa': 'town', '街 街道 街头 大街 通り calle calles': 'street streets',
    '公路 道路 马路 carretera': 'road highway', '小路 小径 道 小道 sendero camino paseo': 'trail path', '桥 大桥 桥梁 橋 puente': 'bridge bridges',
    '广场 広場 plaza': 'square plaza platz', '建筑 建筑物 建築 建物 arquitectura edificio edificios': 'architecture building buildings', '高楼 大楼 高層ビル rascacielos': 'building buildings skyscraper',
    '天际线 スカイライン horizonte': 'skyline', '灯光 灯火 光 luces': 'lamp lights lighting neon', '霓虹 霓虹灯 ネオン neón': 'neon', '屋顶 楼顶 屋上 tejado': 'rooftop roof',
    '车站 火车站 駅 estación': 'station', '地铁 地铁站 地下鉄 metro': 'metro subway', '火车 電車 tren': 'train', '隧道 トンネル túnel': 'tunnel',
    '室内 屋内 interior interiores indoor indoors': '室内 indoor', '教堂 礼拜堂 教会 大聖堂 礼拝堂 聖堂 iglesia catedral capilla': 'church cathedral chapel', '城堡 castillo': 'castle', '博物馆 博物館 museo': 'museum',
    '咖啡 咖啡厅 咖啡馆 咖啡店 カフェ 珈琲 cafetería café': 'cafe coffee', '餐馆 餐厅 レストラン restaurante': 'restaurant dining', '酒吧 バー': 'bar pub',
    '房间 部屋 habitación': 'room', '客厅 リビング salón': 'lounge living', '卧室 寝室 dormitorio': 'bedroom', '厨房 キッチン cocina': 'kitchen', '办公室 オフィス oficina': 'office',
    '摄影棚 影棚 工作室 スタジオ アトリエ estudio taller': 'studio workshop', '舞厅 舞池 舞踏室 baile': 'ballroom dancing', '舞台 escenario': 'stage', '剧院 劇場 teatro': 'theater theatre',
    '仓库 倉庫 almacén': 'warehouse', '工厂 工場 fábrica': 'factory industrial', '废墟 废弃 廃墟 ruinas': 'abandoned ruin ruins',
    '中国 china': 'china chinese', '上海': 'shanghai', '外滩 外灘 バンド': 'bund', '长城 万里の長城': 'mutianyu', '欧洲 ヨーロッパ europa': 'europe',
    '東京 东京 tokio': 'tokyo', '日本 japón': 'japan japanese', '京都 kioto': 'kyoto', 'ベルリン 柏林': 'berlin',
    '伦敦 ロンドン londres': 'london', '威尼斯 ベネチア ヴェネツィア ヴェニス venecia': 'venice', '巴黎 パリ parís': 'paris', '罗马 ローマ roma': 'rome', '德国 ドイツ alemania': 'germany german',
    '意大利 イタリア italia': 'italy italian', '阿姆斯特丹 アムステルダム': 'amsterdam', '阿尔卑斯山 阿尔卑斯 アルプス アルプス山脈 alpes': 'alps alpine'
  };
  let longest = 1;
  for (const [names, alternatives] of Object.entries(groups)) {
    const choices = alternatives.split(' ').map(word => ' ' + word + ' ');
    for (const name of normalize(names).split(' ')) {
      longest = Math.max(longest, name.length);
      words.set(name, choices);
    }
  }
  const rows = panoramaIndex.map(([slug, title, themes, tags, sourceTitle]) => {
    const names = [...new Set([slug, title, sourceTitle, extraTitles.get(slug)].flat().filter(Boolean).map(normalize))];
    const heading = ' ' + names.join(' ') + ' ';
    return {slug, names, heading, themes: themes.split(' '), text: heading + themes + ' ' + normalize(tags) + ' '};
  });

  // Longest match keeps 上海 together, while 海边日落 becomes 海边 AND 日落.
  const stopwords = new Set(['的','の','に','de','el','del','la','al','en','las','los','a','con','the','at','in','on','and','of']);
  function split(input) {
    input = input.replace(/\bpuesta (?:de|del) sol\b/g, 'atardecer')
      .replace(/\bsalida (?:de|del) sol\b/g, 'amanecer').replace(/\bvia lactea\b/g, 'galaxia');
    const terms = [];
    for (const run of input.match(/[\u3040-\u30ff\u3400-\u9fff]+|[^\u3040-\u30ff\u3400-\u9fff\s]+/gu) || []) {
      if (!/^[\u3040-\u30ff\u3400-\u9fff]/u.test(run)) {
        terms.push({key:run, choices:words.get(run), token:' ' + run + (run === 'rain' ? ' ' : '')});
        continue;
      }
      let start = 0;
      for (let i = 0; i < run.length;) {
        let end = Math.min(i + longest, run.length);
        while (end > i && !words.has(run.slice(i, end))) end--;
        if (end === i) { i++; continue; }
        if (i > start) terms.push({key:run.slice(start, i)});
        const key = run.slice(i, end);
        terms.push({key, choices:words.get(key)});
        i = start = end;
      }
      if (start < run.length) terms.push({key:run.slice(start)});
    }
    const content = terms.filter(t => !stopwords.has(t.key));
    return content.length ? content : terms;
  }

  return (query = '', theme = '全部') => {
    const input = normalize(query.slice(0, 180));
    const terms = split(input);
    if (terms.length > 24) return [];
    // Stable ranks preserve the curated order within each level of relevance.
    const exact = [], title = [], strong = [], matches = [];
    const phrase = /[a-z0-9]/.test(input[0]) ? ' ' + input + (input === 'rain' ? ' ' : '') : input;
    const test = (text, {key, token, choices}) =>
      (token ? text.includes(token) : key !== '海' && text.includes(key)) || choices?.some(choice => text.includes(choice));
    for (const row of rows) {
      if (theme !== '全部' && !row.themes.includes(theme)) continue;
      if (!input) { matches.push(row.slug); continue; }
      if (row.names.includes(input)) { exact.push(row.slug); continue; }
      if (input !== '海' && row.heading.includes(phrase)) { title.push(row.slug); continue; }
      if (terms.every(term => test(row.text, term))) {
        (terms.every(term => test(row.heading, term)) ? strong : matches).push(row.slug);
      }
    }
    return exact.concat(title, strong, matches);
  };
}
