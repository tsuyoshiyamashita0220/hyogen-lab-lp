/* =========================================================
   化けるLP。サイト設定ファイル
   変わる可能性のある情報はここで管理します。
   HTMLを直接書き換えずに、この値を変えれば反映されます。
   ========================================================= */
window.SITE_CONFIG = {

  /* ---- 問い合わせ先 ---- */
  contact: {
    tel: '093-287-4979',
    mail: 'atoriegin@gmail.com',
    // 外部フォームサービス（Formspree等）のPOST先URL。
    // 空の間は「メールアプリで送る方式」になり、画面にもそのことを明示します。
    formEndpoint: ''
  },

  /* ---- 運営情報（フッター） ---- */
  company: {
    lab: '表現科学研究所 HYOGEN LAB 408 for Business',
    operator: 'ジーアイエヌエンタテイメント合同会社',
    // 正式な所在地が確定したら書き換えてください（空にすると非表示）
    address: '福岡県北九州市',
    // 公式WebサイトのURL（空にすると非表示）
    website: ''
  },

  /* ---- 料金 ----
     approved: false の間は、公開ページでは「個別お見積もり」と表示します。
     showProvisional: true にすると、仮価格を「仮価格・未承認」の注記つきで表示します
     （社内確認用のプレビューでのみ true にしてください）。 */
  pricing: {
    approved: false,
    showProvisional: false,
    price: '550,000',
    unit: '円（税込）〜'
  },

  /* ---- 制作実績 ----
     approved: true のものだけが公開ページに表示されます。
     type: 'video' | 'compare' | 'image'
     画像・動画のパスは index.html からの相対パスです。 */
  works: [
    {
      approved: true,
      featured: true,
      type: 'video',
      client: 'ひびきのカイロプラクティック フォレオ店 様',
      title: 'ブランドCM（縦型・30秒）',
      category: ['店舗・施術サービス', '映像・広告制作', 'ブランド設計'],
      summary: '「最近、からだのこと、気になっていませんか？」という問いかけから、相談・施術・来院までの流れを30秒で描いた縦型CM。深い緑とクリーム色で、落ち着いた清潔な印象に設計しました。',
      poster: 'assets/images/v4-open.webp',
      src: 'assets/media/cm-brand.mp4',
      frames: ['assets/images/v4-listen.webp', 'assets/images/v4-care.webp', 'assets/images/v4-end.webp']
    },
    {
      approved: true,
      type: 'video',
      client: 'ひびきのカイロプラクティック フォレオ店 様',
      title: 'Instagram用CM（縦型・30秒）',
      category: ['店舗・施術サービス', '映像・広告制作'],
      summary: 'SNSで指を止めてもらうことを目的に、店名・悩み・施術・買い物ついでの来院までを明るい色と大きな文字で構成した版。',
      poster: 'assets/images/fx-open.webp',
      src: 'assets/media/cm-instagram.mp4'
    },
    {
      approved: true,
      type: 'compare',
      client: 'ひびきのカイロプラクティック フォレオ店 様',
      title: 'CMリニューアル（Before／After）',
      category: ['店舗・施術サービス', '映像・広告制作'],
      summary: '同じ映像素材から、言葉・色・構成を組み立て直しました。つまみを動かして比べられます。',
      before: 'assets/images/ba-before.webp',
      after: 'assets/images/ba-after.webp'
    },
    {
      approved: true,
      type: 'video',
      client: 'HYOGEN LAB 408（自社）',
      title: '制作プロセス紹介CM',
      category: ['映像・広告制作', 'ブランド設計'],
      summary: '「メモ1枚からCMが生まれるまで」を、手書きの質感で見せる自社サービスの紹介映像。',
      poster: 'assets/images/proc-memo.webp',
      src: 'assets/media/process.mp4'
    },
    {
      approved: true,
      type: 'image',
      client: 'HYOGEN LAB 408（自社）',
      title: '縦型CM制作サービスLP',
      category: ['Web制作', 'ブランド設計'],
      summary: 'CM制作サービスのランディングページ。動画プレイヤー、Before/After比較、制作費の回収シミュレーターを実装。',
      image: 'assets/images/lp-cm-desktop.webp',
      imageMobile: 'assets/images/lp-cm-mobile.webp',
      link: 'https://tsuyoshiyamashita0220.github.io/hyogen-lab-lp/'
    }
  ]
};
