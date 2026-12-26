// Each sketch uses p5 "instance mode" so several canvases can live on one page
const COLORS = ["#d3ff33", "#ff5b22", "#3939ff", "#aee6ed", "#dbb8ff"];

// makes a canvas the same size as its box, and keeps it that way
function fit(p, id, mode) {
  const box = document.getElementById(id);
  p.createCanvas(box.clientWidth, box.clientHeight, mode).parent(box);
  p.windowResized = () => p.resizeCanvas(box.clientWidth, box.clientHeight);
}

// Hero: a big eye that follows your mouse, inside a spinning starburst
new p5((p) => {
  p.setup = () => {
    fit(p, "hero-sketch");
    p.noStroke();
  };
  p.draw = () => {
    p.clear();
    const wide = p.width > 700;
    const x = p.width * (wide ? 0.72 : 0.5);
    const y = p.height * (wide ? 0.38 : 0.25);
    const s = p.min(p.width, p.height) * (wide ? 0.32 : 0.22);

    // starburst
    p.push();
    p.translate(x, y);
    p.rotate(p.frameCount * 0.004);
    p.fill("#ff5b22");
    p.beginShape();
    for (let i = 0; i < 24; i++) {
      const r = i % 2 ? s * 0.8 : s * 1.15;
      p.vertex(r * p.cos((i * p.PI) / 12), r * p.sin((i * p.PI) / 12));
    }
    p.endShape(p.CLOSE);
    p.pop();

    // eye
    p.fill(255);
    p.beginShape();
    p.vertex(x - s * 0.75, y);
    p.bezierVertex(
      x - s * 0.3,
      y - s * 0.55,
      x + s * 0.3,
      y - s * 0.55,
      x + s * 0.75,
      y
    );
    p.bezierVertex(
      x + s * 0.3,
      y + s * 0.55,
      x - s * 0.3,
      y + s * 0.55,
      x - s * 0.75,
      y
    );
    p.endShape();

    // pupil looks toward the mouse
    const dx = p.constrain((p.mouseX - x) * 0.15, -s * 0.2, s * 0.2);
    const dy = p.constrain((p.mouseY - y) * 0.15, -s * 0.08, s * 0.08);
    p.fill("#191919");
    p.circle(x + dx, y + dy, s * 0.6);
    p.fill("#d3ff33");
    p.circle(x + dx + s * 0.1, y + dy - s * 0.1, s * 0.12);
  };
});

// 1-1. Generative drawing: everything you draw is repeated 8 times
new p5((p) => {
  p.setup = () => {
    fit(p, "draw-sketch");
    p.background("#191919");
  };
  p.draw = () => {
    if (
      !p.mouseIsPressed ||
      p.mouseX < 0 ||
      p.mouseX > p.width ||
      p.mouseY < 0 ||
      p.mouseY > p.height
    )
      return;
    p.translate(p.width / 2, p.height / 2);
    p.stroke(COLORS[p.floor(p.frameCount / 30) % COLORS.length]);
    p.strokeWeight(
      p.map(p.dist(p.mouseX, p.mouseY, p.pmouseX, p.pmouseY), 0, 50, 8, 1, true)
    );
    for (let i = 0; i < 8; i++) {
      p.rotate(p.TWO_PI / 8);
      p.line(
        p.pmouseX - p.width / 2,
        p.pmouseY - p.height / 2,
        p.mouseX - p.width / 2,
        p.mouseY - p.height / 2
      );
    }
  };
  p.keyPressed = () => {
    if (p.key === "c" || p.key === "C") p.background("#191919");
  };
  const resize = () => {
    const box = document.getElementById("draw-sketch");
    p.resizeCanvas(box.clientWidth, box.clientHeight);
    p.background("#191919");
  };
  window.addEventListener("resize", () => setTimeout(resize, 100));
});

// 1-2. Bouncing balls with gravity
new p5((p) => {
  let balls = [];
  const addBall = (x, y) =>
    balls.push({
      x: x,
      y: y,
      vx: p.random(-4, 4),
      vy: 0,
      r: p.random(18, 38),
      c: p.random(COLORS),
    });
  p.setup = () => {
    fit(p, "ball-sketch");
    p.noStroke();
    for (let i = 0; i < 5; i++)
      addBall(p.random(50, p.width - 50), p.random(50, 200));
  };
  p.draw = () => {
    p.background("#191919");
    for (const b of balls) {
      b.vy += 0.4;
      b.x += b.vx;
      b.y += b.vy;
      if (b.x < b.r || b.x > p.width - b.r) {
        b.vx *= -1;
        b.x = p.constrain(b.x, b.r, p.width - b.r);
      }
      if (b.y > p.height - b.r) {
        b.y = p.height - b.r;
        b.vy *= -0.9;
        if (p.abs(b.vy) < 2) b.vy = -p.random(8, 14); // keep it bouncing
      }
      p.fill(b.c);
      p.circle(b.x, b.y, b.r * 2);
    }
  };
  p.mousePressed = () => {
    if (
      p.mouseX > 0 &&
      p.mouseX < p.width &&
      p.mouseY > 0 &&
      p.mouseY < p.height
    ) {
      addBall(p.mouseX, p.mouseY);
      if (balls.length > 30) balls.shift();
    }
  };
});

// 1-3. WebGL 3D: a donut with cubes orbiting around it
new p5((p) => {
  p.setup = () => fit(p, "webgl-sketch", p.WEBGL);
  p.draw = () => {
    p.background("#191919");
    p.orbitControl();
    p.noStroke();
    p.ambientLight(120);
    p.directionalLight(255, 255, 255, 0.5, 0.5, -1);
    const t = p.frameCount * 0.01;

    p.push();
    p.rotateX(t);
    p.rotateY(t);
    p.ambientMaterial("#3939ff");
    p.torus(70, 28, 48, 24);
    p.pop();

    for (let i = 0; i < 6; i++) {
      p.push();
      p.rotateY(t + (i * p.TWO_PI) / 6);
      p.translate(170, p.sin(t * 2 + i) * 40, 0);
      p.rotateX(t * 2);
      p.ambientMaterial(COLORS[i % COLORS.length]);
      p.box(32);
      p.pop();
    }
  };
});
