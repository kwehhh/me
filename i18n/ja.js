// johnyagiz.dev in Japanese (/ja/): the same keys as i18n/en.js, which explains how the words are written.
//
// ACCEPTED AS IS by John, 22 Dec 2026 ("yeah this looks good, accept as is", from the preview on this Mac), in place of
// his 5A below: the words were written by Claude (21 Dec 2026) and a Japanese speaker has not read them. The build
// now makes this language. The review sheet stays, for a later read.
// John's 5A: a Japanese speaker checks it first; the review sheet, English beside each line, is
// .ai-assist/repos/me-2026-12-20-nurvus-test/i18n-review/ja.md. Until `review.status` below says 'checked' (with who and
// when), the build leaves Japanese out of the site (`npm run build`); `npm run build:drafts` builds it anyway, for
// looking at on this Mac.
//
// Japanese notes:
// - John's 7A: the name stays "John Yagiz" (Latin letters); the greeting is はじめまして、Johnです.
// - breaks('…|…'): a "|" marks where a line may break in a heading or a short label (between phrases, never inside a
//   word); styles.css keeps Japanese headings from breaking anywhere else. The "|" never shows.
// - Polite form (です/ます) throughout, as a personal page addressed to visitors.

const breaks = (text) => text.split('|').join('\u200B');

export default {
  lang: 'ja',
  review: { status: 'checked', draftedBy: 'Claude', draftedOn: '2026-12-21', checkBy: 'a Japanese speaker (John’s 5A)', checkedBy: 'John (accepted as is, from the preview)', checkedOn: '2026-12-22' },

  head: {
    title: 'John Yagiz · シニアフロントエンドエンジニア',
    description: 'John Yagiz — デザインシステムとデータ可視化を専門とするシニアフロントエンドエンジニア。',
  },
  languageLabel: '言語',
  particles: { on: 'パーティクル: オン', off: 'パーティクル: オフ' },
  theme: { light: 'テーマ: ライト', dark: 'テーマ: ダーク' },
  name: 'John Yagiz',

  hero: {
    role: 'シニアフロントエンドエンジニア · デザインシステム',
    pitch: breaks('アクセシビリティを|第一に、|ピクセル単位まで|こだわった|インターフェースを|作っています。|目指すのは、|丁寧な|デザインと、|きれいで|拡張しやすい|コードの|両立。|楽しく|記憶に残る|ユーザー体験への|情熱が、|私の|原動力です。'),
    meta: 'シアトル在住 · UI開発歴10年以上',
    scrollCue: 'スクロールしてご覧ください',
  },

  about: {
    eyebrow: 'プロフィール',
    title: breaks('少しだけ、|自己紹介を'),
    // The waving hand stays with です (a no-break space); the line breaks only after 、 (styles.css).
    greeting: `${breaks('はじめまして、|Johnです')}\u00A0`,
    paragraphs: [
      'シアトルを拠点にするフロントエンドエンジニアです。この10年は、ほかのエンジニアが心から使いたくなるデザインシステムづくりに取り組んできました。',
      [{ strong: 'デザインとエンジニアリング' }, 'が交わるところが、私の居場所です。なめらかなアニメーション、細部まで整ったUI、そして誰もが使えるアクセシビリティ。'],
      ['これまで、秘密の404ページや隠しミニゲームなど、さりげないけれどワクワクする仕掛けを企業向けソフトウェアに忍ばせてきました。使う人に', { strong: '喜び' }, 'を届けることが私の情熱で、いつも最高のユーザー体験を追いかけています。一緒に、楽しいものを作りませんか。'],
    ],
    facts: [
      ['勤務先：', { b: 'Nutanix フロントエンドエンジニア' }],
      [{ b: '10年以上' }, '、デザインシステムとUI基盤の最前線で活動'],
      [{ b: 'WCAG 2.1' }, ' アクセシビリティの推進役'],
      ['D3 で作る', { b: 'データ可視化' }, 'と、独自の仮想化に夢中なオタク'],
      ['イースターエッグ（隠し要素）愛好家 🥚'],
    ],
  },

  stats: {
    years: 'UI開発の年数',
    systems: '公開したデザインシステム',
    accessibility: 'アクセシビリティ第一',
    delight: '心躍る瞬間',
  },

  skills: {
    eyebrow: 'できること',
    title: 'スキルと強み',
    chart: {
      label: 'スキル',
      valueLabel: (n) => `100点中${n}点`,
      table: '表で見る',
      keyName: 'スキル',
      valueName: '点数',
      highestLabel: '（最高）',
    },
    axes: {
      react: 'React',
      typescript: 'TypeScript',
      css: breaks('CSSと|モーション'),
      accessibility: 'アクセシビリティ',
      designSystems: 'デザインシステム',
      dataViz: 'データ可視化',
      performance: 'パフォーマンス',
      creativity: '創造性',
    },
    bars: {
      creativity: '創造性とイースターエッグ',
      css: 'CSSとアニメーション',
      reactTypescript: 'React / TypeScript',
      designSystems: 'デザインシステム',
      accessibility: 'アクセシビリティ（WCAG 2.1）',
    },
  },

  career: {
    eyebrow: '経歴',
    title: 'これまでの仕事',
    present: '現在',
    jobs: {
      nutanix: {
        where: breaks('ワシントン州|シアトル'),
        role: 'フロントエンドエンジニア',
        desc: '企業向けのデザインシステム、アクセシブルなUIコンポーネント、大規模なデータ可視化を開発しています。',
        tags: ['React', 'TypeScript', 'デザインシステム', 'アクセシビリティ', 'データ可視化'],
      },
      acxiom: {
        where: breaks('カリフォルニア州|フォスターシティ'),
        role: 'メールコンテンツ開発者',
        desc: '大手ブランド向けに、レスポンシブでパーソナライズされたメールとランディングページを制作しました。',
        tags: ['HTML/CSS', 'レスポンシブメール', 'パーソナライズ'],
      },
    },
  },

  projects: {
    eyebrow: 'プロジェクト',
    title: '最近作っているもの',
    badges: {
      live: '公開中',
      privateCode: 'コード非公開',
      freePlusPro: '無料 + Pro',
      runsThisSite: 'このサイトの土台',
    },
    builtWithKamil: [{ link: 'kamil', text: 'Kamil' }, 'と一緒に作りました。'],
    launch: '↗ サイトを見る',
    launchLabel: (site) => `${site} を開く`,
    githubLabel: (name) => `GitHub の ${name}`,
    npmLabel: (name) => `npm の ${name}`,
    pictureAlt: (name) => `${name} のトップページ`,
    builtWith: '使用技術',
    items: {
      fieldrun: {
        line: '現場写真を、確実に。チームはスマホで撮影リストを受け取り、写真がすべてそろうまで作業は終わりません。',
        proof: [['14日間', '無料お試し'], ['定額', 'チーム全員'], ['14か月', '写真を保管']],
      },
      wordme: {
        line: '言葉に、居場所を。メモもリストも画像も、ひとつの場所に。オフラインでも使えて、端末間で自動的に同期します。',
        proof: [['100 MB', breaks('無料・|カード不要')], ['圏外', 'でも使える'], ['招待制', '今のところ']],
      },
      imageslicer: {
        line: '画像をアップロードして、きれいなグリッドに切り分け、すべてのピースを書き出せます。サクッと。',
        proof: [['v3.1', '公開中'], ['3', 'プラン'], ['2', '開発者']],
      },
      nurvus: {
        line: 'プレーンDOM版もそろったReactコンポーネントライブラリ。テーマは9種類、専用のドキュメントサイトもあります。',
        proof: [['54', 'UI部品'], ['9', 'テーマ'], ['85', 'npmで公開']],
      },
      animated: {
        line: 'CSSアニメーションの遊び場。キーフレームのタイムライン上でレイヤーを重ねて作り、HTMLとCSSをコピーして使えます。',
        proof: [['4', breaks('すぐ使える|作例')], ['HTML + CSS', breaks('コピーして|使える')]],
      },
      respawn: {
        line: '明示的な生成と再生成を軸にした、高速で軽量なDOMランタイム。このサイトもRespawnで作っています。',
        proof: [['1', '依存関係']],
      },
      warpgate: {
        line: 'モダンなWebアプリをすばやくデプロイ。トークンを入れるだけ。',
        proof: [['9', 'ツール入り']],
      },
      goblin: {
        line: '何日も、いや何週間も使えるユーティリティがたっぷり！',
        proof: [['11', '便利関数'], ['Respawn', 'の土台']],
        pictureLabel: 'ASCIIアート：戦利品の袋を抱えて逃げるゴブリン',
      },
    },
  },

  contact: {
    eyebrow: 'お問い合わせ',
    title: breaks('一緒に、|何かを|作りましょう'),
    line: ['採用やコラボのご相談、大歓迎です。件名に ', { hashtag: '#itsforreal' }, ' と入れていただくと、すぐに気づけます。どんなことに取り組んでいるのか、ぜひ聞かせてください。'],
    crafted: [{ link: 'respawn', text: 'Respawn' }, ' で制作。背景は', { link: 'backdrop', text: 'パーティクルのアニメーション' }, 'です。'],
    privacy: 'プライバシー（英語）',
  },

  privacyNote: 'このページは英語のみです。',
};
