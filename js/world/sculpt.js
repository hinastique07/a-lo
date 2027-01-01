// Nặn người: cả thân là một tấm da liền bọc quanh bộ xương, không phải các khối ghép lại.
//
// Cách làm giống nặn đất sét. Mỗi món (áo, quần, cánh tay, cái đầu) là một công thức trả lời câu hỏi
// "điểm này còn cách mặt ngoài bao xa". Từ giữa món đồ, bắn tia ra bốn phía, tia chạm mặt ngoài ở đâu thì đặt một điểm ở đó.
// Mỗi điểm nhớ mình đi theo khúc xương nào (nặng bao nhiêu phần), nên xương cử động thì da và vải kéo theo.

const Sculpt = (() => {
  if (!window.THREE) return null;
  const { PI, abs, min, max, sin, cos, exp, hypot, sqrt, asin, atan2 } = Math;
  const clamp = (n, a, b) => max(a, min(b, n)), mix = (a, b, k) => a + (b - a) * k;
  const fade = (a, b, n) => { const k = clamp((n - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }; // 0 khi n ở a, 1 khi n ở b
  const bell = (n, wide) => exp(-((n / wide) ** 2));
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const tint = (c, k) => new THREE.Color(c).multiplyScalar(k);
  const blend = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);

  // ---------- Đất sét: công thức khoảng cách ----------
  const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }; // dính hai cục lại cho mượt
  const carve = (a, b, k) => -join(-a, b, k); // khoét b ra khỏi a
  const rod = (ax, ay, az, bx, by, bz, ra, rb) => {
    const dx = bx - ax, dy = by - ay, dz = bz - az, n = dx * dx + dy * dy + dz * dz;
    return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az, h = clamp((px * dx + py * dy + pz * dz) / n, 0, 1); return sqrt((px - dx * h) ** 2 + (py - dy * h) ** 2 + (pz - dz * h) ** 2) - ra - (rb - ra) * h; };
  };
  const egg = (cx, cy, cz, rx, ry, rz) => (x, y, z) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = sqrt(a * a + b * b + c * c), m = sqrt((a / rx) ** 2 + (b / ry) ** 2 + (c / rz) ** 2);
    return m < 1e-6 ? -min(rx, ry, rz) : (k * (k - 1)) / m;
  };
  // Bảng số theo chiều cao, giữa hai hàng thì uốn cong mượt
  // Tính sẵn 240 mốc rồi tra bảng, vì mỗi người hỏi bảng này hàng trăm ngàn lần
  const curve = (rows) => {
    const lo = rows[0][0], hi = rows.at(-1)[0], many = 240, table = Array.from({ length: many + 1 }, (_, s) => {
      const n = mix(lo, hi, s / many);
      let i = 1;
      while (i < rows.length - 1 && rows[i][0] < n) i++;
      const a = rows[i - 1], b = rows[i], p = rows[i - 2] ?? a, q = rows[i + 1] ?? b, k = clamp((n - a[0]) / (b[0] - a[0]), 0, 1);
      return a.slice(1).map((v, j) => { const w = b[j + 1], m = p[j + 1], o = q[j + 1]; return 0.5 * (2 * v + (w - m) * k + (2 * m - 5 * v + 4 * w - o) * k * k + (3 * v - m - 3 * w + o) * k ** 3); });
    }), out = table[0].slice();
    return (n) => {
      const s = clamp((n - lo) / (hi - lo), 0, 1) * many, i = min(many - 1, s | 0), a = table[i], b = table[i + 1];
      for (let j = 0; j < out.length; j++) out[j] = a[j] + (b[j] - a[j]) * (s - i);
      return out;
    };
  };
  // Từ điểm o đi theo hướng d tới khi chạm mặt ngoài, xa nhất là far
  // from: chỗ đoán trước (lấy theo điểm vừa tìm ở sát bên) để khỏi dò lại từ đầu
  function reach(f, ox, oy, oz, dx, dy, dz, far = 1, from = 0) {
    let r = from;
    if (from && f(ox + dx * r, oy + dy * r, oz + dz * r) > 0) r = 0;
    for (let i = 0; i < 22; i++) {
      const v = f(ox + dx * r, oy + dy * r, oz + dz * r);
      if (v > -0.0003) break;
      if ((r -= v * 0.92) > far) return far;
    }
    return r;
  }
  // Từ ngoài đi vô tới khi chạm
  function touch(f, ox, oy, oz, dx, dy, dz, far = 0.5) {
    let r = 0;
    for (let i = 0; i < 26 && r < far; i++) { const v = f(ox + dx * r, oy + dy * r, oz + dz * r); if (v < 0.0004) break; r += v * 0.9; }
    return r;
  }
  // Mặt ngoài quay về hướng nào: đo ở bốn góc của một hình tứ diện nhỏ xíu
  function slope(f, x, y, z, out, e = 0.002) {
    const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
    return out.set(a - b - c + d, c + d - a - b, b + d - a - c).normalize();
  }

  // ---------- Chất liệu ----------
  // Mỗi điểm có thêm số "bong": 0 là vải, 0.3 là da, 1 là mắt ướt. Một chất liệu dùng chung cho da, tóc, giày, mắt
  function flesh(more = {}) {
    const mat = new THREE.MeshPhongMaterial({ vertexColors: true, specular: "#ffffff", shininess: 30, side: THREE.DoubleSide, ...more });
    mat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float bong; varying float vBong;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvBong = bong;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vBong;")
        .replace("#include <lights_phong_fragment>", "#include <lights_phong_fragment>\nmaterial.specularShininess = mix(7.0, 130.0, vBong * vBong); material.specularStrength = vBong * 0.42;")
        // Nắng lọt qua da: chỗ sáng tối gặp nhau ửng ấm lên. Thêm viền sáng nhẹ quanh người cho nổi khỏi nền
        .replace("#include <opaque_fragment>", `#if NUM_DIR_LIGHTS > 0
        { float turn = dot(normal, directionalLights[0].direction); outgoingLight += diffuseColor.rgb * directionalLights[0].color * vec3(0.32, 0.17, 0.12) * smoothstep(-0.65, 0.1, turn) * (1.0 - smoothstep(0.05, 0.7, turn)) * (0.12 + 0.6 * step(0.2, vBong) * step(vBong, 0.4)); }
        #endif
        outgoingLight += (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse * 0.4) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0) * 0.55;
        #include <opaque_fragment>`);
    };
    return mat;
  }
  const skinMat = flesh();

  // Độ mịn: 1 là người thật để đứng gần, nhỏ hơn thì ít điểm đi (khách ngồi trong xe buýt)
  let grade = 1;
  const less = (n, low = 4) => max(low, Math.round(n * grade));

  // ---------- Khay gom điểm ----------
  // weigh(x, y, z) trả về [[xương, nặng], ...]. Mọi thứ của một người gom vô một khay thì máy chỉ phải vẽ một lần
  function tray(weigh) {
    const pos = [], nor = [], col = [], bong = [], uv = [], si = [], sw = [], index = [], tone = new THREE.Color();
    const put = (x, y, z, n, color, shine, u = 0, v = 0, bone) => {
      pos.push(x, y, z), nor.push(n.x, n.y, n.z), col.push(color.r, color.g, color.b), bong.push(shine), uv.push(u, v);
      const list = bone !== undefined ? [[bone, 1]] : weigh(x, y, z);
      let sum = 0;
      list.sort((a, b) => b[1] - a[1]);
      for (let i = 0; i < 4; i++) sum += list[i]?.[1] ?? 0;
      for (let i = 0; i < 4; i++) si.push(list[i]?.[0] ?? 0), sw.push((list[i]?.[1] ?? 0) / sum);
      return pos.length / 3 - 1;
    };
    return {
      put, get size() { return pos.length / 3; },
      // Lưới hàng x cột đã có điểm, nối thành mặt
      weave(first, rows, cols, loop = false) {
        for (let r = 0; r < rows - 1; r++) for (let c = 0; c < (loop ? cols : cols - 1); c++) {
          const a = first + r * cols + c, b = first + r * cols + ((c + 1) % cols), d = a + cols, e = b + cols;
          index.push(a, d, b, b, d, e);
        }
      },
      point: (i) => V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]),
      // Tính lại hướng của các điểm trên một tấm lưới theo hình thật của nó, hướng cũ chỉ để biết bên nào là ngoài
      smooth(first, rows, cols, loop = false) {
        const at = (r, c) => (first + clamp(r, 0, rows - 1) * cols + (loop ? (c + cols) % cols : clamp(c, 0, cols - 1))) * 3, u = V(), v = V(), n = V(), old = V();
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const [a, b, d, e, i] = [at(r, c + 1), at(r, c - 1), at(r + 1, c), at(r - 1, c), at(r, c)];
          u.set(pos[a] - pos[b], pos[a + 1] - pos[b + 1], pos[a + 2] - pos[b + 2]), v.set(pos[d] - pos[e], pos[d + 1] - pos[e + 1], pos[d + 2] - pos[e + 2]);
          n.crossVectors(u, v);
          if (n.lengthSq() < 1e-14) continue;
          n.normalize(), old.set(nor[i], nor[i + 1], nor[i + 2]);
          if (n.dot(old) < 0) n.negate();
          [nor[i], nor[i + 1], nor[i + 2]] = [n.x, n.y, n.z];
        }
      },
      // Khối có sẵn của three.js. color: màu, hoặc hàm (x, y, z) trả về màu
      add(shape, color, matrix, shine = 0, bone) {
        const g = matrix ? shape.clone().applyMatrix4(matrix) : shape, p = g.attributes.position, n = g.attributes.normal, first = pos.length / 3, q = V();
        if (typeof color !== "function") tone.set(color);
        for (let i = 0; i < p.count; i++) put(p.getX(i), p.getY(i), p.getZ(i), q.fromBufferAttribute(n, i), typeof color === "function" ? color(p.getX(i), p.getY(i), p.getZ(i)) : tone, shine, 0, 0, bone);
        if (g.index) for (const i of g.index.array) index.push(first + i);
        else for (let i = 0; i < p.count; i++) index.push(first + i);
      },
      // Sợi dẹt chạy qua các điểm: lọn tóc, dây, lông mày, ngón tay. wide(k), thick(k): nửa bề ngang, nửa bề dày. up(k): hướng dày
      strand(pts, wide, thick, up, color, shine = 0, bone, { rows = 9, sides = 6 } = {}) {
        (rows = less(rows, 5)), (sides = less(sides, 4));
        const path = new THREE.CatmullRomCurve3(pts), first = pos.length / 3, t = V(), a = V(), b = V(), n = V(), c = V();
        for (let r = 0; r < rows; r++) {
          const k = r / (rows - 1);
          path.getPoint(k, c), path.getTangent(k, t);
          b.copy(up(k, c)).addScaledVector(t, -t.dot(b));
          b.normalize(), a.crossVectors(t, b);
          const w = max(0.0004, wide(k)), h = max(0.0004, thick(k));
          for (let s = 0; s < sides; s++) {
            const q = (s / sides) * PI * 2, x = cos(q), y = sin(q);
            n.set(0, 0, 0).addScaledVector(a, x / w).addScaledVector(b, y / h).normalize();
            put(c.x + a.x * x * w + b.x * y * h, c.y + a.y * x * w + b.y * y * h, c.z + a.z * x * w + b.z * y * h, n, typeof color === "function" ? color(k, y, x) : tone.set(color), shine, 0, 0, bone);
          }
        }
        this.weave(first, rows, sides, true);
      },
      // Xong thì gói lại thành mấy dãy số, để thợ phụ (nan.js) gửi qua cho luồng chính
      pack() {
        // Mặt nào quay ngược so với hướng của điểm thì lật lại, không thì ánh sáng bị ngược
        for (let i = 0; i < index.length; i += 3) {
          const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
          const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
          const side = (uy * vz - uz * vy) * (nor[a] + nor[b] + nor[c]) + (uz * vx - ux * vz) * (nor[a + 1] + nor[b + 1] + nor[c + 1]) + (ux * vy - uy * vx) * (nor[a + 2] + nor[b + 2] + nor[c + 2]);
          if (side < 0) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
        }
        const out = { skinIndex: [new Uint16Array(si), 4], index: new Uint32Array(index) };
        for (const [k, list, n] of [["position", pos, 3], ["normal", nor, 3], ["color", col, 3], ["bong", bong, 1], ["uv", uv, 2], ["skinWeight", sw, 4]]) out[k] = [new Float32Array(list), n];
        return out;
      },
    };
  }
  function shape({ index, ...lists }) {
    const g = new THREE.BufferGeometry().setIndex(new THREE.BufferAttribute(index, 1));
    for (const [k, [list, n]] of Object.entries(lists)) g.setAttribute(k, new THREE.BufferAttribute(list, n));
    return g;
  }
  // packs: [bản mịn để nhìn gần, bản gọn để nhìn xa (có khi không có)]
  function skin([fine, plain], mat) {
    const m = new THREE.SkinnedMesh(shape(fine), mat);
    m.castShadow = m.receiveShadow = true;
    if (plain) m.userData.far = [m.geometry, shape(plain)];
    return m;
  }

  // ---------- Bộ đồ nghề nặn mặt ngoài của một công thức ----------
  // rings: danh sách [tâm, trục ngang, trục dọc, ...]. Mỗi vòng bắn tia quanh tâm. look(p, n, i, j) trả về [màu, bóng, u, v]
  function wrap(out, f, rings, sides, look, { loop = true, far = 0.4, from = 0, turn = PI * 2, puff = 0, limit } = {}) {
    sides = less(sides, 8);
    const first = out.size, n = V(), p = V(), cols = loop ? sides : sides + 1, last = [];
    let used = 0;
    rings.forEach((ring, i) => {
      if (grade < 1 && i % 2 && i > 3 && i < rings.length - 3) return; // bớt nửa số vòng, chừa mấy vòng ở mép
      used++;
      const [c, a, b, lift = V(), grow = 0] = ring;
      for (let j = 0; j < cols; j++) {
        const q = from + (j / sides) * turn, x = cos(q), y = sin(q);
        const d = p.set(0, 0, 0).addScaledVector(a, x).addScaledVector(b, y).add(lift).normalize(), [dx, dy, dz] = [d.x, d.y, d.z];
        const hit = (last[j] = reach(f, c.x, c.y, c.z, dx, dy, dz, limit ? limit(c, d) : far, last[j] ? last[j] * 0.86 : 0)), r = max(0, hit + puff + grow);
        p.set(c.x + dx * r, c.y + dy * r, c.z + dz * r);
        slope(f, p.x, p.y, p.z, n);
        const [color, shine = 0, u = 0, v = 0, bone] = look(p, n, i, j, q);
        out.put(p.x, p.y, p.z, n, color, shine, u, v, bone);
      }
    });
    out.weave(first, used, cols, loop);
  }

  return { PI, clamp, mix, fade, bell, V, tint, blend, join, carve, rod, egg, curve, reach, touch, slope, flesh, skinMat, tray, shape, skin, wrap, less, set grade(n) { grade = n; } };
})();
