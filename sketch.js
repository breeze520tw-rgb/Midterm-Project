let seagrasses = [];
let projectBubbles = [];
let risingBubbles = [];
let fishes = [];
let grassColors = ['#2a9d8f', '#264653', '#06d6a0', '#118ab2', '#073b4c', '#38b000', '#007f5f', '#00b4d8', '#ade8f4'];

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // 初始化海草：將屬性封裝在陣列與物件中
  for (let i = 0; i < 50; i++) {
    let x = random(width);
    let h = random(height * 0.2, height * 0.6); 
    
    // 處理顏色：將 Hex 轉為具有透明度 (150/255) 的顏色物件
    let baseCol = color(random(grassColors));
    baseCol.setAlpha(150); 
    
    let w = random(30, 60);
    let freq = random(0.01, 0.03); // 搖晃頻率
    let swayRange = random(50, 120);
    
    seagrasses.push(new Seagrass(x, h, baseCol, w, freq, swayRange));
  }

  // 初始化作品氣泡 (Iframe 整合點)
  projectBubbles.push(new ProjectBubble(width * 0.3, height * 0.4, "第一周作品", "https://example.com/week1"));
  projectBubbles.push(new ProjectBubble(width * 0.7, height * 0.5, "第二周作品", "https://example.com/week2"));

  // 初始化 10 隻小丑魚
  for (let i = 0; i < 10; i++) {
    fishes.push(new Clownfish());
  }
}

function draw() {
  // 設定標準混合模式以利透明度重疊
  blendMode(BLEND);
  background(10, 50, 100);
  
  // 隨機產生上升的水泡
  if (frameCount % 15 == 0) {
    risingBubbles.push(new RisingBubble(random(width), height + 20));
  }

  // 更新與繪製上升水泡
  for (let i = risingBubbles.length - 1; i >= 0; i--) {
    risingBubbles[i].update();
    risingBubbles[i].display();
    if (risingBubbles[i].isDead) risingBubbles.splice(i, 1);
  }

  // 繪製海草
  for (let s of seagrasses) {
    s.display();
  }

  // 更新與繪製小丑魚
  for (let f of fishes) {
    f.update();
    f.display();
  }

  // 繪製並更新氣泡
  for (let b of projectBubbles) {
    b.display();
    b.float();
  }
}

function windowResized() {
  // 當視窗大小改變時，重新調整畫布尺寸
  resizeCanvas(windowWidth, windowHeight);
}

function mousePressed() {
  for (let b of projectBubbles) {
    b.checkClick(mouseX, mouseY);
  }
}

// 海草類別：利用 Vertex 勾勒形狀
class Seagrass {
  constructor(x, h, c, w, freq, swayRange) {
    this.x = x;
    this.h = h;
    this.color = c;
    this.thickness = w;
    this.freq = freq;
    this.swayRange = swayRange;
    this.offset = random(1000);
  }

  display() {
    push(); // 隔離繪圖狀態，避免粗細影響其他物件
    stroke(this.color);
    strokeWeight(this.thickness);
    strokeCap(ROUND);
    strokeJoin(ROUND);
    noFill();
    
    beginShape();
    // 第一個點作為 curveVertex 的控制點
    curveVertex(this.x, height + 100);
    
    for (let i = 0; i <= this.h; i += 30) {
      let xOff = map(noise(this.offset + frameCount * this.freq, i * 0.005), 0, 1, -this.swayRange, this.swayRange);
      curveVertex(this.x + xOff, height - i);
    }
    
    let lastSway = map(noise(this.offset + frameCount * this.freq, this.h * 0.005), 0, 1, -this.swayRange, this.swayRange);
    curveVertex(this.x + lastSway, height - this.h);
    endShape();
    pop();
  }
}

// 上升水泡類別
class RisingBubble {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = random(10, 25);
    this.speed = random(1, 3);
    this.limitY = random(height * 0.1, height * 0.5); // 破裂高度
    this.isPopping = false;
    this.popTimer = 0;
    this.isDead = false;
  }

  update() {
    if (!this.isPopping) {
      this.y -= this.speed;
      this.x += sin(frameCount * 0.05) * 0.5; // 輕微左右晃動
      if (this.y < this.limitY) this.isPopping = true;
    } else {
      this.popTimer += 5;
      if (this.popTimer > 50) this.isDead = true;
    }
  }

  display() {
    push();
    if (!this.isPopping) {
      // 水泡主體 (白色，透明度約 0.5)
      fill(255, 127);
      noStroke();
      circle(this.x, this.y, this.size);
      
      // 水泡反光點 (白色圓圈，透明度約 0.7)
      fill(255, 180);
      circle(this.x - this.size * 0.2, this.y - this.size * 0.2, this.size * 0.3);
    } else {
      // 破裂效果：圓環擴散並消失
      noFill();
      stroke(255, 255 - this.popTimer * 5);
      strokeWeight(2);
      circle(this.x, this.y, this.size + this.popTimer);
    }
    pop();
  }
}

// 作品氣泡類別
class ProjectBubble {
  constructor(x, y, label, url) {
    this.x = x;
    this.y = y;
    this.label = label;
    this.url = url;
    this.r = 50;
  }

  display() {
    push(); // 隔離狀態
    fill(255, 255, 255, 100);
    stroke(255);
    strokeWeight(1); // 明確設定外圈為較細的線條
    circle(this.x, this.y, this.r * 2);
    
    fill(7, 59, 76); // 設定文字為深藍色 (#073b4c)
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(16);
    text(this.label, this.x, this.y);
    pop();
  }

  float() {
    this.y += sin(frameCount * 0.05 + this.x) * 0.5;
  }

  checkClick(mx, my) {
    let d = dist(mx, my, this.x, this.y);
    if (d < this.r) {
      // 透過 p5 控制 HTML 中的 iframe (假設 ID 為 'project-iframe')
      let iframe = document.getElementById('project-iframe');
      if (iframe) {
        iframe.src = this.url;
      } else {
        console.log("未找到 iframe，作品連結為: " + this.url);
      }
    }
  }
}

// 小丑魚類別
class Clownfish {
  constructor() {
    this.pos = createVector(random(width), random(height * 0.1, height * 0.8));
    this.vel = createVector(random(-2, 2), random(-0.5, 0.5));
    this.w = 40;
    this.h = 25;
  }

  update() {
    this.pos.add(this.vel);
    // 邊界檢查：讓魚從另一邊游出來
    if (this.pos.x > width + this.w) this.pos.x = -this.w;
    if (this.pos.x < -this.w) this.pos.x = width + this.w;
    if (this.pos.y > height || this.pos.y < 0) this.vel.y *= -1;
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    // 根據游泳方向水平翻轉
    if (this.vel.x < 0) scale(-1, 1);

    noStroke();
    // 魚身 (橘色)
    fill(255, 130, 0);
    ellipse(0, 0, this.w, this.h);
    
    // 白色條紋 (利用矩形與圓形修飾)
    fill(255);
    rect(-5, -this.h/2, 8, this.h, 2);
    rect(10, -this.h/3, 5, this.h/1.5, 2);

    // 魚尾
    fill(255, 130, 0);
    triangle(-this.w/2, 0, -this.w/2 - 10, -10, -this.w/2 - 10, 10);

    // 眼睛
    fill(0);
    circle(this.w * 0.25, -2, 4); // 純黑色眼睛
    
    pop();
  }
}
