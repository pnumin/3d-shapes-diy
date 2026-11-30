(() => {
  "use strict";

  const canvas = document.getElementById("makerCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // UI elements
  const shapeBtns = document.querySelectorAll("[data-maker-shape]");
  const paperSwatches = document.querySelectorAll("[data-color]");
  const stringSwatches = document.querySelectorAll("[data-string-color]");
  const paperColorPicker = document.getElementById("paperColorPicker");
  const stringColorPicker = document.getElementById("stringColorPicker");
  const toggleString = document.getElementById("toggleString");
  const toggleTranslucent = document.getElementById("toggleTranslucent");
  const toggleLabels = document.getElementById("toggleLabels");
  const foldSlider = document.getElementById("foldSlider");
  const foldBadge = document.getElementById("makerFoldBadge");
  const activeNameEl = document.getElementById("makerActiveName");
  const animateFoldBtn = document.getElementById("animateFoldBtn");
  const resetFoldBtn = document.getElementById("resetFoldBtn");
  const resetCameraBtn = document.getElementById("resetCameraBtn");
  const pullHandleBtn = document.getElementById("pullHandleBtn");
  const pullCordEl = pullHandleBtn.querySelector(".pull-cord");
  const downloadNetBtn = document.getElementById("downloadNetBtn");
  const printNetBtn = document.getElementById("printNetBtn");

  // State
  const state = {
    shapeId: "hex-pyramid",
    t: 0,
    paperColor: "#48bb78",
    stringColor: "#f59e0b",
    showString: true,
    translucent: false,
    showLabels: true,
    yaw: -0.55,
    pitch: 0.72,
    animId: null
  };

  const SHAPE_META = {
    "hex-pyramid": { label: "육각뿔 (Hexagonal Pyramid)", defaultColor: "#48bb78", defaultString: "#f59e0b" },
    "hex-prism": { label: "육각기둥 (Hexagonal Prism)", defaultColor: "#ecc94b", defaultString: "#f59e0b" },
    "rect-prism": { label: "직육면체 (Rectangular Prism)", defaultColor: "#a3e635", defaultString: "#f8fafc" },
    "tetrahedron": { label: "삼각뿔 / 정사면체 (Tetrahedron)", defaultColor: "#c4b5fd", defaultString: "#f8fafc" },
    "cube": { label: "정육면체 (Cube - 계단형)", defaultColor: "#c4b5fd", defaultString: "#f8fafc" },
    "cylinder": { label: "원기둥 (Cylinder)", defaultColor: "#d946ef", defaultString: "#e11d48" }
  };

  // 3D Vector Helpers
  const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vCross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const vLen = (a) => Math.hypot(a[0], a[1], a[2]);
  const vNorm = (a) => {
    const l = vLen(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };

  function rotateAroundAxis(pt, origin, axisUnit, angle) {
    const p = vSub(pt, origin);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const k = axisUnit;
    const kxp = vCross(k, p);
    const kdp = vDot(k, p);
    const rotated = [
      p[0] * c + kxp[0] * s + k[0] * kdp * (1 - c),
      p[1] * c + kxp[1] * s + k[1] * kdp * (1 - c),
      p[2] * c + kxp[2] * s + k[2] * kdp * (1 - c)
    ];
    return vAdd(rotated, origin);
  }

  // Color shading helper
  function shadeHex(hex, factor) {
    const clean = hex.replace("#", "");
    const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
    return `rgb(${r}, ${g}, ${b})`;
  }

  // Fold tree node: { pts: [[x,y,z],...], isBase?, holes?: [[x,y,z],...], hingeA?, hingeB?, maxAngle?, children?: [] }
  function transformNodeAndChildren(node, origin, axis, angle) {
    node.pts = node.pts.map((p) => rotateAroundAxis(p, origin, axis, angle));
    if (node.holes) {
      node.holes = node.holes.map((p) => rotateAroundAxis(p, origin, axis, angle));
    }
    if (node.hingeA) node.hingeA = rotateAroundAxis(node.hingeA, origin, axis, angle);
    if (node.hingeB) node.hingeB = rotateAroundAxis(node.hingeB, origin, axis, angle);
    if (node.children) {
      node.children.forEach((ch) => transformNodeAndChildren(ch, origin, axis, angle));
    }
  }

  function foldTree(node, t) {
    if (node.children) {
      node.children.forEach((ch) => foldTree(ch, t));
    }
    if (node.hingeA && node.hingeB && typeof node.maxAngle === "number") {
      const axis = vNorm(vSub(node.hingeB, node.hingeA));
      const angle = node.maxAngle * t;
      transformNodeAndChildren(node, node.hingeA, axis, angle);
    }
  }

  function flattenFaces(node, out = []) {
    out.push({ pts: node.pts, isBase: Boolean(node.isBase), holes: node.holes || [], isCurved: Boolean(node.isCurved) });
    if (node.children) {
      node.children.forEach((ch) => flattenFaces(ch, out));
    }
    return out;
  }

  // Build exact geometric nets for each of the 6 shapes
  function buildShapeNet(shapeId, t) {
    const stringPaths = [];

    if (shapeId === "hex-pyramid") {
      const R = 62;
      const apothem = R * Math.sqrt(3) / 2;
      const height = 92;
      const slant = Math.hypot(apothem, height);
      const foldAngle = Math.PI - Math.atan2(height, apothem);

      const basePts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        basePts.push([R * Math.cos(a), R * Math.sin(a), 0]);
      }

      const children = [];
      for (let i = 0; i < 6; i++) {
        const p1 = basePts[i];
        const p2 = basePts[(i + 1) % 6];
        const mid = vScale(vAdd(p1, p2), 0.5);
        const outDir = vNorm([mid[0], mid[1], 0]);
        const apex = vAdd(mid, vScale(outDir, slant));
        const hole = vAdd(mid, vScale(outDir, slant * 0.72));
        children.push({
          pts: [p1, p2, apex],
          holes: [hole],
          hingeA: p2,
          hingeB: p1,
          maxAngle: foldAngle
        });
      }

      const root = { pts: basePts, isBase: true, children };
      foldTree(root, t);
      const faces = flattenFaces(root);

      // Ring string connecting all 6 side holes down to PULL anchor
      const ring = children.map((c) => c.holes[0]);
      ring.push(children[0].holes[0]);
      stringPaths.push(ring);
      stringPaths.push([children[4].holes[0], [0, -155 - t * 35, 0]]);
      return { faces, stringPaths, boardSize: 210 };
    }

    if (shapeId === "tetrahedron") {
      const L = 110;
      const r = L / Math.sqrt(3);
      const basePts = [0, 1, 2].map((i) => {
        const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
        return [r * Math.cos(a), r * Math.sin(a), 0];
      });
      const foldAngle = Math.PI - Math.acos(1 / 3);
      const triH = (L * Math.sqrt(3)) / 2;

      const children = [];
      for (let i = 0; i < 3; i++) {
        const p1 = basePts[i];
        const p2 = basePts[(i + 1) % 3];
        const mid = vScale(vAdd(p1, p2), 0.5);
        const outDir = vNorm([mid[0], mid[1], 0]);
        const apex = vAdd(mid, vScale(outDir, triH));
        const hole = vAdd(mid, vScale(outDir, triH * 0.65));
        children.push({
          pts: [p1, p2, apex],
          holes: [hole],
          hingeA: p2,
          hingeB: p1,
          maxAngle: foldAngle
        });
      }

      const root = { pts: basePts, isBase: true, children };
      foldTree(root, t);
      const faces = flattenFaces(root);
      stringPaths.push([
        [0, -165 - t * 30, 0],
        children[0].holes[0],
        children[1].holes[0],
        children[2].holes[0],
        [16, -165 - t * 30, 0]
      ]);
      return { faces, stringPaths, boardSize: 200 };
    }

    if (shapeId === "cube") {
      // Staircase net matching the YouTube Shorts video!
      const S = 58;
      const makeSq = (gx, gy) => [
        [gx * S - S / 2, gy * S - S / 2, 0],
        [(gx + 1) * S - S / 2, gy * S - S / 2, 0],
        [(gx + 1) * S - S / 2, (gy + 1) * S - S / 2, 0],
        [gx * S - S / 2, (gy + 1) * S - S / 2, 0]
      ];
      const f0 = makeSq(0, 0);
      const f1 = makeSq(1, 0);
      const f2 = makeSq(1, -1);
      const f3 = makeSq(0, 1);
      const f4 = makeSq(-1, 1);
      const f5 = makeSq(-1, 2);

      // Hinges: right-hand rule pointing upward (+Z)
      const n2 = {
        pts: f2,
        holes: [[S, -S * 0.85, 0]],
        hingeA: [S * 1.5, -S / 2, 0],
        hingeB: [S / 2, -S / 2, 0],
        maxAngle: Math.PI / 2
      };
      const n1 = {
        pts: f1,
        holes: [[S * 1.35, 0, 0]],
        hingeA: [S / 2, S / 2, 0],
        hingeB: [S / 2, -S / 2, 0],
        maxAngle: Math.PI / 2,
        children: [n2]
      };
      const n5 = {
        pts: f5,
        holes: [[-S, S * 2.25, 0]],
        hingeA: [-S * 1.5, S * 1.5, 0],
        hingeB: [-S / 2, S * 1.5, 0],
        maxAngle: Math.PI / 2
      };
      const n4 = {
        pts: f4,
        holes: [[-S * 1.25, S, 0]],
        hingeA: [-S / 2, S / 2, 0],
        hingeB: [-S / 2, S * 1.5, 0],
        maxAngle: Math.PI / 2,
        children: [n5]
      };
      const n3 = {
        pts: f3,
        holes: [[0, S * 1.2, 0]],
        hingeA: [-S / 2, S / 2, 0],
        hingeB: [S / 2, S / 2, 0],
        maxAngle: Math.PI / 2,
        children: [n4]
      };

      const root = { pts: f0, isBase: true, children: [n1, n3] };
      foldTree(root, t);
      const faces = flattenFaces(root);
      stringPaths.push([[-14, -170 - t * 30, 0], n4.holes[0], n5.holes[0], n2.holes[0], [14, -170 - t * 30, 0]]);
      return { faces, stringPaths, boardSize: 210 };
    }

    if (shapeId === "rect-prism") {
      // Cross net matching the YouTube Shorts video!
      const W = 72;
      const D = 56;
      const H = 48;
      const hw = W / 2;
      const hd = D / 2;

      const base = [[-hw, -hd, 0], [hw, -hd, 0], [hw, hd, 0], [-hw, hd, 0]];
      const east = {
        pts: [[hw, -hd, 0], [hw + H, -hd, 0], [hw + H, hd, 0], [hw, hd, 0]],
        holes: [[hw + H * 0.75, 0, 0]],
        hingeA: [hw, hd, 0],
        hingeB: [hw, -hd, 0],
        maxAngle: Math.PI / 2
      };
      const west = {
        pts: [[-hw, hd, 0], [-hw - H, hd, 0], [-hw - H, -hd, 0], [-hw, -hd, 0]],
        holes: [[-hw - H * 0.75, 0, 0]],
        hingeA: [-hw, -hd, 0],
        hingeB: [-hw, hd, 0],
        maxAngle: Math.PI / 2
      };
      const south = {
        pts: [[-hw, -hd, 0], [-hw, -hd - H, 0], [hw, -hd - H, 0], [hw, -hd, 0]],
        holes: [[0, -hd - H * 0.75, 0]],
        hingeA: [hw, -hd, 0],
        hingeB: [-hw, -hd, 0],
        maxAngle: Math.PI / 2
      };
      const top = {
        pts: [[-hw, hd + H, 0], [hw, hd + H, 0], [hw, hd + H + D, 0], [-hw, hd + H + D, 0]],
        holes: [[0, hd + H + D * 0.75, 0]],
        hingeA: [-hw, hd + H, 0],
        hingeB: [hw, hd + H, 0],
        maxAngle: Math.PI / 2
      };
      const north = {
        pts: [[-hw, hd, 0], [hw, hd, 0], [hw, hd + H, 0], [-hw, hd + H, 0]],
        holes: [[0, hd + H * 0.75, 0]],
        hingeA: [-hw, hd, 0],
        hingeB: [hw, hd, 0],
        maxAngle: Math.PI / 2,
        children: [top]
      };

      const root = { pts: base, isBase: true, children: [east, west, south, north] };
      foldTree(root, t);
      const faces = flattenFaces(root);
      stringPaths.push([[-14, -170 - t * 30, 0], west.holes[0], top.holes[0], east.holes[0], [14, -170 - t * 30, 0]]);
      return { faces, stringPaths, boardSize: 210 };
    }

    if (shapeId === "hex-prism") {
      const R = 48;
      const H = 82;
      const basePts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        basePts.push([R * Math.cos(a), R * Math.sin(a), 0]);
      }

      const children = [];
      for (let i = 0; i < 6; i++) {
        const p1 = basePts[i];
        const p2 = basePts[(i + 1) % 6];
        const mid = vScale(vAdd(p1, p2), 0.5);
        const outDir = vNorm([mid[0], mid[1], 0]);
        const q1 = vAdd(p1, vScale(outDir, H));
        const q2 = vAdd(p2, vScale(outDir, H));
        const hole = vAdd(mid, vScale(outDir, H * 0.85));

        const sideNode = {
          pts: [p1, p2, q2, q1],
          holes: [hole],
          hingeA: p2,
          hingeB: p1,
          maxAngle: Math.PI / 2,
          children: []
        };

        // Attach top hexagon lid on side 1
        if (i === 1) {
          const topCenter = vAdd(mid, vScale(outDir, H + (R * Math.sqrt(3)) / 2));
          const topPts = [];
          for (let k = 0; k < 6; k++) {
            const ang = (k * Math.PI) / 3;
            topPts.push([topCenter[0] + R * Math.cos(ang), topCenter[1] + R * Math.sin(ang), 0]);
          }
          sideNode.children.push({
            pts: topPts,
            hingeA: q2,
            hingeB: q1,
            maxAngle: Math.PI / 2
          });
        }
        children.push(sideNode);
      }

      const root = { pts: basePts, isBase: true, children };
      foldTree(root, t);
      const faces = flattenFaces(root);
      const ring = children.map((c) => c.holes[0]);
      ring.push(children[0].holes[0]);
      stringPaths.push(ring);
      stringPaths.push([children[4].holes[0], [0, -175 - t * 30, 0]]);
      return { faces, stringPaths, boardSize: 220 };
    }

    // Cylinder: curved rectangular body + 2 circular caps
    const R = 42;
    const H = 96;
    const segs = 24;
    const width = 2 * Math.PI * R;
    const faces = [];

    // Curved lateral surface segments
    const bodyPts = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs - 0.5; // -0.5 to 0.5
      let x, y, z;
      if (t < 0.001) {
        x = u * width;
        y = 0;
        z = 0;
      } else {
        const theta = u * 2 * Math.PI * t;
        const curR = width / (2 * Math.PI * t);
        x = curR * Math.sin(theta);
        z = curR * (1 - Math.cos(theta));
        y = 0;
      }
      bodyPts.push({ bot: [x, -H / 2, z], top: [x, H / 2, z] });
    }

    for (let i = 0; i < segs; i++) {
      const holes = [];
      if (i === 0) holes.push(bodyPts[0].top, bodyPts[0].bot);
      if (i === segs - 1) holes.push(bodyPts[segs].top, bodyPts[segs].bot);
      faces.push({
        pts: [bodyPts[i].bot, bodyPts[i + 1].bot, bodyPts[i + 1].top, bodyPts[i].top],
        isBase: i === Math.floor(segs / 2),
        isCurved: true,
        holes
      });
    }

    // Top and bottom circular caps hinged at x=0
    const capAngle = (Math.PI / 2) * t;
    const makeCap = (signY) => {
      const center = [0, signY * (H / 2 + R), 0];
      const hinge = [0, signY * (H / 2), 0];
      const axis = [signY, 0, 0];
      const pts = [];
      for (let i = 0; i < 24; i++) {
        const a = (i * 2 * Math.PI) / 24;
        const p = [center[0] + R * Math.cos(a), center[1] + R * Math.sin(a), 0];
        pts.push(rotateAroundAxis(p, hinge, axis, capAngle));
      }
      return { pts, isBase: false, holes: [] };
    };
    faces.push(makeCap(1));
    faces.push(makeCap(-1));

    const leftEdge = bodyPts[0].top;
    const rightEdge = bodyPts[segs].top;
    const leftBot = bodyPts[0].bot;
    const rightBot = bodyPts[segs].bot;
    stringPaths.push([
      [-14, -155 - t * 30, 0],
      leftBot,
      leftEdge,
      rightEdge,
      rightBot,
      [14, -155 - t * 30, 0]
    ]);
    return { faces, stringPaths, boardSize: 210 };
  }

  // Camera projection
  function project(pt, w, h) {
    const cy = Math.cos(state.yaw);
    const sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch);
    const sp = Math.sin(state.pitch);

    // Rotate around Z (yaw), then tilt X (pitch) so +Z goes upward on screen
    const x1 = pt[0] * cy - pt[1] * sy;
    const y1 = pt[0] * sy + pt[1] * cy;
    const z1 = pt[2];

    const y2 = y1 * cp + z1 * sp;
    const z2 = -y1 * sp + z1 * cp;

    const camDist = 640;
    const scale = camDist / (camDist - z2);
    return {
      x: w / 2 + x1 * scale * 1.15,
      y: h / 2 - y2 * scale * 1.15 + 18,
      depth: z2
    };
  }

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const { faces, stringPaths, boardSize } = buildShapeNet(state.shapeId, state.t);

    // Draw reference white board on z = -1.5
    const b = boardSize;
    const boardPts = [[-b * 0.95, -b * 0.85, -2], [b * 0.95, -b * 0.85, -2], [b * 0.95, b * 0.85, -2], [-b * 0.95, b * 0.85, -2]];
    const projBoard = boardPts.map((p) => project(p, w, h));
    ctx.save();
    ctx.beginPath();
    projBoard.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Sort faces back-to-front
    const lightDir = vNorm([0.35, -0.45, 0.82]);
    const renderItems = faces.map((face) => {
      const proj = face.pts.map((p) => project(p, w, h));
      const avgDepth = proj.reduce((acc, p) => acc + p.depth, 0) / proj.length;

      const e1 = vSub(face.pts[1], face.pts[0]);
      const e2 = vSub(face.pts[2], face.pts[0]);
      const normal = vNorm(vCross(e1, e2));
      const intensity = 0.68 + 0.32 * Math.abs(vDot(normal, lightDir));

      return { face, proj, avgDepth, intensity };
    });

    renderItems.sort((a, bItem) => a.avgDepth - bItem.avgDepth);

    renderItems.forEach(({ face, proj, intensity }) => {
      ctx.save();
      ctx.beginPath();
      proj.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();

      ctx.globalAlpha = state.translucent ? 0.62 : 0.96;
      ctx.fillStyle = shadeHex(state.paperColor, face.isBase ? intensity * 0.92 : intensity);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = state.showLabels ? (face.isBase ? "#0f172a" : "rgba(15, 23, 42, 0.55)") : "rgba(15, 23, 42, 0.25)";
      ctx.lineWidth = face.isBase && state.showLabels ? 2.2 : 1.1;
      ctx.stroke();

      // Draw holes if enabled
      if (state.showString && face.holes && face.holes.length > 0) {
        face.holes.forEach((hp) => {
          const ph = project(hp, w, h);
          ctx.beginPath();
          ctx.arc(ph.x, ph.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        });
      }
      ctx.restore();
    });

    // Draw string paths and PULL tag
    if (state.showString) {
      ctx.save();
      ctx.strokeStyle = state.stringColor;
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      stringPaths.forEach((path) => {
        ctx.beginPath();
        path.forEach((pt, i) => {
          const p = project(pt, w, h);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      });

      // PULL tag in 3D space at front bottom
      const pullPos = project([0, -172 - state.t * 30, 0], w, h);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(pullPos.x - 24, pullPos.y - 11, 48, 22, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 11px 'Noto Sans KR', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("PULL", pullPos.x, pullPos.y + 1);
      ctx.restore();
    }
  }

  function setFold(newT) {
    state.t = Math.max(0, Math.min(1, newT));
    const pct = Math.round(state.t * 100);
    foldSlider.value = String(pct);
    if (pct === 0) foldBadge.textContent = "평면 상태 0%";
    else if (pct === 100) foldBadge.textContent = "입체 완성 100%";
    else foldBadge.textContent = `변신 중 ${pct}%`;

    pullCordEl.style.width = `${28 + Math.round(state.t * 36)}px`;
    pullCordEl.style.background = state.stringColor;
    render();
  }

  function animateTo(targetT) {
    if (state.animId) cancelAnimationFrame(state.animId);
    const startT = state.t;
    const startTime = performance.now();
    const duration = 900;

    function tick(now) {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setFold(startT + (targetT - startT) * eased);
      if (p < 1) {
        state.animId = requestAnimationFrame(tick);
      } else {
        state.animId = null;
      }
    }
    state.animId = requestAnimationFrame(tick);
  }

  // Event bindings
  shapeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.makerShape;
      state.shapeId = id;
      const meta = SHAPE_META[id];
      activeNameEl.textContent = meta.label;
      state.paperColor = meta.defaultColor;
      state.stringColor = meta.defaultString;
      paperColorPicker.value = meta.defaultColor;
      stringColorPicker.value = meta.defaultString;
      shapeBtns.forEach((b) => b.classList.toggle("active", b === btn));
      setFold(0);
    });
  });

  paperSwatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.paperColor = btn.dataset.color;
      paperColorPicker.value = state.paperColor;
      render();
    });
  });

  paperColorPicker.addEventListener("input", (e) => {
    state.paperColor = e.target.value;
    render();
  });

  stringSwatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.stringColor = btn.dataset.stringColor;
      stringColorPicker.value = state.stringColor;
      setFold(state.t);
    });
  });

  stringColorPicker.addEventListener("input", (e) => {
    state.stringColor = e.target.value;
    setFold(state.t);
  });

  toggleString.addEventListener("change", (e) => {
    state.showString = e.target.checked;
    render();
  });

  toggleTranslucent.addEventListener("change", (e) => {
    state.translucent = e.target.checked;
    render();
  });

  toggleLabels.addEventListener("change", (e) => {
    state.showLabels = e.target.checked;
    render();
  });

  foldSlider.addEventListener("input", (e) => {
    if (state.animId) cancelAnimationFrame(state.animId);
    setFold(Number(e.target.value) / 100);
  });

  animateFoldBtn.addEventListener("click", () => animateTo(1));
  resetFoldBtn.addEventListener("click", () => animateTo(0));
  resetCameraBtn.addEventListener("click", () => {
    state.yaw = -0.55;
    state.pitch = 0.72;
    render();
  });

  // Draggable PULL handle button
  let pullDragging = false;
  let pullStartX = 0;
  let pullStartY = 0;
  let pullStartT = 0;
  let pullMoved = false;

  pullHandleBtn.addEventListener("pointerdown", (e) => {
    pullDragging = true;
    pullMoved = false;
    pullStartX = e.clientX;
    pullStartY = e.clientY;
    pullStartT = state.t;
    pullHandleBtn.setPointerCapture(e.pointerId);
  });

  pullHandleBtn.addEventListener("pointermove", (e) => {
    if (!pullDragging) return;
    const dx = e.clientX - pullStartX;
    const dy = e.clientY - pullStartY;
    const dist = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(dist) > 4) pullMoved = true;
    setFold(pullStartT + dist / 140);
  });

  pullHandleBtn.addEventListener("pointerup", () => {
    if (!pullDragging) return;
    pullDragging = false;
    if (!pullMoved) {
      animateTo(state.t < 0.5 ? 1 : 0);
    }
  });

  // 3D Orbit camera drag on canvas
  let camDragging = false;
  let camLastX = 0;
  let camLastY = 0;

  canvas.addEventListener("pointerdown", (e) => {
    camDragging = true;
    camLastX = e.clientX;
    camLastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!camDragging) return;
    const dx = e.clientX - camLastX;
    const dy = e.clientY - camLastY;
    camLastX = e.clientX;
    camLastY = e.clientY;
    state.yaw += dx * 0.009;
    state.pitch = Math.max(-0.2, Math.min(1.45, state.pitch + dy * 0.009));
    render();
  });

  canvas.addEventListener("pointerup", () => {
    camDragging = false;
  });

  // Generate printable 2D SVG net from t=0 geometry
  function buildNetSvgMarkup() {
    const { faces } = buildShapeNet(state.shapeId, 0);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    faces.forEach((f) =>
      f.pts.forEach(([x, y]) => {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      })
    );
    const pad = 24;
    const vbX = (minX - pad).toFixed(1);
    const vbY = (minY - pad).toFixed(1);
    const vbW = (maxX - minX + pad * 2).toFixed(1);
    const vbH = (maxY - minY + pad * 2).toFixed(1);

    const polys = faces
      .map((f) => {
        const ptsStr = f.pts.map(([x, y]) => `${x.toFixed(1)},${(-y).toFixed(1)}`).join(" ");
        const holesSvg = (f.holes || [])
          .map(([hx, hy]) => `<circle cx="${hx.toFixed(1)}" cy="${(-hy).toFixed(1)}" r="3.5" fill="#ffffff" stroke="#1e293b" stroke-width="1.2"/>`)
          .join("");
        return `<polygon points="${ptsStr}" fill="${state.paperColor}" fill-opacity="0.35" stroke="#1e293b" stroke-width="1.5"/>${holesSvg}`;
      })
      .join("\n  ");

    const title = SHAPE_META[state.shapeId].label;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbX} ${(-maxY - pad).toFixed(1)} ${vbW} ${vbH}" width="800" height="800">
  <rect x="${vbX}" y="${(-maxY - pad).toFixed(1)}" width="${vbW}" height="${vbH}" fill="#ffffff"/>
  ${polys}
  <text x="${minX.toFixed(1)}" y="${(-minY + pad - 6).toFixed(1)}" font-family="sans-serif" font-size="11" fill="#334155">${title} - 입체도형 DIY 전개도</text>
</svg>`;
  }

  downloadNetBtn.addEventListener("click", () => {
    const svg = buildNetSvgMarkup();
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${state.shapeId}-net.svg`;
    a.click();
    URL.revokeObjectURL(url);
  });

  printNetBtn.addEventListener("click", () => {
    const svg = buildNetSvgMarkup();
    const win = window.open("", "_blank", "width=820,height=860");
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html lang="ko"><head><title>전개도 인쇄</title><style>body{margin:20px;text-align:center;font-family:sans-serif}svg{max-width:100%;height:auto}</style></head><body>${svg}<script>window.onload=()=>window.print();<\/script></body></html>`);
    win.document.close();
  });

  setFold(0);
})();
