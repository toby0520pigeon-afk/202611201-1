
/* ============================================= */ // 3D 公園場景程式
/* Three.js 場景、物件、人物與動畫 */ // 程式功能說明
/* ============================================= */ // 程式分隔
let scene3D; // 儲存 Three.js 場景
let camera3D; // 儲存透視攝影機
let renderer3D; // 儲存 3D 渲染器
let clock3D; // 儲存動畫計時器
let viewSize = 32; // 設定攝影機縮放尺寸
let characters = []; // 儲存所有移動角色
let platformY = 1; // 設定平台表面高度
let waterY = -0.5; // 設定水面高度
let cameraYaw = 0.675; // 設定攝影機水平旋轉角度
let cameraPitch = 0.85; // 設定攝影機俯視角度
let isDraggingCamera = false; // 判斷是否正在拖曳視角
let previousMouseX = 0; // 儲存上一次滑鼠 X 座標
let previousMouseY = 0; // 儲存上一次滑鼠 Y 座標
let cameraSensitivity = 0.006; // 設定視角旋轉靈敏度
const COLORS = { water: 0x9bdcf0, platform: 0xd9e5df, green1: 0x3c9b54, green2: 0x69bd62, green3: 0x9bd36d, red: 0xd94b45, yellow: 0xffd43b, black: 0x242424, wood: 0x98613d, metal: 0x454f58 }; // 設定場景顏色
/* ============================================= */ // 初始化場景
function initScene() { // 建立場景初始化函式
  scene3D = new THREE.Scene(); // 建立 3D 場景
  scene3D.background = new THREE.Color(0xa9cbd4); // 設定低彩度藍灰色天空
  scene3D.fog = new THREE.Fog(0xa9cbd4, 55, 110); // 設定遠景霧氣
  camera3D = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200); // 建立透視攝影機
  renderer3D = new THREE.WebGLRenderer({ antialias: true }); // 建立抗鋸齒渲染器
  renderer3D.setSize(window.innerWidth, window.innerHeight); // 設定渲染尺寸
  renderer3D.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 限制畫面解析度
  renderer3D.shadowMap.enabled = true; // 開啟陰影
  renderer3D.shadowMap.type = THREE.PCFSoftShadowMap; // 使用柔和陰影
  renderer3D.outputEncoding = THREE.sRGBEncoding; // 設定正確色彩空間
  renderer3D.toneMapping = THREE.ACESFilmicToneMapping; // 使用柔和色調映射
  renderer3D.toneMappingExposure = 0.58; // 降低整體曝光
  renderer3D.domElement.style.position = "fixed"; // 固定渲染畫布
  renderer3D.domElement.style.left = "0"; // 設定左側位置
  renderer3D.domElement.style.top = "0"; // 設定頂部位置
  renderer3D.domElement.style.zIndex = "0"; // 設定畫布層級
  renderer3D.domElement.style.cursor = "grab"; // 設定一般滑鼠游標
  renderer3D.domElement.style.touchAction = "none"; // 避免觸控手勢干擾
  document.body.appendChild(renderer3D.domElement); // 將渲染畫布加入網頁
  clock3D = new THREE.Clock(); // 建立動畫計時器
  const ambient = new THREE.HemisphereLight(0xffffff, 0x52634f, 0.65); // 建立柔和環境光
  scene3D.add(ambient); // 加入環境光
  const sunlight = new THREE.DirectionalLight(0xffffff, 1.0); // 建立方向光
  sunlight.position.set(-12, 25, 15); // 設定陽光方向
  sunlight.castShadow = true; // 開啟方向光陰影
  sunlight.shadow.mapSize.set(2048, 2048); // 設定陰影解析度
  sunlight.shadow.camera.left = -35; // 設定陰影左邊界
  sunlight.shadow.camera.right = 35; // 設定陰影右邊界
  sunlight.shadow.camera.top = 35; // 設定陰影上邊界
  sunlight.shadow.camera.bottom = -35; // 設定陰影下邊界
  sunlight.shadow.bias = -0.0003; // 減少陰影瑕疵
  sunlight.shadow.radius = 5; // 設定陰影柔和程度
  scene3D.add(sunlight); // 加入方向光
  createWater(); // 建立水面
  createPlatforms(); // 建立三塊平台
  createBridges(); // 建立橋梁
  createParkObjects(); // 建立公園設施
  createCharacters(); // 建立移動人物
  updateCameraZoom(); // 設定初始攝影機位置
  renderer3D.domElement.addEventListener("contextmenu", (event) => { event.preventDefault(); }); // 禁止右鍵選單
  renderer3D.domElement.addEventListener("pointerdown", handleCameraDown); // 監聽滑鼠按下
  renderer3D.domElement.addEventListener("pointermove", handleCameraMove); // 監聽滑鼠移動
  renderer3D.domElement.addEventListener("pointerup", handleCameraUp); // 監聽滑鼠放開
  renderer3D.domElement.addEventListener("pointercancel", handleCameraUp); // 監聽拖曳取消
} // 結束場景初始化
/* ============================================= */ // 攝影機操作
function handleCameraDown(event) { // 處理滑鼠按下
  if (event.button !== 0) return; // 只接受滑鼠左鍵
  isDraggingCamera = true; // 開始拖曳視角
  previousMouseX = event.clientX; // 記錄滑鼠水平位置
  previousMouseY = event.clientY; // 記錄滑鼠垂直位置
  renderer3D.domElement.style.cursor = "grabbing"; // 改變滑鼠游標
  renderer3D.domElement.setPointerCapture(event.pointerId); // 持續接收滑鼠移動
} // 結束滑鼠按下
function handleCameraMove(event) { // 處理滑鼠移動
  if (!isDraggingCamera) return; // 沒有拖曳時不執行
  const deltaX = event.clientX - previousMouseX; // 計算水平移動量
  const deltaY = event.clientY - previousMouseY; // 計算垂直移動量
  cameraYaw -= deltaX * cameraSensitivity; // 水平旋轉攝影機
  cameraPitch += deltaY * cameraSensitivity; // 垂直旋轉攝影機
  cameraPitch = THREE.MathUtils.clamp(cameraPitch, 0.12, 1.45); // 限制攝影機俯視角度
  previousMouseX = event.clientX; // 更新滑鼠水平位置
  previousMouseY = event.clientY; // 更新滑鼠垂直位置
  updateCameraZoom(); // 更新攝影機位置
} // 結束滑鼠移動
function handleCameraUp(event) { // 處理滑鼠放開
  isDraggingCamera = false; // 停止拖曳
  renderer3D.domElement.style.cursor = "grab"; // 恢復一般游標
  if (event.pointerId !== undefined && renderer3D.domElement.hasPointerCapture(event.pointerId)) renderer3D.domElement.releasePointerCapture(event.pointerId); // 釋放滑鼠控制權
} // 結束滑鼠放開
/* ============================================= */ // 材質與基礎物件
function material(color, roughness = 0.85) { // 建立標準材質
  return new THREE.MeshStandardMaterial({ color: color, roughness: roughness }); // 回傳材質
} // 結束材質函式
function addBox(x, y, z, w, h, d, color, parent = scene3D) { // 建立方塊
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color)); // 建立方塊網格
  mesh.position.set(x, y, z); // 設定方塊位置
  mesh.castShadow = true; // 開啟物件投影
  mesh.receiveShadow = true; // 接收其他物件陰影
  parent.add(mesh); // 加入指定群組
  return mesh; // 回傳方塊
} // 結束方塊函式
function addCylinder(x, y, z, r1, r2, height, color, parent = scene3D, sides = 10) { // 建立圓柱
  const geometry = new THREE.CylinderGeometry(r1, r2, height, sides); // 建立圓柱幾何
  const mesh = new THREE.Mesh(geometry, material(color)); // 建立圓柱網格
  mesh.position.set(x, y, z); // 設定圓柱位置
  mesh.castShadow = true; // 開啟物件投影
  mesh.receiveShadow = true; // 接收陰影
  parent.add(mesh); // 加入指定群組
  return mesh; // 回傳圓柱
} // 結束圓柱函式
function addPolySphere(x, y, z, radius, color, parent = scene3D) { // 建立多面體球
  const geometry = new THREE.IcosahedronGeometry(radius, 0); // 建立低多邊形球體
  const mesh = new THREE.Mesh(geometry, material(color)); // 建立球體網格
  mesh.position.set(x, y, z); // 設定球體位置
  mesh.castShadow = true; // 開啟物件投影
  mesh.receiveShadow = true; // 接收其他物件陰影
  parent.add(mesh); // 加入指定群組
  return mesh; // 回傳球體
} // 結束多面體球函式
function createFlower(x, z, parent, groundY) { // 在草地上建立一朵小花
  const flower = new THREE.Group(); // 建立花朵群組
  flower.position.set(x, groundY, z); // 設定花朵在草地上的位置
  parent.add(flower); // 將花朵加入草地群組
  addCylinder(0, 0.09, 0, 0.018, 0.018, 0.18, 0x397b3d, flower, 5); // 建立細小綠色花莖
  addPolySphere(0, 0.19, 0, 0.055, 0xe8bd42, flower); // 建立花朵中心
  const petalColors = [0xfff1d0, 0xf5a7b8, 0xffd66b, 0xe8e8ff]; // 設定花瓣顏色
  const petalColor = petalColors[Math.floor(Math.random() * petalColors.length)]; // 隨機選擇花瓣顏色
  for (let petal = 0; petal < 5; petal++) { // 建立五片花瓣
    const angle = petal * Math.PI * 2 / 5; // 計算花瓣分布角度
    const blossom = addPolySphere(Math.cos(angle) * 0.09, 0.2, Math.sin(angle) * 0.09, 0.075, petalColor, flower); // 建立花瓣
    blossom.scale.set(1, 0.72, 1); // 將花瓣壓扁成自然形狀
  } // 結束花瓣建立
  flower.rotation.y = Math.random() * Math.PI * 2; // 隨機旋轉花朵方向
} // 結束花朵函式
/* ============================================= */ // 水面與平台
function createWater() { // 建立草地地面與橋下河流
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), material(0x527b43, 1)); // 建立大面積草地
  grass.rotation.x = -Math.PI / 2; // 將草地轉為水平面
  grass.position.y = -0.68; // 設定草地高度
  grass.receiveShadow = true; // 讓草地接收陰影
  scene3D.add(grass); // 將草地加入場景
  [-8, 8].forEach((x) => { // 在兩座橋梁下方建立河道
    const river = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 150), material(0x398da8, 0.32)); // 建立狹長河流水面
    river.rotation.x = -Math.PI / 2; // 將河流轉為水平面
    river.position.set(x, -0.42, 0); // 將河流放在橋梁下方
    river.receiveShadow = true; // 讓河流接收陰影
    scene3D.add(river); // 將河流加入場景
    for (let i = 0; i < 18; i++) { // 加入水面波紋裝飾
      const ripple = new THREE.Mesh(new THREE.BoxGeometry(0.7 + (i % 3) * 0.25, 0.015, 0.045), material(0x83c8d5, 0.4)); // 建立細長水波
      ripple.position.set(x + Math.sin(i * 1.7) * 1.1, -0.395, -68 + i * 8); // 設定水波位置
      scene3D.add(ripple); // 將水波加入場景
    } // 結束水波建立
    addBox(x - 2.05, -0.55, 0, 0.25, 0.18, 150, 0x8a9b60); // 建立河道左側草岸
    addBox(x + 2.05, -0.55, 0, 0.25, 0.18, 150, 0x8a9b60); // 建立河道右側草岸
  }); // 結束兩條河道建立
} // 結束草地與河流函式
function createPlatforms() { // 建立三塊平台
  const positions = [-16, 0, 16]; // 設定平台 X 軸位置
  positions.forEach((x) => { // 逐一建立平台
    const group = new THREE.Group(); // 建立平台群組
    group.position.set(x, 0, 0); // 設定平台位置
    scene3D.add(group); // 加入場景
    addBox(0, 0, 0, 12, 1.5, 12, COLORS.platform, group); // 建立平台本體
    addBox(0, platformY - 0.05, 0, 12, 0.15, 12, 0xc6d9c9, group); // 建立平台表面
    addBox(0, platformY + 0.025, -4.225, 12, 0.055, 3.45, 0x5b9849, group); // 建立道路負 Z 側草地
    addBox(0, platformY + 0.025, 4.225, 12, 0.055, 3.45, 0x5b9849, group); // 建立道路正 Z 側草地
    for (let flowerIndex = 0; flowerIndex < 34; flowerIndex++) { // 在道路兩側草地隨機分布小花
      const flowerX = -5.5 + Math.random() * 11; // 隨機決定小花的 X 座標
      const flowerSide = Math.random() < 0.5 ? -1 : 1; // 隨機選擇道路哪一側
      const flowerZ = flowerSide * (2.55 + Math.random() * 3.1); // 將小花限制在草地範圍內
      createFlower(flowerX, flowerZ, group, platformY + 0.06); // 建立隨機小花
    } // 結束平台小花分布
    addBox(0, platformY + 0.065, 0, 12, 0.07, 2.25, 0x45494a, group); // 建立平台中央深灰色道路
    addBox(0, platformY + 0.055, -1.85, 12, 0.06, 1.15, 0xb8b8a8, group); // 建立負 Z 側人行道
    addBox(0, platformY + 0.055, 1.85, 12, 0.06, 1.15, 0xb8b8a8, group); // 建立正 Z 側人行道
    addBox(0, platformY + 0.09, -1.27, 12, 0.025, 0.045, 0xf1e8c8, group); // 標示負 Z 側人行道內緣
    addBox(0, platformY + 0.09, 1.27, 12, 0.025, 0.045, 0xf1e8c8, group); // 標示正 Z 側人行道內緣
    for (let tile = 0; tile < 12; tile++) { // 建立平台人行道磚縫
      addBox(-5.5 + tile, platformY + 0.09, -1.85, 0.025, 0.012, 1.05, 0x98998f, group); // 標示負 Z 側人行道磚縫
      addBox(-5.5 + tile, platformY + 0.09, 1.85, 0.025, 0.012, 1.05, 0x98998f, group); // 標示正 Z 側人行道磚縫
    } // 結束平台人行道磚縫
    addBox(0, platformY + 0.105, -1.04, 12, 0.015, 0.07, 0xd8d8c8, group); // 建立道路左側邊線
    addBox(0, platformY + 0.105, 1.04, 12, 0.015, 0.07, 0xd8d8c8, group); // 建立道路右側邊線
    for (let dash = 0; dash < 6; dash++) { // 建立道路中央虛線
      addBox(-5 + dash * 2, platformY + 0.11, 0, 0.85, 0.02, 0.09, 0xe8dfaa, group); // 加入黃色道路標線
    } // 結束道路中央虛線
    for (let i = 0; i < 12; i++) { // 建立前後側警示條紋
      addBox(-5.5 + i, -0.02, 6.01, 0.5, 1.35, 0.08, i % 2 === 0 ? COLORS.yellow : COLORS.black, group); // 建立前側條紋
      addBox(-5.5 + i, -0.02, -6.01, 0.5, 1.35, 0.08, i % 2 === 0 ? COLORS.black : COLORS.yellow, group); // 建立後側條紋
    } // 結束前後側條紋
    for (let i = 0; i < 6; i++) { // 建立左右側警示條紋
      addBox(-6.01, -0.02, -5.5 + i * 2.2, 0.08, 1.35, 0.5, i % 2 === 0 ? COLORS.yellow : COLORS.black, group); // 建立左側條紋
      addBox(6.01, -0.02, -5.5 + i * 2.2, 0.08, 1.35, 0.5, i % 2 === 0 ? COLORS.black : COLORS.yellow, group); // 建立右側條紋
    } // 結束左右側條紋
  }); // 結束平台建立
} // 結束平台函式
/* ============================================= */ // 橋梁
function createBridges() { // 建立橋梁
  [-8, 8].forEach((x) => { // 建立兩座橋梁
    addBox(x, platformY - 0.15, 0, 4.5, 0.35, 5.4, 0xc5bca6); // 加寬橋面以容納兩側人行道
    addBox(x, platformY + 0.065, 0, 4.5, 0.07, 2.25, 0x45494a); // 建立橋面深灰色道路
    addBox(x, platformY + 0.105, -1.04, 4.5, 0.015, 0.07, 0xd8d8c8); // 建立橋面左側邊線
    addBox(x, platformY + 0.105, 1.04, 4.5, 0.015, 0.07, 0xd8d8c8); // 建立橋面右側邊線
    addBox(x, platformY + 0.055, -1.85, 4.5, 0.06, 1.15, 0xb8b8a8); // 建立橋梁負 Z 側人行道
    addBox(x, platformY + 0.055, 1.85, 4.5, 0.06, 1.15, 0xb8b8a8); // 建立橋梁正 Z 側人行道
    for (let tile = 0; tile < 5; tile++) { // 建立橋面人行道磚縫
      addBox(x - 2 + tile, platformY + 0.09, -1.85, 0.025, 0.012, 1.05, 0x98998f); // 標示橋面負 Z 側磚縫
      addBox(x - 2 + tile, platformY + 0.09, 1.85, 0.025, 0.012, 1.05, 0x98998f); // 標示橋面正 Z 側磚縫
    } // 結束橋面人行道磚縫
    addBox(x, platformY + 0.11, 0, 0.12, 0.02, 0.09, 0xe8dfaa); // 建立橋面中央道路標線
    for (const side of [-1, 1]) { // 建立兩側欄杆
      for (const offset of [-1.9, 0, 1.9]) { // 設定欄杆支柱位置
        addCylinder(x + offset, 2.0, side * 2.55, 0.09, 0.09, 1.7, COLORS.yellow); // 建立外側黃色支柱
      } // 結束支柱建立
      addBox(x, 2.75, side * 2.55, 4.5, 0.16, 0.16, COLORS.yellow); // 建立外側上方扶手
      addBox(x, 1.85, side * 2.55, 4.5, 0.12, 0.12, COLORS.yellow); // 建立外側下方扶手
    } // 結束兩側欄杆
  }); // 結束橋梁建立
} // 結束橋梁函式
/* ============================================= */ // 樹木
function createTree(x, z, red = false) { // 建立低多邊形樹木
  const tree = new THREE.Group(); // 建立樹木群組
  tree.position.set(x, platformY, z); // 設定樹木位置
  const grassPatch = new THREE.Mesh(new THREE.CircleGeometry(1.8, 12), material(0x5c9147, 1)); // 建立樹下草地圓墊
  grassPatch.rotation.x = -Math.PI / 2; // 將草地轉為水平面
  grassPatch.position.set(x, platformY + 0.04, z); // 將草地放在平台表面上方
  grassPatch.receiveShadow = true; // 讓草地接收樹木陰影
  scene3D.add(grassPatch); // 將樹下草地加入場景
  scene3D.add(tree); // 加入場景
  addCylinder(0, 1.0, 0, 0.35, 0.48, 2.0, 0x805333, tree, 7); // 建立圓柱樹幹
  const colors = red ? [0xb83d45, 0xd75a50, 0xe77b65] : [COLORS.green1, COLORS.green2, COLORS.green3]; // 選擇樹葉顏色
  addPolySphere(0, 2.4, 0, 1.35, colors[0], tree); // 建立第一顆大型樹葉
  addPolySphere(-0.65, 3.15, 0.05, 1.0, colors[1], tree); // 建立第二顆中型樹葉
  addPolySphere(0.65, 3.45, -0.1, 0.8, colors[2], tree); // 建立第三顆小型樹葉
} // 結束樹木函式
/* ============================================= */ // 長椅
function createBench(x, z) { // 建立長椅
  const bench = new THREE.Group(); // 建立長椅群組
  bench.position.set(x, platformY + 0.04, z); // 設定長椅位置並稍微抬高
  bench.rotation.y = z > 0 ? Math.PI : 0; // 讓長椅座位朝向道路中央
  scene3D.add(bench); // 加入場景
  addBox(0, 0.9, 0, 2.5, 0.18, 0.75, COLORS.wood, bench); // 建立座椅
  addBox(0, 1.55, -0.3, 2.5, 1.0, 0.15, COLORS.wood, bench); // 建立椅背
  for (const side of [-0.9, 0.9]) { // 建立椅腳
    addBox(side, 0.45, 0, 0.15, 0.9, 0.15, COLORS.metal, bench); // 建立金屬椅腳
  } // 結束椅腳
} // 結束長椅函式
/* ============================================= */ // 路燈
function createLamp(x, z) { // 建立路燈
  const lamp = new THREE.Group(); // 建立路燈群組
  lamp.position.set(x, platformY, z); // 設定路燈位置
  lamp.rotation.y = z > 0 ? Math.PI / 2 : -Math.PI / 2; // 將燈臂與燈罩轉向道路中央
  scene3D.add(lamp); // 加入場景
  addCylinder(0, 0.12, 0, 0.24, 0.24, 0.22, 0x555b5c, lamp, 8); // 建立路燈底座
  addCylinder(0, 1.5, 0, 0.09, 0.12, 3, COLORS.metal, lamp, 8); // 建立燈柱
  addBox(0.3, 3.0, 0, 0.7, 0.12, 0.12, COLORS.metal, lamp); // 建立燈臂
  addBox(0.65, 2.82, 0, 0.46, 0.1, 0.38, 0x3d4548, lamp); // 建立燈罩外殼
  addPolySphere(0.65, 2.76, 0, 0.2, 0xffe5a0, lamp); // 建立燈罩內燈泡
  const light = new THREE.PointLight(0xffe6a0, 0.18, 5); // 建立柔和燈光
  light.position.set(0.65, 2.8, 0); // 設定燈光位置
  lamp.add(light); // 加入燈光
} // 結束路燈函式
/* ============================================= */ // 公園配置
function createParkObjects() { // 建立所有公園物件
  createTree(-19, -3); // 第一平台綠色樹木
  createTree(-14, 3); // 第一平台綠色樹木
  createTree(-18, 2, true); // 第一平台紅色樹木
  createBench(-13.2, -4.25); // 第一平台長椅，與負 Z 側樹木平行排列
  createLamp(-20, 4); // 第一平台路燈
  createTree(-3, -3); // 第二平台綠色樹木
  createTree(2, 3); // 第二平台綠色樹木
  createTree(3, -3, true); // 第二平台紅色樹木
  createBench(1.5, -4.25); // 第二平台長椅，與負 Z 側樹木平行排列
  createLamp(-3, 4); // 第二平台路燈
  createTree(13, -3); // 第三平台綠色樹木
  createTree(19, 3); // 第三平台綠色樹木
  createTree(18, -3, true); // 第三平台紅色樹木
  createBench(13.2, 4.25); // 第三平台長椅，與正 Z 側樹木平行排列
  createLamp(20, 4); // 第三平台路燈
} // 結束公園配置
/* ============================================= */ // 人物模型
function createPerson(color, bicycle = false) { // 建立人物模型
  const person = new THREE.Group(); // 建立人物總群組
  const body = new THREE.Group(); // 建立身體群組
  person.add(body); // 將身體加入人物
  addCylinder(0, 1.05, 0, 0.28, 0.3, 0.8, color, body, 7); // 建立身體
  addCylinder(0, 1.48, 0, 0.12, 0.13, 0.2, 0xf0bd91, body, 7); // 建立脖子
  addPolySphere(0, 1.7, 0, 0.35, 0xf0bd91, body); // 建立頭部
  // 頭頂短髮：使用貼合頭型的低多邊形髮片，不形成圓帽
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.354, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.48),
    material(0x40302a)
  );
  hairCap.position.set(0, 1.7, -0.012); // 與頭部中心對齊，讓頭髮沿頭皮延伸
  hairCap.scale.set(1.0, 0.92, 1.0);
  hairCap.castShadow = true;
  body.add(hairCap);

  // 前額瀏海：使用扁平三角髮束，避免圓錐底面看起來像黑色斑點
  const fringeMaterial = new THREE.MeshStandardMaterial({
    color: 0x40302a,
    roughness: 0.9,
    side: THREE.DoubleSide
  });
  const fringePositions = [
    { x: -0.19, y: 1.91, width: 0.12, length: 0.15 },
    { x: -0.065, y: 1.925, width: 0.13, length: 0.19 },
    { x: 0.07, y: 1.92, width: 0.13, length: 0.17 },
    { x: 0.19, y: 1.9, width: 0.11, length: 0.14 }
  ];

  fringePositions.forEach((lock, index) => {
    const geometry = new THREE.BufferGeometry();
    const halfWidth = lock.width / 2;
    const vertices = new Float32Array([
      lock.x - halfWidth, lock.y + 0.07, 0.275,
      lock.x + halfWidth, lock.y + 0.07, 0.275,
      lock.x + (index % 2 === 0 ? 0.012 : -0.012), lock.y - lock.length, 0.315
    ]);
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    const fringe = new THREE.Mesh(geometry, fringeMaterial);
    fringe.castShadow = true;
    body.add(fringe);
  });

  // 頭部兩側短髮：貼著太陽穴與耳朵上方
  addPolySphere(-0.285, 1.68, 0.035, 0.065, 0x40302a, body);
  addPolySphere(0.285, 1.68, 0.035, 0.065, 0x40302a, body);

  // 後腦勺短髮：扁平貼合頭部後側
  const backHair = addPolySphere(0, 1.61, -0.245, 0.15, 0x40302a, body);
  backHair.scale.set(1.0, 0.75, 0.55);
  addPolySphere(-0.13, 1.73, 0.29, 0.045, 0x252525, body); // 建立左眼
  addPolySphere(0.13, 1.73, 0.29, 0.045, 0x252525, body); // 建立右眼
  addPolySphere(0, 1.63, 0.34, 0.045, 0xe6a47d, body); // 建立鼻子
  addBox(0, 1.43, 0.04, 0.34, 0.09, 0.3, 0xf0d9b5, body); // 建立衣領
  if (bicycle) { // 若為腳踏車騎士
    addBox(0, 1.05, -0.27, 0.32, 0.42, 0.2, 0x3b5365, body); // 建立騎士背包，頭部不再放置黃色安全帽
  } // 結束騎士背包設定
  const leftArm = new THREE.Group(); // 建立左手關節
  leftArm.position.set(-0.34, 1.35, 0); // 設定左手關節位置
  body.add(leftArm); // 加入左手
  addCylinder(0, -0.3, 0, 0.09, 0.11, 0.65, color, leftArm, 6); // 建立左手臂
  const rightArm = new THREE.Group(); // 建立右手關節
  rightArm.position.set(0.34, 1.35, 0); // 設定右手關節位置
  body.add(rightArm); // 加入右手
  addCylinder(0, -0.3, 0, 0.09, 0.11, 0.65, color, rightArm, 6); // 建立右手臂
  const leftLeg = new THREE.Group(); // 建立左腳關節
  leftLeg.position.set(-0.17, 0.7, 0); // 設定左腳關節位置
  body.add(leftLeg); // 加入左腳
  addCylinder(0, -0.3, 0, 0.11, 0.13, 0.65, COLORS.metal, leftLeg, 6); // 建立左腿
  const rightLeg = new THREE.Group(); // 建立右腳關節
  rightLeg.position.set(0.17, 0.7, 0); // 設定右腳關節位置
  body.add(rightLeg); // 加入右腳
  addCylinder(0, -0.3, 0, 0.11, 0.13, 0.65, COLORS.metal, rightLeg, 6); // 建立右腿
  addBox(0, -0.62, 0.08, 0.2, 0.12, 0.34, 0x292929, leftLeg); // 建立左腳鞋子
  addBox(0, -0.62, 0.08, 0.2, 0.12, 0.34, 0x292929, rightLeg); // 建立右腳鞋子
  let wheels = []; // 儲存腳踏車車輪
  if (bicycle) { // 判斷是否為腳踏車騎士
    const bicycleFrame = new THREE.Group(); // 建立腳踏車群組
    bicycleFrame.rotation.y = -Math.PI / 2; // 將腳踏車車身長軸對齊人物正面方向
    bicycleFrame.position.y = 0.14; // 將整台腳踏車微幅抬高，讓輪胎底部貼近路面
    person.add(bicycleFrame); // 將腳踏車加入人物
    const wheelGeometry = new THREE.TorusGeometry(0.48, 0.055, 6, 12); // 建立車輪幾何
    const wheelMaterial = material(0x303030); // 建立輪胎材質
    const wheel1 = new THREE.Mesh(wheelGeometry, wheelMaterial); // 建立前輪
    const wheel2 = new THREE.Mesh(wheelGeometry, wheelMaterial); // 建立後輪
    wheel1.position.set(0.75, 0.5, 0); // 設定前輪位置
    wheel2.position.set(-0.75, 0.5, 0); // 設定後輪位置
    bicycleFrame.add(wheel1, wheel2); // 加入兩個車輪
    wheels.push(wheel1, wheel2); // 儲存車輪
    [wheel1, wheel2].forEach((wheel) => { // 逐一增加車輪細節
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.018, 5, 16), material(0xb8c0c4)); // 建立銀色輪圈
      wheel.add(rim); // 將輪圈加入車輪
      const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.012, 4, 16), material(0x7d858a)); // 建立內側輪圈
      wheel.add(innerRim); // 將內側輪圈加入車輪
      const hub = addCylinder(0, 0, 0, 0.07, 0.07, 0.16, 0xb8c0c4, wheel, 8); // 建立車輪花鼓
      hub.rotation.x = Math.PI / 2; // 將花鼓轉為輪軸方向
      for (let spoke = 0; spoke < 12; spoke++) { // 建立十二根輻條
        const angle = spoke * Math.PI / 6; // 計算輻條角度
        const spokeBar = addCylinder(Math.cos(angle) * 0.19, Math.sin(angle) * 0.19, 0, 0.009, 0.009, 0.4, 0xc4cbd0, wheel, 5); // 建立單根輻條
        spokeBar.rotation.z = angle; // 旋轉輻條方向
      } // 結束輻條建立
      for (let tread = 0; tread < 12; tread++) { // 建立輪胎胎紋
        const angle = tread * Math.PI / 6; // 計算胎紋角度
        const mark = addBox(Math.cos(angle) * 0.49, Math.sin(angle) * 0.49, 0, 0.1, 0.025, 0.025, 0x555555, wheel); // 建立胎紋細節
        mark.rotation.z = angle; // 旋轉胎紋方向
      } // 結束胎紋建立
    }); // 結束車輪細節
    addCylinder(0, 0.5, 0, 0.05, 0.05, 1.5, 0x287b9b, bicycleFrame, 6).rotation.z = Math.PI / 2; // 建立藍色車架下管
    addCylinder(-0.28, 0.85, 0, 0.045, 0.045, 0.9, 0x287b9b, bicycleFrame, 6).rotation.z = -0.7; // 建立車架座管
    addCylinder(0.38, 0.85, 0, 0.045, 0.045, 0.9, 0x287b9b, bicycleFrame, 6).rotation.z = 0.7; // 建立車架前斜管
    addCylinder(0.75, 0.9, 0, 0.045, 0.045, 0.7, COLORS.metal, bicycleFrame, 6).rotation.z = 0.2; // 建立前叉
    const handlebar = addCylinder(0.75, 1.2, 0, 0.045, 0.045, 0.82, COLORS.metal, bicycleFrame, 8); // 建立車把橫桿
    handlebar.rotation.x = Math.PI / 2; // 將車把橫桿旋轉 90 度，讓握把朝向車身左右兩側
    const leftGrip = addCylinder(0.75, 1.2, -0.43, 0.055, 0.055, 0.22, 0x242424, bicycleFrame, 8); // 建立左側橡膠握把
    leftGrip.rotation.x = Math.PI / 2; // 將左側握把轉成橫向
    const rightGrip = addCylinder(0.75, 1.2, 0.43, 0.055, 0.055, 0.22, 0x242424, bicycleFrame, 8); // 建立右側橡膠握把
    rightGrip.rotation.x = Math.PI / 2; // 將右側握把轉成橫向
    addCylinder(0.75, 1.2, 0, 0.075, 0.075, 0.12, 0x9ba3a8, bicycleFrame, 8).rotation.x = Math.PI / 2; // 建立車把中央固定座
    addCylinder(-0.35, 0.9, 0, 0.07, 0.07, 0.34, 0x292929, bicycleFrame, 6); // 建立加厚座墊
    addCylinder(-0.35, 0.55, 0, 0.04, 0.04, 0.5, COLORS.metal, bicycleFrame, 6); // 建立座墊支柱
    addCylinder(0, 0.5, 0, 0.11, 0.11, 0.16, 0x343434, bicycleFrame, 8); // 建立腳踏板中心軸
    addCylinder(0.12, 0.5, 0, 0.025, 0.025, 0.4, 0xaaaaaa, bicycleFrame, 6).rotation.z = Math.PI / 2; // 建立腳踏曲柄
    addBox(0.3, 0.5, 0, 0.2, 0.07, 0.12, 0x252525, bicycleFrame); // 建立右側腳踏板
    addBox(-0.3, 0.5, 0, 0.2, 0.07, 0.12, 0x252525, bicycleFrame); // 建立左側腳踏板
    addBox(0.95, 1.0, 0, 0.12, 0.2, 0.12, 0xffe28a, bicycleFrame); // 建立前方反光燈
    addBox(-0.9, 0.62, 0, 0.1, 0.16, 0.12, 0xd94b45, bicycleFrame); // 建立後方紅色反光片
    body.rotation.x = 0.10; // 讓上半身輕微向前傾，呈現自然騎乘姿勢
    body.rotation.z = 0; // 取消左右歪斜，讓人物身體保持垂直平衡
    body.position.y = 0; // 取消整個身體上移，避免手腳與車架分離
    leftArm.position.set(-0.34, 1.35, 0); // 將左手肩關節固定在身體肩膀
    rightArm.position.set(0.34, 1.35, 0); // 將右手肩關節固定在身體肩膀
    leftArm.children[0].position.set(0, -0.02, 0.34); // 將左手臂調整為朝車把方向延伸
    rightArm.children[0].position.set(0, -0.02, 0.34); // 將右手臂調整為朝車把方向延伸
    leftArm.children[0].rotation.x = Math.PI / 2; // 讓左手臂由肩膀自然伸向前方
    rightArm.children[0].rotation.x = Math.PI / 2; // 讓右手臂由肩膀自然伸向前方
    leftArm.children[0].scale.y = 1.15; // 稍微延長左手臂，讓手掌接近握把
    rightArm.children[0].scale.y = 1.15; // 稍微延長右手臂，讓手掌接近握把
    addPolySphere(0, 0, 0.72, 0.095, 0xf0bd91, leftArm); // 在左手臂末端建立手掌
    addPolySphere(0, 0, 0.72, 0.095, 0xf0bd91, rightArm); // 在右手臂末端建立手掌
    leftLeg.position.set(-0.17, 0.85, 0); // 將左腿髖關節接回身體下方
    rightLeg.position.set(0.17, 0.85, 0); // 將右腿髖關節接回身體下方
    leftLeg.children[0].position.set(0, -0.12, 0); // 調整左小腿位置，連接膝部與腳踝
    rightLeg.children[0].position.set(0, -0.12, 0); // 調整右小腿位置，連接膝部與腳踝
    leftLeg.children[0].scale.y = 0.55; // 縮短左腿模型，避免穿過車架
    rightLeg.children[0].scale.y = 0.55; // 縮短右腿模型，避免穿過車架
    leftLeg.children[1].position.set(0, -0.25, 0.18); // 將左腳鞋子接在小腿末端並靠近踏板
    rightLeg.children[1].position.set(0, -0.25, 0.18); // 將右腳鞋子接在小腿末端並靠近踏板
    leftLeg.rotation.z = 0.08; // 微調左腿角度，讓膝蓋自然彎曲
    rightLeg.rotation.z = -0.08; // 微調右腿角度，讓膝蓋自然彎曲
  } // 結束腳踏車建立
  return { group: person, body: body, leftArm: leftArm, rightArm: rightArm, leftLeg: leftLeg, rightLeg: rightLeg, wheels: wheels, bicycle: bicycle }; // 回傳人物動畫資料
} // 結束人物模型
/* ============================================= */ // 人物路線
function createCharacters() { // 建立所有移動角色
  const paths = [ // 設定人物移動路線
    { points: [[-20, 0], [-16, 0], [-12, 0], [-8, 0], [-4, 0]], bike: true, color: 0x3d78c5 }, // 第一位腳踏車騎士
    { points: [[-21, 1.85], [-16, 1.85], [-12, 1.85], [-8, 1.85], [-4, 1.85], [0, 1.85], [4, 1.85], [8, 1.85], [12, 1.85], [16, 1.85], [21, 1.85]], bike: false, color: 0xe58c42 }, // 第一位行人沿正 Z 側人行道通過兩座橋
    { points: [[-4, 0], [0, 0], [4, 0], [8, 0], [12, 0]], bike: true, color: 0x42a66c }, // 第二位腳踏車騎士
    { points: [[21, -1.85], [16, -1.85], [12, -1.85], [8, -1.85], [4, -1.85], [0, -1.85], [-4, -1.85], [-8, -1.85], [-12, -1.85], [-16, -1.85], [-21, -1.85]], bike: false, color: 0xb16ac1 }, // 第二位行人沿負 Z 側人行道反向通過兩座橋
    { points: [[-17, 1], [-15, 2], [-13, 1], [-15, 0]], bike: false, color: 0xe6b33c } // 第三位行人
  ]; // 結束路線設定
  paths.forEach((data) => { // 逐一建立人物
    const model = createPerson(data.color, data.bike); // 建立人物模型
    model.group.position.set(data.points[0][0], platformY + (data.bike ? 0 : 0.07), data.points[0][1]); // 依道路或人行道高度設定人物初始位置
    scene3D.add(model.group); // 將人物加入場景
    characters.push({ object: model.group, model: model, points: data.points, target: 1, speed: data.bike ? 2.5 : 1.1, phase: Math.random() * Math.PI * 2, moving: true }); // 儲存人物移動資料
  }); // 結束人物建立
} // 結束人物路線
/* ============================================= */ // 人物動畫
function updateCharacters(delta) { // 更新所有人物動畫
  characters.forEach((character) => { // 逐一更新角色
    const target = character.points[character.target]; // 取得目標座標
    const current = character.object.position; // 取得人物目前位置
    const dx = target[0] - current.x; // 計算 X 軸距離
    const dz = target[1] - current.z; // 計算 Z 軸距離
    const distance = Math.sqrt(dx * dx + dz * dz); // 計算移動距離
    character.moving = distance > 0.15; // 判斷是否正在移動
    if (character.moving) { // 人物正在移動
      const step = Math.min(character.speed * delta, distance); // 計算本次移動距離
      current.x += dx / distance * step; // 更新人物 X 座標
      current.z += dz / distance * step; // 更新人物 Z 座標
      const targetRotation = Math.atan2(dx, dz); // 計算人物前進角度
      let angleDifference = targetRotation - character.object.rotation.y; // 計算角度差
      angleDifference = Math.atan2(Math.sin(angleDifference), Math.cos(angleDifference)); // 修正角度差
      character.object.rotation.y += angleDifference * Math.min(delta * 8, 1); // 平滑轉向移動方向
      character.phase += delta * (character.model.bicycle ? 11 : 9); // 更新肢體動畫時間
    } else { // 人物抵達目標
      character.target = (character.target + 1) % character.points.length; // 切換下一個目標
    } // 結束移動判斷
    const swing = character.moving ? Math.sin(character.phase) * 0.55 : 0; // 計算肢體擺動幅度
    const model = character.model; // 取得人物模型
    if (model.bicycle) { // 判斷是否騎腳踏車
      model.leftLeg.rotation.x = swing * 0.8; // 左腳踩踏動作
      model.rightLeg.rotation.x = -swing * 0.8; // 右腳交替踩踏
      model.leftArm.rotation.x = -0.15; // 左手維持握把姿勢
      model.rightArm.rotation.x = -0.15; // 右手維持握把姿勢
      model.wheels.forEach((wheel) => { wheel.rotation.z += character.moving ? delta * character.speed / 0.48 : 0; }); // 沿車輪軸心旋轉腳踏車車輪
      model.body.rotation.x = 0.04 + Math.abs(swing) * 0.035; // 維持自然前傾並加入騎乘身體晃動
      model.body.position.y = Math.abs(swing) * 0.025; // 只保留輕微起伏，避免騎士上半身整體浮起
    } else { // 判斷是否為步行人物
      model.leftArm.rotation.x = swing; // 左手前後擺動
      model.rightArm.rotation.x = -swing; // 右手交替擺動
      model.leftLeg.rotation.x = -swing; // 左腳前後擺動
      model.rightLeg.rotation.x = swing; // 右腳交替行走
      model.body.position.y = Math.abs(swing) * 0.06; // 加入走路上下起伏
      model.body.rotation.z = Math.sin(character.phase * 2) * 0.025; // 加入身體左右晃動
    } // 結束人物動作
  }); // 結束人物更新
} // 結束人物動畫
/* ============================================= */ // 攝影機與渲染
function updateCameraZoom() { // 更新攝影機縮放與位置
  const horizontalDistance = viewSize * Math.cos(cameraPitch); // 計算水平距離
  const cameraX = horizontalDistance * Math.sin(cameraYaw); // 計算攝影機 X 座標
  const cameraY = viewSize * Math.sin(cameraPitch); // 計算攝影機 Y 座標
  const cameraZ = horizontalDistance * Math.cos(cameraYaw); // 計算攝影機 Z 座標
  camera3D.position.set(cameraX, cameraY, cameraZ); // 設定攝影機位置
  camera3D.lookAt(0, 0, 0); // 攝影機朝向場景中心
} // 結束攝影機更新
function updateScene() { // 更新 3D 場景
  const delta = Math.min(clock3D.getDelta(), 0.05); // 取得每幀時間差
  updateCharacters(delta); // 更新人物動畫
  renderer3D.render(scene3D, camera3D); // 渲染 3D 場景
} // 結束場景更新
function resizeScene() { // 更新視窗大小
  camera3D.aspect = window.innerWidth / window.innerHeight; // 更新攝影機比例
  camera3D.updateProjectionMatrix(); // 更新投影矩陣
  renderer3D.setSize(window.innerWidth, window.innerHeight); // 更新渲染尺寸
} // 結束視窗更新
