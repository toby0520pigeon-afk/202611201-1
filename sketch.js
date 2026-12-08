
/* ============================================= */ // p5.js 主程式
/* 負責畫布初始化、縮放與動畫控制 */ // 程式功能說明
/* ============================================= */ // 程式分隔
function setup() { // 執行初始化
    createCanvas(windowWidth, windowHeight); // 建立全螢幕畫布
    clear(); // 清除畫布背景
    const canvas = document.querySelector("canvas"); // 取得 p5.js 畫布
    canvas.style.position = "fixed"; // 固定畫布位置
    canvas.style.left = "0"; // 設定畫布左側位置
    canvas.style.top = "0"; // 設定畫布頂部位置
    canvas.style.zIndex = "1"; // 設定畫布顯示層級
    canvas.style.pointerEvents = "none"; // 讓滑鼠事件穿透 p5.js 畫布
    initScene(); // 初始化 Three.js 場景
    window.addEventListener("wheel", handleZoom, { passive: false }); // 監聽滑鼠滾輪
  } // 結束初始化
  /* ============================================= */ // 動畫更新
  function draw() { // 每一幀執行
    clear(); // 保持 p5.js 畫布透明
    updateScene(); // 更新 Three.js 場景
  } // 結束畫面更新
  /* ============================================= */ // 滑鼠滾輪縮放
  function handleZoom(event) { // 處理滑鼠滾輪事件
    event.preventDefault(); // 阻止網頁預設捲動
    if (isDraggingCamera) return; // 拖曳時不執行縮放
    viewSize += event.deltaY * 0.025; // 根據滾輪改變 viewSize
    viewSize = constrain(viewSize, 18, 65); // 限制攝影機縮放範圍
    updateCameraZoom(); // 更新攝影機位置
  } // 結束滾輪事件
  /* ============================================= */ // 視窗調整
  function windowResized() { // 瀏覽器視窗尺寸改變
    resizeCanvas(windowWidth, windowHeight); // 更新 p5.js 畫布
    resizeScene(); // 更新 Three.js 場景
  } // 結束視窗調整
  