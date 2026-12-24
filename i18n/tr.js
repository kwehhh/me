// johnyagiz.dev in Turkish (/tr/): the same keys as i18n/en.js, which explains how the words are written.
//
// ACCEPTED AS IS by John, 22 Dec 2026 ("yeah this looks good, accept as is", from the preview on this Mac), in place of
// his 5A below: the words were written by Claude (21 Dec 2026) and his dad has not read them. The build
// now makes this language. The review sheet stays, for a later read.
// John's 5A: his dad checks it first; the review sheet, English beside each line, is
// .ai-assist/repos/me-2026-12-20-nurvus-test/i18n-review/tr.md. Until `review.status` below says 'checked' (with who and
// when), the build leaves Turkish out of the site (`npm run build`); `npm run build:drafts` builds it anyway, for
// looking at on this Mac.
//
// Turkish notes:
// - John's 8B: on this page the name is written "John Yağız" (the name at the top, the page title, the © line, and
//   the photo's description).
// - ğ ş İ Ğ Ş are not in the site's Inter file: styles.css adds Inter's Latin Extended piece for them, which only pages
//   that use those letters download (this one; never the English page).
// - A suffix after a name takes an apostrophe: GitHub’da, Nutanix’te, Seattle’da.
// - Siz (formal "you") where the page speaks to the reader.

export default {
  lang: 'tr',
  review: { status: 'checked', draftedBy: 'Claude', draftedOn: '2026-12-21', checkBy: 'John’s dad (John’s 5A)', checkedBy: 'John (accepted as is, from the preview)', checkedOn: '2026-12-22' },

  head: {
    title: 'John Yağız · Kıdemli Front-End Mühendisi',
    description: 'John Yağız — tasarım sistemleri ve veri görselleştirmede uzmanlaşmış kıdemli front-end mühendisi.',
  },
  languageLabel: 'Dil',
  particles: { on: 'Parçacıklar: Açık', off: 'Parçacıklar: Kapalı' },
  theme: { light: 'Tema: Açık', dark: 'Tema: Koyu' },
  name: 'John Yağız',

  hero: {
    role: 'Kıdemli Front-End Mühendisi · Tasarım Sistemleri',
    pitch: 'İyi düşünülmüş tasarımla temiz, ölçeklenebilir kodu buluşturan; erişilebilirliği en başa koyan, piksel piksel kusursuz arayüzler geliştiriyorum. Beni harekete geçiren, keyifli ve akılda kalıcı kullanıcı deneyimlerine duyduğum tutku.',
    meta: 'Seattle, WA · 10 yılı aşkın arayüz deneyimi',
    scrollCue: 'kaydırarak keşfedin',
  },

  about: {
    eyebrow: 'Hakkımda',
    title: 'Biraz benden bahsedeyim',
    greeting: 'Merhaba, ben John ',
    paragraphs: [
      'Seattle’da yaşayan bir front-end mühendisiyim. Son on yılımı, başka mühendislerin gerçekten keyifle kullandığı tasarım sistemleri geliştirerek geçirdim.',
      [{ strong: 'Tasarımla mühendisliğin' }, ' kesişiminde yaşıyorum: pürüzsüz animasyonlar, milimetrik arayüzler ve herkes için işleyen erişilebilirlik.'],
      ['Yıllar içinde kurumsal yazılımlara gizli 404 sayfaları, saklı mini oyunlar ve göze batmayan ama heyecan veren başka dokunuşlar ekledim. Kullanıcılara ', { strong: 'keyif' }, ' yaşatmak benim tutkum; hep en iyi kullanıcı deneyiminin peşindeyim. Haydi, birlikte keyifli bir şeyler yapalım.'],
    ],
    facts: [
      ['Şu an ', { b: 'Nutanix’te Front-End Mühendisi' }],
      [{ b: '10 yılı aşkın' }, ' süredir tasarım sistemleri ve arayüz altyapısının ön saflarında'],
      [{ b: 'WCAG 2.1' }, ' erişilebilirlik savunucusu'],
      ['D3 ile ', { b: 'veri görselleştirme' }, ' ve özel sanallaştırma tutkunu'],
      ['Gizli sürpriz (easter egg) meraklısı 🥚'],
    ],
  },

  stats: {
    years: 'Yıllık arayüz deneyimi',
    systems: 'Yayına alınan tasarım sistemi',
    accessibility: 'Önce erişilebilirlik',
    delight: 'Keyifli anlar',
  },

  skills: {
    eyebrow: 'Yetenekler',
    title: 'Beceriler ve güçlü yanlarım',
    chart: {
      label: 'Beceriler',
      valueLabel: (n) => `100 üzerinden ${n}`,
      table: 'Tablo olarak göster',
      keyName: 'Beceri',
      valueName: 'Puan',
      highestLabel: ', en yüksek',
    },
    axes: {
      react: 'React',
      typescript: 'TypeScript',
      css: 'CSS ve Hareket',
      accessibility: 'Erişilebilirlik',
      designSystems: 'Tasarım Sistemleri',
      dataViz: 'Veri Görselleştirme',
      performance: 'Performans',
      creativity: 'Yaratıcılık',
    },
    bars: {
      creativity: 'Yaratıcılık ve gizli sürprizler',
      css: 'CSS ve animasyon',
      reactTypescript: 'React / TypeScript',
      designSystems: 'Tasarım sistemleri',
      accessibility: 'Erişilebilirlik (WCAG 2.1)',
    },
  },

  career: {
    eyebrow: 'Kariyer',
    title: 'Çalıştığım yerler',
    present: 'Bugün',
    jobs: {
      nutanix: {
        where: 'Seattle, WA',
        role: 'Front-End Mühendisi',
        desc: 'Büyük ölçekte kurumsal tasarım sistemleri, erişilebilir arayüz bileşenleri ve veri görselleştirmeleri geliştiriyorum.',
        tags: ['React', 'TypeScript', 'Tasarım Sistemleri', 'Erişilebilirlik', 'Veri Görselleştirme'],
      },
      acxiom: {
        where: 'Foster City, CA',
        role: 'E-posta İçerik Geliştiricisi',
        desc: 'Büyük markalar için duyarlı (responsive), kişiye özel e-posta ve açılış sayfası deneyimleri hazırladım.',
        tags: ['HTML/CSS', 'Responsive E-posta', 'Kişiselleştirme'],
      },
    },
  },

  projects: {
    eyebrow: 'Projeler',
    title: 'Üzerinde çalıştıklarım',
    badges: {
      live: 'Yayında',
      privateCode: 'Kapalı kaynak',
      freePlusPro: 'Ücretsiz + Pro',
      runsThisSite: 'Bu siteyi çalıştırıyor',
    },
    builtWithKamil: [{ link: 'kamil', text: 'Kamil' }, ' ile birlikte geliştirdik.'],
    launch: '↗ Siteye git',
    launchLabel: (site) => `${site} sitesine git`,
    githubLabel: (name) => `GitHub’da ${name}`,
    npmLabel: (name) => `npm’de ${name}`,
    pictureAlt: (name) => `${name}: ana sayfası`,
    builtWith: 'Kullanılan teknolojiler',
    items: {
      fieldrun: {
        line: 'Saha fotoğrafları, olması gerektiği gibi: ekip çekilecek fotoğrafların tam listesini telefonunda görür ve her fotoğraf gelmeden iş bitmiş sayılmaz.',
        proof: [['14 gün', 'ücretsiz deneme'], ['Tek fiyat', 'tüm ekip için'], ['14 ay', 'fotoğraflar saklanır']],
      },
      wordme: {
        line: 'Sözlerinizin bir yeri var: notlar, listeler ve resimler tek bir yerde. İnternet olmadan da çalışır, cihazlarınız arasında kendiliğinden eşitlenir.',
        proof: [['100 MB', 'ücretsiz, kart gerekmez'], ['Offline', 'bağlanınca eşitlenir'], ['Davetle', 'şimdilik']],
      },
      imageslicer: {
        line: 'Bir görsel yükleyin, düzgün bir ızgaraya bölün, her parçayı dışa aktarın — hem de çabucak.',
        proof: [['v3.1', 'şu an yayında'], ['3', 'paket'], ['2', 'geliştirici']],
      },
      nurvus: {
        line: 'Düz DOM ikizleri, dokuz teması ve kendi doküman sitesi olan bir React bileşen kütüphanesi.',
        proof: [['54', 'bileşen'], ['9', 'tema'], ['85', 'npm sürümü']],
      },
      animated: {
        line: 'CSS animasyonları için bir oyun alanı: anahtar kare zaman çizelgesinde katman katman kurun, sonra HTML ve CSS’ini kopyalayın.',
        proof: [['4', 'hazır animasyon'], ['HTML + CSS', 'kopyalamaya hazır']],
      },
      respawn: {
        line: 'Açıkça oluşturma ve yeniden oluşturma üzerine kurulu, hızlı ve hafif bir DOM çalışma ortamı. Bu site de onunla yapıldı.',
        proof: [['1', 'bağımlılık']],
      },
      warpgate: {
        line: 'Modern web uygulamalarını hızla yayına alın. Jetonu atmanız yeterli.',
        proof: [['9', 'araç bir arada']],
      },
      goblin: {
        line: 'Günlerce, hatta haftalarca yetecek kadar yardımcı araç!',
        proof: [['11', 'yardımcı araç'], ['Respawn', 'bunları kullanır']],
        pictureLabel: 'ASCII sanatı: ganimet çuvalıyla kaçan bir goblin',
      },
    },
  },

  contact: {
    eyebrow: 'İletişim',
    title: 'Birlikte bir şeyler yapalım',
    line: ['İşe alım mı, iş birliği mi? Dikkatimi çekmek için konu satırına ', { hashtag: '#itsforreal' }, ' yazın; üzerinde çalıştığınız şeyi duymayı çok isterim.'],
    crafted: [{ link: 'respawn', text: 'Respawn' }, ' ile bir ', { link: 'backdrop', text: 'parçacık arka planı' }, ' üzerinde hazırlandı.'],
    privacy: 'Gizlilik (İngilizce)',
  },

  privacyNote: 'Bu sayfa yalnızca İngilizce.',
};
