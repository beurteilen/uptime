// Interactive Movable 3D Server Room (Pure HTML5 Canvas 3D, 60 FPS, zero external dependencies)
// Supports drag-to-orbit (mouse & touch), zoom, live blinking server racks, flying 3D packets,
// and tap-to-boost manual processing.
const ServerRoom3D = (function () {
  let canvas = null;
  let ctx = null;
  let callbacks = null;

  // Camera state (spherical orbit around origin)
  let yaw = 0.68;
  let pitch = 0.48;
  let targetYaw = 0.68;
  let targetPitch = 0.48;
  let distance = 11.5;
  let targetDistance = 11.5;

  // Interaction state
  let isDragging = false;
  let movedDistance = 0;
  let lastX = 0;
  let lastY = 0;
  let velYaw = 0;
  let autoSpin = true;

  // Live 3D particles & floating tap labels
  const packets = [];
  const floatTexts = [];
  let cachedUnits = [];
  let lastUnitSig = "";
  let animFrame = null;
  let time = 0;

  // 3D projection helpers
  function project(x, y, z, width, height) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    // Rotate around Y (yaw)
    const rx = x * cy - z * sy;
    const rz = x * sy + z * cy;

    // Rotate around X (pitch)
    const ry = y * cp - rz * sp;
    const fz = y * sp + rz * cp + distance;

    if (fz <= 0.4) return null;

    const fov = Math.min(width, height) * 1.18;
    const scale = fov / fz;
    return {
      x: width * 0.5 + rx * scale,
      y: height * 0.56 - ry * scale,
      z: fz,
      scale: scale
    };
  }

  // Creates 6 faces of an axis-aligned 3D box with clean directional shading
  function addBox(faceList, cx, cy, cz, w, h, d, palette, leds) {
    const hw = w * 0.5;
    const hh = h * 0.5;
    const hd = d * 0.5;

    const v = [
      [cx - hw, cy - hh, cz - hd], // 0
      [cx + hw, cy - hh, cz - hd], // 1
      [cx + hw, cy + hh, cz - hd], // 2
      [cx - hw, cy + hh, cz - hd], // 3
      [cx - hw, cy - hh, cz + hd], // 4
      [cx + hw, cy - hh, cz + hd], // 5
      [cx + hw, cy + hh, cz + hd], // 6
      [cx - hw, cy + hh, cz + hd]  // 7
    ];

    const defs = [
      { idx: [3, 2, 6, 7], color: palette.top,   isFront: false }, // Top
      { idx: [4, 5, 6, 7], color: palette.front, isFront: true  }, // Front (+Z)
      { idx: [0, 1, 2, 3], color: palette.back,  isFront: false }, // Back (-Z)
      { idx: [1, 5, 6, 2], color: palette.right, isFront: false }, // Right (+X)
      { idx: [0, 4, 7, 3], color: palette.left,  isFront: false }  // Left (-X)
    ];

    for (const f of defs) {
      const pts = [v[f.idx[0]], v[f.idx[1]], v[f.idx[2]], v[f.idx[3]]];
      faceList.push({
        pts: pts,
        color: f.color,
        stroke: palette.stroke,
        leds: f.isFront ? leds : null
      });
    }
  }

  // Builds the 3D layout of owned servers (caps visual instances cleanly so room stays sharp)
  function syncUnits(owned) {
    const sig = JSON.stringify(owned);
    if (sig === lastUnitSig) return;
    lastUnitSig = sig;

    const units = [];
    // Deterministic slot rings around the central uplink pad
    const innerSlots = [
      [-1.3, -1.3], [0, -1.5], [1.3, -1.3],
      [-1.5, 0],               [1.5, 0],
      [-1.3, 1.3],  [0, 1.5],  [1.3, 1.3]
    ];
    const outerSlots = [
      [-3.1, -2.9], [-1.5, -3.1], [0, -3.2], [1.5, -3.1], [3.1, -2.9],
      [-3.2, -1.3],                                        [3.2, -1.3],
      [-3.2,  0.3],                                        [3.2,  0.3],
      [-3.2,  1.9],                                        [3.2,  1.9],
      [-2.4,  3.2], [-0.8,  3.2], [0.8, 3.2], [2.4, 3.2]
    ];

    // Place small units (Pi, Office, Tower) in inner ring, larger racks in outer ring
    let innerIdx = 0;
    let outerIdx = 0;

    function placeType(id, count, maxVisual, ring) {
      const n = Math.min(count || 0, maxVisual);
      for (let i = 0; i < n; i++) {
        let pos = null;
        if (ring === "inner" && innerIdx < innerSlots.length) {
          pos = innerSlots[innerIdx++];
        } else if (outerIdx < outerSlots.length) {
          pos = outerSlots[outerIdx++];
        }
        if (pos) {
          units.push({ type: id, x: pos[0], z: pos[1], seed: i * 1.7 + pos[0] * 3.1 });
        }
      }
    }

    placeType("pi", owned.pi, 3, "inner");
    placeType("office", owned.office, 3, "inner");
    placeType("tower", owned.tower, 2, "inner");
    placeType("rack", owned.rack, 4, "outer");
    placeType("blade", owned.blade, 3, "outer");
    placeType("room", owned.room, 3, "outer");
    placeType("center", owned.center, 3, "outer");
    if ((owned.quantum || 0) > 0) {
      units.push({ type: "quantum", x: 0, z: 0, seed: 0 });
    }

    cachedUnits = units;
  }

  function spawnPacket(fromX, fromY, fromZ, color) {
    if (packets.length > 40) return;
    packets.push({
      x: fromX,
      y: fromY,
      z: fromZ,
      tx: 0,
      ty: 2.4,
      tz: 0,
      t: 0,
      speed: 0.7 + Math.random() * 0.5,
      color: color || "#38bdf8"
    });
  }

  function spawnTapBurst(clientX, clientY, rewardText) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    floatTexts.push({
      x: x,
      y: y,
      text: rewardText,
      life: 1.0
    });

    // Spawn 4 fast packets from random servers
    for (let i = 0; i < 4; i++) {
      const u = cachedUnits.length > 0
        ? cachedUnits[Math.floor(Math.random() * cachedUnits.length)]
        : { x: 0, z: 0 };
      spawnPacket(u.x, 0.8, u.z, i % 2 === 0 ? "#10b981" : "#38bdf8");
    }
  }

  function drawFloorGrid(w, h) {
    ctx.lineWidth = 1;
    for (let i = -4; i <= 4; i++) {
      // Lines along Z
      const a1 = project(i, 0, -4, w, h);
      const a2 = project(i, 0, 4, w, h);
      if (a1 && a2) {
        ctx.strokeStyle = i === 0 ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)";
        ctx.beginPath();
        ctx.moveTo(a1.x, a1.y);
        ctx.lineTo(a2.x, a2.y);
        ctx.stroke();
      }
      // Lines along X
      const b1 = project(-4, 0, i, w, h);
      const b2 = project(4, 0, i, w, h);
      if (b1 && b2) {
        ctx.strokeStyle = i === 0 ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)";
        ctx.beginPath();
        ctx.moveTo(b1.x, b1.y);
        ctx.lineTo(b2.x, b2.y);
        ctx.stroke();
      }
    }

    // Subtle central uplink ring on floor
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const segs = 24;
    for (let s = 0; s <= segs; s++) {
      const ang = (s / segs) * Math.PI * 2;
      const p = project(Math.cos(ang) * 0.72, 0.01, Math.sin(ang) * 0.72, w, h);
      if (!p) continue;
      if (s === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  function renderFrame() {
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));

    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Smooth camera damping + flick inertia for effortless 360° orbit
    time += 0.016;
    if (isDragging) {
      velYaw *= 0.85;
    } else if (Math.abs(velYaw) > 0.0004) {
      targetYaw += velYaw;
      velYaw *= 0.93;
    } else if (autoSpin) {
      targetYaw += 0.0022;
    }
    yaw += (targetYaw - yaw) * 0.16;
    pitch += (targetPitch - pitch) * 0.16;
    distance += (targetDistance - distance) * 0.14;

    if (callbacks && callbacks.getOwnedMap) {
      syncUnits(callbacks.getOwnedMap());
    }

    // Background subtle depth vignette
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.7);
    bgGrad.addColorStop(0, "#101216");
    bgGrad.addColorStop(1, "#050506");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    drawFloorGrid(w, h);

    // Collect all 3D faces for depth sorting
    const faces = [];

    // Central Uplink Core pedestal
    const corePalette = {
      top: "#27272a", front: "#18181b", back: "#111113",
      left: "#141417", right: "#1f1f23", stroke: "#3f3f46"
    };
    addBox(faces, 0, 0.14, 0, 0.9, 0.28, 0.9, corePalette, [
      { u: 0.25, v: 0.5, color: "#10b981" },
      { u: 0.5,  v: 0.5, color: "#38bdf8" },
      { u: 0.75, v: 0.5, color: "#10b981" }
    ]);

    // Add owned 3D hardware units
    const darkMetal = {
      top: "#2e2e34", front: "#1a1a1f", back: "#111114",
      left: "#151519", right: "#232329", stroke: "#3f3f46"
    };
    const darkSteel = {
      top: "#3a3a42", front: "#202026", back: "#141418",
      left: "#18181d", right: "#2a2a32", stroke: "#52525b"
    };

    for (const u of cachedUnits) {
      const blink = Math.sin(time * 4 + u.seed) > 0;
      const blink2 = Math.cos(time * 3.1 + u.seed * 1.4) > 0;

      if (u.type === "pi") {
        addBox(faces, u.x, 0.16, u.z, 0.65, 0.32, 0.48, darkSteel, [
          { u: 0.25, v: 0.5, color: blink ? "#10b981" : "#064e3b" },
          { u: 0.45, v: 0.5, color: blink2 ? "#38bdf8" : "#0c4a6e" }
        ]);
      } else if (u.type === "office") {
        addBox(faces, u.x, 0.42, u.z, 0.55, 0.84, 0.72, darkMetal, [
          { u: 0.75, v: 0.25, color: "#10b981" }
        ]);
      } else if (u.type === "tower") {
        addBox(faces, u.x, 0.62, u.z, 0.68, 1.24, 0.82, darkSteel, [
          { u: 0.25, v: 0.22, color: "#10b981" },
          { u: 0.25, v: 0.38, color: blink ? "#38bdf8" : "#1e293b" },
          { u: 0.75, v: 0.22, color: "#f4f4f5" }
        ]);
      } else if (u.type === "rack") {
        addBox(faces, u.x, 1.05, u.z, 0.86, 2.1, 0.88, darkMetal, [
          { u: 0.2, v: 0.16, color: "#10b981" }, { u: 0.35, v: 0.16, color: blink ? "#38bdf8" : "#0f172a" },
          { u: 0.2, v: 0.34, color: blink2 ? "#10b981" : "#064e3b" }, { u: 0.35, v: 0.34, color: "#38bdf8" },
          { u: 0.2, v: 0.52, color: "#10b981" }, { u: 0.35, v: 0.52, color: blink ? "#f4f4f5" : "#27272a" },
          { u: 0.2, v: 0.70, color: blink ? "#10b981" : "#064e3b" }, { u: 0.35, v: 0.70, color: "#38bdf8" }
        ]);
      } else if (u.type === "blade") {
        addBox(faces, u.x, 0.9, u.z, 1.05, 1.8, 0.85, darkSteel, [
          { u: 0.18, v: 0.25, color: "#38bdf8" }, { u: 0.38, v: 0.25, color: blink ? "#10b981" : "#064e3b" },
          { u: 0.58, v: 0.25, color: "#38bdf8" }, { u: 0.78, v: 0.25, color: blink2 ? "#10b981" : "#064e3b" }
        ]);
      } else if (u.type === "room" || u.type === "center") {
        const tall = u.type === "center" ? 2.6 : 2.25;
        addBox(faces, u.x, tall * 0.5, u.z, 1.1, tall, 1.05, darkMetal, [
          { u: 0.5, v: 0.18, color: "#38bdf8" },
          { u: 0.5, v: 0.38, color: blink ? "#10b981" : "#064e3b" },
          { u: 0.5, v: 0.58, color: "#38bdf8" },
          { u: 0.5, v: 0.78, color: blink2 ? "#10b981" : "#064e3b" }
        ]);
      } else if (u.type === "quantum") {
        const hoverY = 1.7 + Math.sin(time * 2.2) * 0.18;
        const qPalette = {
          top: "#e4e4e7", front: "#38bdf8", back: "#0284c7",
          left: "#0ea5e9", right: "#7dd3fc", stroke: "#f4f4f5"
        };
        addBox(faces, 0, hoverY, 0, 0.65, 0.65, 0.65, qPalette, null);
      }
    }

    // Project faces & painter's sort (far to near)
    const projectedFaces = [];
    for (const f of faces) {
      const pPts = [];
      let avgZ = 0;
      let valid = true;
      for (const pt of f.pts) {
        const pr = project(pt[0], pt[1], pt[2], w, h);
        if (!pr) { valid = false; break; }
        pPts.push(pr);
        avgZ += pr.z;
      }
      if (!valid) continue;
      projectedFaces.push({
        pPts: pPts,
        avgZ: avgZ / 4,
        color: f.color,
        stroke: f.stroke,
        leds: f.leds
      });
    }

    projectedFaces.sort(function (a, b) { return b.avgZ - a.avgZ; });

    for (const pf of projectedFaces) {
      ctx.beginPath();
      ctx.moveTo(pf.pPts[0].x, pf.pPts[0].y);
      ctx.lineTo(pf.pPts[1].x, pf.pPts[1].y);
      ctx.lineTo(pf.pPts[2].x, pf.pPts[2].y);
      ctx.lineTo(pf.pPts[3].x, pf.pPts[3].y);
      ctx.closePath();
      ctx.fillStyle = pf.color;
      ctx.fill();
      ctx.strokeStyle = pf.stroke;
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Draw crisp LEDs mapped onto the front quad via bilinear interpolation
      if (pf.leds) {
        const p0 = pf.pPts[0]; // bottom-left
        const p1 = pf.pPts[1]; // bottom-right
        const p2 = pf.pPts[2]; // top-right
        const p3 = pf.pPts[3]; // top-left
        for (const led of pf.leds) {
          const u = led.u;
          const v = 1 - led.v;
          const bx = p0.x + (p1.x - p0.x) * u;
          const by = p0.y + (p1.y - p0.y) * u;
          const tx = p3.x + (p2.x - p3.x) * u;
          const ty = p3.y + (p2.y - p3.y) * u;
          const lx = bx + (tx - bx) * v;
          const ly = by + (ty - by) * v;

          ctx.fillStyle = led.color;
          ctx.fillRect(lx - 1.5, ly - 1.5, 3, 3);
        }
      }
    }

    // Periodically spawn ambient data packets from owned units
    if (cachedUnits.length > 0 && Math.random() < 0.08) {
      const u = cachedUnits[Math.floor(Math.random() * cachedUnits.length)];
      spawnPacket(u.x, 0.7, u.z, Math.random() < 0.5 ? "#10b981" : "#38bdf8");
    }

    // Update & render 3D flying data packets
    for (let i = packets.length - 1; i >= 0; i--) {
      const pk = packets[i];
      pk.t += 0.02 * pk.speed;
      if (pk.t >= 1) {
        packets.splice(i, 1);
        continue;
      }
      const ease = pk.t * pk.t * (3 - 2 * pk.t);
      const px = pk.x + (pk.tx - pk.x) * ease;
      const py = pk.y + (pk.ty - pk.y) * ease + Math.sin(pk.t * Math.PI) * 0.9;
      const pz = pk.z + (pk.tz - pk.z) * ease;
      const pr = project(px, py, pz, w, h);
      if (pr) {
        ctx.fillStyle = pk.color;
        ctx.globalAlpha = 1 - pk.t * 0.6;
        ctx.fillRect(pr.x - 2, pr.y - 2, 4, 4);
        ctx.globalAlpha = 1;
      }
    }

    // Floating +$ tap numbers
    ctx.font = '700 13px ui-monospace, "SF Mono", Consolas, monospace';
    ctx.textAlign = "center";
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 0.9;
      ft.life -= 0.022;
      if (ft.life <= 0) {
        floatTexts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = ft.life;
      ctx.fillStyle = "#10b981";
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.globalAlpha = 1;
    }

    animFrame = requestAnimationFrame(renderFrame);
  }

  function bindEvents() {
    function onDown(x, y) {
      isDragging = true;
      autoSpin = false;
      velYaw = 0;
      movedDistance = 0;
      lastX = x;
      lastY = y;
    }

    function onMove(x, y) {
      if (!isDragging) return;
      const dx = x - lastX;
      const dy = y - lastY;
      movedDistance += Math.abs(dx) + Math.abs(dy);
      const stepYaw = dx * 0.014;
      targetYaw += stepYaw;
      velYaw = stepYaw * 0.65;
      targetPitch = Math.max(0.08, Math.min(1.48, targetPitch + dy * 0.01));
      lastX = x;
      lastY = y;
    }

    function onUp(clientX, clientY) {
      if (!isDragging) return;
      isDragging = false;
      // If it was a tap/click (not a drag), trigger manual boost
      if (movedDistance < 8 && callbacks && callbacks.onTap) {
        const rewardText = callbacks.onTap();
        if (rewardText) spawnTapBurst(clientX, clientY, rewardText);
      }
    }

    canvas.addEventListener("mousedown", function (e) {
      e.preventDefault();
      onDown(e.clientX, e.clientY);
    });
    window.addEventListener("mousemove", function (e) { onMove(e.clientX, e.clientY); });
    window.addEventListener("mouseup", function (e) { onUp(e.clientX, e.clientY); });

    canvas.addEventListener("touchstart", function (e) {
      if (e.touches.length === 1) {
        e.preventDefault();
        onDown(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });

    window.addEventListener("touchmove", function (e) {
      if (e.touches.length === 1 && isDragging) {
        e.preventDefault();
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });

    window.addEventListener("touchend", function (e) {
      const t = e.changedTouches[0];
      if (t) onUp(t.clientX, t.clientY);
    });

    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      targetDistance = Math.max(5.5, Math.min(20, targetDistance + e.deltaY * 0.008));
    }, { passive: false });
  }

  function init(canvasId, cbs) {
    canvas = document.getElementById(canvasId);
    callbacks = cbs;
    if (!canvas || !canvas.getContext) return;
    ctx = canvas.getContext("2d");
    bindEvents();
    if (typeof requestAnimationFrame === "function") {
      animFrame = requestAnimationFrame(renderFrame);
    }
  }

  function zoomBy(delta) {
    targetDistance = Math.max(5.5, Math.min(20, targetDistance + delta));
  }

  function resetCamera() {
    targetYaw = 0.68;
    targetPitch = 0.48;
    targetDistance = 11.5;
    autoSpin = true;
  }

  return {
    init: init,
    zoomBy: zoomBy,
    resetCamera: resetCamera
  };
})();
