import type { EffectMeshType } from './generators/effectMeshGenerator'

export type Language = 'ja' | 'en'

type MeshTypeLabels = Record<EffectMeshType, string>

export interface UiText {
  language: string
  japanese: string
  english: string
  panelTitle: string
  meshType: string
  divisions: string
  hemisphereDivisions: string
  widthDivisions: string
  thickness: string
  length: string
  size: string
  curve: string
  topCurve: string
  taper: string
  taperStart: string
  taperEnd: string
  taperBottom: string
  taperTop: string
  spread: string
  honeycombGap: string
  honeycombYCurve: string
  honeycombXCurve: string
  honeycombRandomRemoval: string
  honeycombRandomSeed: string
  honeycombUvMode: string
  honeycombUvSquare: string
  honeycombUvPolygon: string
  honeycombUvLayout: string
  honeycombExtraOffsetRows: string
  honeycombCenterRingRemoval: string
  bottomSpread: string
  vertexAlpha: string
  vertexAlphaTop: string
  vertexAlphaBottom: string
  vertexAlphaRange: string
  vertexAlphaTopRange: string
  vertexAlphaBottomRange: string
  vertexAlphaStrength: string
  vertexAlphaRangeShort: string
  vertexAlphaSideTop: string
  vertexAlphaSideBottom: string
  vertexAlphaSideStart: string
  vertexAlphaSideEnd: string
  vertexAlphaSideOuter: string
  vertexAlphaSideInner: string
  vertexAlphaSideTip: string
  vertexAlphaSideTail: string
  spreadStart: string
  spreadEnd: string
  twist: string
  wave: string
  waveCount: string
  waveCountX: string
  waveCountY: string
  featherBend: string
  featherAsymmetry: string
  starPoints: string
  starDepth: string
  spiralTurns: string
  spiralDepth: string
  rockDetail: string
  rockRoughness: string
  rockFlatness: string
  rockFlatBottom: string
  rockSizeVariation: string
  rockCount: string
  rockPieceSize: string
  debrisScatter: string
  debrisVertical: string
  rockRingDiameter: string
  rockRingJitter: string
  uvScrollSpeedU: string
  uvScrollSpeedV: string
  additivePreview: string
  pieceColor: string
  pieceColorNote: string
  batchExport: string
  batchCount: string
  batchButton: string
  batchNote: string
  crystalTip: string
  crystalTilt: string
  sizeVariation: string
  clusterArea: string
  sides: string
  pieceCount: string
  heightLabel: string
  pieceWidth: string
  spikeTilt: string
  spikeBend: string
  heightVariation: string
  boltCorners: string
  boltAmplitude: string
  boltTaper: string
  boltBranches: string
  boltBranchLength: string
  coneRim: string
  coneBase: string
  coneCurve: string
  coneRimWave: string
  coneWaves: string
  heightDivisions: string
  radialDivisions: string
  chessPiece: string
  widthScale: string
  waveHeight: string
  waveHeightX: string
  waveHeightY: string
  waveHeightZ: string
  waveOffset: string
  seed: string
  seedX: string
  seedY: string
  cylinderDivisions: string
  cylinderScale: string
  beamEndCap: string
  yClip: string
  wireframe: string
  showUV: string
  texture3D: string
  uvScroll: string
  autoRotateY: string
  autoRotateYSpeed: string
  meshTypeGrid: string
  thumbnailSelect: string
  thumbnailRotationExport: string
  thumbnailRotationCopied: string
  thumbnailRotationLogged: string
  reset: string
  texture: string
  textureTiling: string
  chooseImage: string
  checker: string
  uvRotate: string
  mirrorZ: string
  doubleSided: string
  crossMesh: string
  polygonCount: string
  show: string
  on: string
  off: string
  pivot: string
  pivotPosition: string
  pivotToBoundsCenter: string
  pivotSnapToVertex: string
  scale: string
  rotation: string
  dragToAdjust: string
  export: string
  status: string
  ready: string
  loading: string
  exportWaiting: string
  exportFailed: string
  unknownError: string
  exporting: string
  degrees: string
  triangles: string
  downloadAsFBX: string
  downloadAsGLB: string
  downloadAsGLTF: string
  downloadAsOBJ: string
  downloadHoneycombPartJSON: string
  honeycombPartIdExport: string
  usageAndPrivacy: string
  close: string
  usageTermsTitle: string
  outputLicenseTitle: string
  outputLicenseBody: string
  attributionTitle: string
  attributionBody: string
  appLicenseTitle: string
  appLicenseBody: string
  privacyTitle: string
  privacyBody: string
  repositoryTitle: string
  repositoryBody: string
  repositoryLink: string
  contactTitle: string
  contactBody: string
  contactLink: string
  meshTypes: MeshTypeLabels
}

const meshTypesEn: MeshTypeLabels = {
  slash: 'Slash / Straight',
  ribbon: 'Ribbon / Wave',
  lightningRibbon: 'Ribbon / Lightning',
  arc: 'Slash / Arc',
  arcRibbon: 'Ribbon / Curve',
  spiral: 'Spiral',
  risingSpiralRibbon: 'Tornado / Ribbon',
  cylinderSpiralRibbon: 'Tornado / Cylinder',
  burst: 'Burst',
  plane: 'Plane',
  honeycombPlane: 'Honeycomb Plane',
  honeycombRadialPlane: 'Honeycomb Radial Plane',
  honeycombSphere: 'Honeycomb Sphere',
  flatRing: 'Ring',
  sphere: 'Sphere',
  hemisphere: 'Hemisphere Y',
  zHemisphere: 'Hemisphere Z',
  openCylinder: 'Shockwave / Cylinder',
  beamDome: 'Beam',
  feather: 'Feather',
  star: 'Star',
  flatSpiral: 'Spiral / Flat',
  rock: 'Rock',
  debris: 'Debris',
  rockRing: 'Rock Ring',
  crystal: 'Crystal',
  spikes: 'Spikes',
  lightningStrip: 'Lightning Strip',
  cone: 'Cone',
  chess: 'Chess Piece',
}

const meshTypesJa: MeshTypeLabels = {
  slash: 'スラッシュ / 三日月',
  ribbon: 'リボン / 軌跡',
  lightningRibbon: 'ライトニングリボン / 稲妻',
  arc: '円弧 / リング断片',
  arcRibbon: 'リボン/カーブ',
  spiral: 'スパイラル',
  risingSpiralRibbon: '上昇スパイラルリボン / 竜巻',
  cylinderSpiralRibbon: '円柱スパイラルリボン / 竜巻',
  burst: 'バースト',
  plane: '平面 / 四角形',
  honeycombPlane: 'ハニカム / 平面',
  honeycombRadialPlane: 'ハニカム / 放射平面',
  honeycombSphere: 'ハニカム / 球面',
  flatRing: 'フラットリング',
  sphere: '球',
  hemisphere: '半球',
  zHemisphere: 'Z半球',
  openCylinder: '円柱 / キャップなし',
  beamDome: 'ビーム / ドームキャップ',
  feather: '羽根',
  star: '星形',
  flatSpiral: '渦巻き',
  rock: '岩',
  debris: '破片',
  rockRing: '岩の輪',
  crystal: 'クリスタル',
  spikes: 'トゲ',
  lightningStrip: '稲妻ストリップ',
  cone: 'コーン',
  chess: 'チェスの駒',
}

export const uiText: Record<Language, UiText> = {
  ja: {
    language: '言語',
    japanese: '日本語',
    english: 'English',
    panelTitle: 'メッシュ設定',
    meshType: 'メッシュタイプ',
    divisions: '分割数 X',
    hemisphereDivisions: '分割数/半球',
    widthDivisions: '分割数 Y',
    thickness: '幅',
    length: '長さ',
    size: '大きさ',
    curve: 'カーブ',
    topCurve: 'ふくらみ',
    taper: 'テーパー',
    taperStart: 'テーパー 始点',
    taperEnd: 'テーパー 終点',
    taperBottom: 'テーパー 下部',
    taperTop: 'テーパー 上部',
    spread: '広がり',
    honeycombGap: '隙間',
    honeycombYCurve: 'Y軸カーブ',
    honeycombXCurve: 'X軸カーブ',
    honeycombRandomRemoval: 'ランダム削除',
    honeycombRandomSeed: 'ランダムシード',
    honeycombUvMode: 'UV形状',
    honeycombUvSquare: '四角',
    honeycombUvPolygon: '六角形',
    honeycombUvLayout: '全体配置',
    honeycombExtraOffsetRows: '偶数列+1',
    honeycombCenterRingRemoval: '中心リング削除',
    bottomSpread: '下部広がり',
    vertexAlpha: '頂点アルファ',
    vertexAlphaTop: '強度 上部',
    vertexAlphaBottom: '強度 下部',
    vertexAlphaRange: '頂点アルファ 範囲',
    vertexAlphaTopRange: '範囲 上部',
    vertexAlphaBottomRange: '範囲 下部',
    vertexAlphaStrength: '強度',
    vertexAlphaRangeShort: '範囲',
    vertexAlphaSideTop: '上部',
    vertexAlphaSideBottom: '下部',
    vertexAlphaSideStart: '始点',
    vertexAlphaSideEnd: '終点',
    vertexAlphaSideOuter: '外周',
    vertexAlphaSideInner: '内周',
    vertexAlphaSideTip: '先端',
    vertexAlphaSideTail: '終端',
    spreadStart: '広がり 下部',
    spreadEnd: '広がり 上部',
    twist: 'ねじれ',
    wave: '波',
    waveCount: '波数',
    waveCountX: '波数 X',
    waveCountY: '波数 Y',
    featherBend: 'しなり',
    featherAsymmetry: '左右の非対称',
    starPoints: 'とがりの数',
    starDepth: 'へこみ',
    spiralTurns: '巻き数',
    spiralDepth: 'すり鉢の深さ',
    rockDetail: '細かさ',
    rockRoughness: 'ごつごつ',
    rockFlatness: '平たさ',
    rockFlatBottom: '底の平ら',
    rockSizeVariation: 'サイズのばらつき',
    rockCount: '個数',
    rockPieceSize: '1個の大きさ',
    debrisScatter: '散らばり範囲',
    debrisVertical: '上下の散らばり',
    rockRingDiameter: '直径',
    rockRingJitter: '位置のばらつき',
    uvScrollSpeedU: 'スクロール速度 U',
    uvScrollSpeedV: 'スクロール速度 V',
    additivePreview: '加算表示（エフェクト風）',
    pieceColor: 'ピースごとの乱数を頂点カラーに',
    pieceColorNote: 'R・G・Bに0〜1の乱数が1ピースずつ入ります。UEのマテリアルでVertex Colorを使うと、ピースごとに時間差のディゾルブや色の違いを付けられます。OBJとGLBに含まれます。',
    batchExport: 'シード違いをまとめて書き出し',
    batchCount: '個数',
    batchButton: 'ZIPで書き出す',
    batchNote: '今の設定のまま、シードだけを1ずつ変えたOBJをZIPにまとめます。',
    crystalTip: '先端の長さ',
    crystalTilt: '広がり（傾き）',
    sizeVariation: 'サイズのばらつき',
    clusterArea: '配置の広さ',
    sides: '角の数',
    pieceCount: '本数',
    heightLabel: '高さ',
    pieceWidth: '太さ',
    spikeTilt: '外向きの傾き',
    spikeBend: '反り',
    heightVariation: '高さのばらつき',
    boltCorners: '折れ回数',
    boltAmplitude: '振れ幅',
    boltTaper: '先細り',
    boltBranches: '枝の数',
    boltBranchLength: '枝の長さ',
    coneRim: '開口部の半径',
    coneBase: '根元の太さ',
    coneCurve: '広がり方',
    coneRimWave: 'フチの波打ち',
    coneWaves: '波の数',
    heightDivisions: '高さの分割',
    radialDivisions: '周りの分割',
    chessPiece: '駒の種類',
    widthScale: '太さ（倍率）',
    waveHeight: '波の高さ',
    waveHeightX: '波の高さ X',
    waveHeightY: '波の高さ Y',
    waveHeightZ: '波の高さ Z',
    waveOffset: '波オフセット',
    seed: 'シード',
    seedX: 'シード X',
    seedY: 'シード Y',
    cylinderDivisions: '分割数/円柱',
    cylinderScale: '円柱スケール',
    beamEndCap: '先端を閉じる',
    yClip: 'Yクリップ',
    wireframe: 'ワイヤーフレーム',
    showUV: 'UV表示',
    texture3D: 'テクスチャ表示',
    uvScroll: 'UVスクロール',
    autoRotateY: '撮影用Y回転',
    autoRotateYSpeed: 'Y回転速度',
    meshTypeGrid: 'サムネイルグリッド',
    thumbnailSelect: 'サムネイル選択',
    thumbnailRotationExport: '角度を出力',
    thumbnailRotationCopied: 'コピーしました',
    thumbnailRotationLogged: 'コンソールへ出力しました',
    reset: 'リセット',
    texture: 'テクスチャ',
    textureTiling: 'タイリング',
    chooseImage: '画像を選択',
    checker: 'チェッカー',
    uvRotate: 'UV回転',
    mirrorZ: 'Zミラー',
    doubleSided: '両面',
    crossMesh: 'クロスメッシュ',
    polygonCount: 'ポリゴン数',
    show: '表示',
    on: 'オン',
    off: 'オフ',
    pivot: 'ピボット',
    pivotPosition: 'ピボット位置',
    pivotToBoundsCenter: '中心へ',
    pivotSnapToVertex: 'スナップ',
    scale: 'スケール',
    rotation: '回転',
    dragToAdjust: '左右にドラッグして調整',
    export: 'エクスポート',
    status: '状態',
    ready: '準備完了',
    loading: '読み込み中...',
    exportWaiting: 'メッシュの生成待機中です',
    exportFailed: 'エクスポート失敗',
    unknownError: '不明なエラー',
    exporting: 'エクスポート中...',
    degrees: '度',
    triangles: '三角形',
    downloadAsFBX: 'FBX形式でダウンロード (Maya, 3DS Max, MotionBuilder対応)',
    downloadAsGLB: 'GLB形式でダウンロード (Unity, UE5推奨)',
    downloadAsGLTF: 'GLTF形式でダウンロード (JSON形式)',
    downloadAsOBJ: 'OBJ形式でダウンロード (汎用フォーマット)',
    downloadHoneycombPartJSON: 'ハニカムパーツ対応JSONをダウンロード',
    honeycombPartIdExport: 'パーツID書き出し',
    usageAndPrivacy: '利用条件 / Privacy',
    close: '閉じる',
    usageTermsTitle: '利用条件とプライバシー',
    outputLicenseTitle: '生成メッシュの利用',
    outputLicenseBody:
      'このツールで生成・エクスポートしたメッシュは、個人制作、商用作品、ゲーム、映像、アセット制作などで自由に利用できます。',
    attributionTitle: 'クレジット表記',
    attributionBody:
      '生成メッシュの利用にあたってクレジット表記は不要です。もし可能であれば Effect Mesh Generator の名前やリンクを添えてもらえると嬉しいです。',
    appLicenseTitle: 'アプリ本体のライセンス',
    appLicenseBody:
      'アプリ本体のソースコードは MIT License です。ソースコードをコピー、改変、再配布する場合は、著作権表示とライセンス文を残してください。',
    privacyTitle: 'テクスチャとデータ',
    privacyBody:
      '選択したテクスチャ画像と生成メッシュはブラウザ内で処理されます。このアプリは画像やメッシュデータをサーバーへ保存・送信しません。',
    repositoryTitle: '元にしたツール',
    repositoryBody:
      'この Noctavia 版は、big615big615 さんの Effect Mesh Generator(MIT License)をもとに改造した個人用バージョンです。元の作者さんに感謝します。',
    repositoryLink: 'Effect Mesh Generator のリポジトリを開く',
    contactTitle: '問い合わせ',
    contactBody:
      '不具合、要望、利用条件についての相談はお問い合わせフォームから連絡してください。返信が必要な場合は、フォーム内にメールアドレスなどの連絡先を任意で記載してください。',
    contactLink: 'お問い合わせフォームを開く',
    meshTypes: {
      ...meshTypesJa,
      slash: 'スラッシュ/直線',
      ribbon: 'リボン/波型',
      lightningRibbon: 'リボン/稲妻',
      arc: 'スラッシュ/円弧',
      arcRibbon: 'リボン/カーブ',
      risingSpiralRibbon: '竜巻/リボン',
      cylinderSpiralRibbon: '竜巻/円柱',
      plane: '平面',
      honeycombPlane: 'ハニカム/平面',
      honeycombRadialPlane: 'ハニカム/放射',
      honeycombSphere: 'ハニカム/球面',
      flatRing: 'リング',
      hemisphere: '半球Y',
      zHemisphere: '半球Z',
      openCylinder: '衝撃波/円柱',
      beamDome: 'ビーム',
    },
  },
  en: {
    language: 'Language',
    japanese: 'Japanese',
    english: 'English',
    panelTitle: 'Mesh Settings',
    meshType: 'Mesh Type',
    divisions: 'Divisions X',
    hemisphereDivisions: 'Divisions / Hemisphere',
    widthDivisions: 'Divisions Y',
    thickness: 'Width',
    length: 'Length',
    size: 'Size',
    curve: 'Curve',
    topCurve: 'Bulge',
    taper: 'Taper',
    taperStart: 'Taper Start',
    taperEnd: 'Taper End',
    taperBottom: 'Taper Bottom',
    taperTop: 'Taper Top',
    spread: 'Spread',
    honeycombGap: 'Gap',
    honeycombYCurve: 'Y Axis Curve',
    honeycombXCurve: 'X Axis Curve',
    honeycombRandomRemoval: 'Random Removal',
    honeycombRandomSeed: 'Random Seed',
    honeycombUvMode: 'UV Shape',
    honeycombUvSquare: 'Square',
    honeycombUvPolygon: 'Hexagon',
    honeycombUvLayout: 'Layout',
    honeycombExtraOffsetRows: 'Even Columns +1',
    honeycombCenterRingRemoval: 'Remove Center Rings',
    bottomSpread: 'Bottom Spread',
    vertexAlpha: 'Vertex Alpha',
    vertexAlphaTop: 'Strength Top',
    vertexAlphaBottom: 'Strength Bottom',
    vertexAlphaRange: 'Vertex Alpha Range',
    vertexAlphaTopRange: 'Range Top',
    vertexAlphaBottomRange: 'Range Bottom',
    vertexAlphaStrength: 'Strength',
    vertexAlphaRangeShort: 'Range',
    vertexAlphaSideTop: 'Top',
    vertexAlphaSideBottom: 'Bottom',
    vertexAlphaSideStart: 'Start',
    vertexAlphaSideEnd: 'End',
    vertexAlphaSideOuter: 'Outer',
    vertexAlphaSideInner: 'Inner',
    vertexAlphaSideTip: 'Tip',
    vertexAlphaSideTail: 'Tail',
    spreadStart: 'Spread Bottom',
    spreadEnd: 'Spread Top',
    twist: 'Twist',
    wave: 'Wave',
    waveCount: 'Wave Count',
    waveCountX: 'Wave Count X',
    waveCountY: 'Wave Count Y',
    featherBend: 'Bend',
    featherAsymmetry: 'Asymmetry',
    starPoints: 'Points',
    starDepth: 'Valley Depth',
    spiralTurns: 'Turns',
    spiralDepth: 'Funnel Depth',
    rockDetail: 'Detail',
    rockRoughness: 'Roughness',
    rockFlatness: 'Flatness',
    rockFlatBottom: 'Flat Bottom',
    rockSizeVariation: 'Size Variation',
    rockCount: 'Count',
    rockPieceSize: 'Piece Size',
    debrisScatter: 'Scatter Range',
    debrisVertical: 'Vertical Scatter',
    rockRingDiameter: 'Diameter',
    rockRingJitter: 'Position Jitter',
    uvScrollSpeedU: 'Scroll Speed U',
    uvScrollSpeedV: 'Scroll Speed V',
    additivePreview: 'Additive Preview',
    pieceColor: 'Per-piece Random in Vertex Color',
    pieceColorNote: 'Each piece gets a 0-1 random value in RGB. Use Vertex Color in your material to offset dissolves or tint each piece. Included in OBJ and GLB.',
    batchExport: 'Batch Export by Seed',
    batchCount: 'Count',
    batchButton: 'Export ZIP',
    batchNote: 'Exports OBJs with the seed increased one by one, zipped.',
    crystalTip: 'Tip Length',
    crystalTilt: 'Outward Tilt',
    sizeVariation: 'Size Variation',
    clusterArea: 'Cluster Area',
    sides: 'Sides',
    pieceCount: 'Count',
    heightLabel: 'Height',
    pieceWidth: 'Width',
    spikeTilt: 'Outward Tilt',
    spikeBend: 'Bend',
    heightVariation: 'Height Variation',
    boltCorners: 'Corners',
    boltAmplitude: 'Amplitude',
    boltTaper: 'Taper',
    boltBranches: 'Branches',
    boltBranchLength: 'Branch Length',
    coneRim: 'Opening Radius',
    coneBase: 'Base Radius',
    coneCurve: 'Flare Curve',
    coneRimWave: 'Rim Wave',
    coneWaves: 'Rim Waves',
    heightDivisions: 'Height Segments',
    radialDivisions: 'Radial Segments',
    chessPiece: 'Piece',
    widthScale: 'Width Scale',
    waveHeight: 'Wave Height',
    waveHeightX: 'Wave Height X',
    waveHeightY: 'Wave Height Y',
    waveHeightZ: 'Wave Height Z',
    waveOffset: 'Wave Offset',
    seed: 'Seed',
    seedX: 'Seed X',
    seedY: 'Seed Y',
    cylinderDivisions: 'Divisions / Cylinder',
    cylinderScale: 'Cylinder Scale',
    beamEndCap: 'Close Tip',
    yClip: 'Y Clip',
    wireframe: 'Wireframe',
    showUV: 'Show UV',
    texture3D: 'Texture Display',
    uvScroll: 'UV Scroll',
    autoRotateY: 'Y Auto Rotate',
    autoRotateYSpeed: 'Y Rotation Speed',
    meshTypeGrid: 'Thumbnail Grid',
    thumbnailSelect: 'Thumbnail Select',
    thumbnailRotationExport: 'Export Angles',
    thumbnailRotationCopied: 'Copied',
    thumbnailRotationLogged: 'Logged to console',
    reset: 'Reset',
    texture: 'Texture',
    textureTiling: 'Tiling',
    chooseImage: 'Choose Image',
    checker: 'Checker',
    uvRotate: 'UV Rotate',
    mirrorZ: 'Mirror Z',
    doubleSided: 'Double Sided',
    crossMesh: 'Cross Mesh',
    polygonCount: 'Polygon Count',
    show: 'Show',
    on: 'ON',
    off: 'OFF',
    pivot: 'Pivot',
    pivotPosition: 'Pivot Position',
    pivotToBoundsCenter: 'Center',
    pivotSnapToVertex: 'Snap',
    scale: 'Scale',
    rotation: 'Rotation',
    dragToAdjust: 'Drag horizontally to adjust',
    export: 'Export',
    status: 'Status',
    ready: 'Ready',
    loading: 'Loading...',
    exportWaiting: 'Waiting for mesh generation',
    exportFailed: 'Export failed',
    unknownError: 'Unknown error',
    exporting: 'Exporting...',
    degrees: 'deg',
    triangles: 'tris',
    downloadAsFBX: 'Download as FBX (Maya, 3DS Max, MotionBuilder)',
    downloadAsGLB: 'Download as GLB (recommended for Unity, UE5)',
    downloadAsGLTF: 'Download as GLTF (JSON format)',
    downloadAsOBJ: 'Download as OBJ (general format)',
    downloadHoneycombPartJSON: 'Download honeycomb part JSON',
    honeycombPartIdExport: 'Part ID Export',
    usageAndPrivacy: 'Usage / Privacy',
    close: 'Close',
    usageTermsTitle: 'Usage Terms and Privacy',
    outputLicenseTitle: 'Generated Meshes',
    outputLicenseBody:
      'Meshes generated and exported with this tool may be used freely in personal projects, commercial works, games, videos, and asset production.',
    attributionTitle: 'Attribution',
    attributionBody:
      'Attribution is not required for generated meshes. Credit or a link to Effect Mesh Generator is appreciated when practical.',
    appLicenseTitle: 'Application License',
    appLicenseBody:
      'The application source code is licensed under the MIT License. If you redistribute the source code, follow the LICENSE terms.',
    privacyTitle: 'Textures and Data',
    privacyBody:
      'Selected texture images and generated meshes are processed in your browser. This app does not save or upload images or mesh data to a server.',
    repositoryTitle: 'Based On',
    repositoryBody:
      'This Noctavia edition is a personal fork of Effect Mesh Generator by big615big615 (MIT License). Thanks to the original author.',
    repositoryLink: 'Open the Effect Mesh Generator repository',
    contactTitle: 'Contact',
    contactBody:
      'For bugs, requests, or questions about usage terms, please use the contact form. If you need a reply, optionally include an email address or other contact information in the form.',
    contactLink: 'Open Contact Form',
    meshTypes: meshTypesEn,
  },
}
