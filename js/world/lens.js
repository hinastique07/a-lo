// Ống kính: hậu kỳ cho mỗi khung hình 3D, giống chỉnh ảnh sau khi chụp.
// 1. Chụp ảnh soi gương cho nước và đường ướt (nếu có).  2. Chụp cảnh kèm độ sâu.  3. Tối các góc kẹt.
// 4. Quầng sáng quanh đèn, tia nắng.  5. Chỉnh màu, tối viền.

function makeLens(renderer) {
  const picture = (extra) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, ...extra });
  const shot = picture({ depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) });
  const corners = [picture(), picture()];
  const soft = [4, 8, 16].map(() => [picture(), picture()]);
  const shafts = [picture(), picture()], streaks = picture();

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const vertexShader = "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const pass = (uniforms, fragmentShader) =>
    new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), vertexShader, fragmentShader: "varying vec2 at;\n" + fragmentShader, depthTest: false, depthWrite: false });
  function draw(mat, target) {
    quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(quad, camera);
  }

  // Góc kẹt: hỏi 14 điểm xung quanh, càng nhiều điểm che thì chỗ này càng tối
  const cornerPass = pass(
    { depth: shot.depthTexture, unproject: new THREE.Matrix4(), px: new THREE.Vector2(), zoom: 1, aspect: 1 },
    `uniform sampler2D depth; uniform mat4 unproject; uniform vec2 px; uniform float zoom, aspect;
    // Ép về đúng giữa điểm ảnh. Rơi ngay ranh giới thì máy làm tròn lung tung, tường phẳng cũng nổi sọc
    vec3 spot(vec2 p) { p = (floor(p / px + 0.001) + 0.5) * px; vec4 v = unproject * vec4(p * 2.0 - 1.0, texture2D(depth, p).x * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
    void main() {
      vec3 p = spot(at);
      float far = -p.z;
      if (far > 45.0) { gl_FragColor = vec4(1.0, 1.0, step(0.99999, texture2D(depth, at).x), 1.0); return; } // ô thứ ba: chỗ này có phải trời không
      vec3 r = spot(at + vec2(px.x, 0.0)) - p, l = p - spot(at - vec2(px.x, 0.0));
      vec3 u = spot(at + vec2(0.0, px.y)) - p, d = p - spot(at - vec2(0.0, px.y));
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
      // Xoay theo ô 4×4 rồi làm mịn đúng 4×4, nên các hướng bù nhau vừa khít. Xoay ngẫu nhiên thì để lại sọc mờ ngang màn hình
      vec2 cell = mod(floor(gl_FragCoord.xy), 4.0);
      float turn = (mod(cell.x * 5.0 + cell.y * 9.0 + floor(cell.y * 0.5) * 2.0, 16.0) + cell.x * 0.25) / 16.0 * 6.2831;
      float reach = 0.75, sum = 0.0;
      float size = min(0.26, reach * zoom / far * 0.5);
      for (int i = 0; i < 14; i++) {
        float k = (float(i) + 0.5) / 14.0, a = turn + float(i) * 2.39996;
        vec3 v = spot(at + vec2(cos(a) / aspect, sin(a)) * size * k) - p;
        float len = dot(v, v);
        sum += max(0.0, dot(v, n) - 0.004 * far - 0.008) / (len + 0.015) * step(len, reach * reach * 1.6);
      }
      gl_FragColor = vec4(clamp(1.0 - sum * 0.135, 0.0, 1.0), clamp(far / 45.0, 0.0, 1.0), 0.0, 1.0);
    }`
  );
  // Làm mịn phần góc kẹt, không lem qua vật ở xa gần khác nhau
  const smoothPass = pass(
    { map: null, px: new THREE.Vector2() },
    `uniform sampler2D map; uniform vec2 px;
    void main() {
      vec2 me = texture2D(map, at).xy;
      float sum = 0.0, weight = 0.0;
      for (int x = -2; x < 2; x++) for (int y = -2; y < 2; y++) {
        vec2 it = texture2D(map, at + vec2(float(x), float(y)) * px).xy;
        float w = exp(-abs(it.y - me.y) * 160.0);
        sum += it.x * w; weight += w;
      }
      gl_FragColor = vec4(sum / weight, me.y, 0.0, 1.0);
    }`
  );
  const blurPass = pass(
    { map: null, dir: new THREE.Vector2() },
    `uniform sampler2D map; uniform vec2 dir;
    void main() {
      vec3 c = texture2D(map, at).rgb * 0.227;
      c += (texture2D(map, at + dir * 1.385).rgb + texture2D(map, at - dir * 1.385).rgb) * 0.316;
      c += (texture2D(map, at + dir * 3.231).rgb + texture2D(map, at - dir * 3.231).rgb) * 0.0703;
      gl_FragColor = vec4(min(c, vec3(24.0)), 1.0);
    }`
  );
  // Luồng nắng có khối: đi từ mắt ra tới vật, dừng mười sáu lần, mỗi lần hỏi bóng nắng xem chỗ đó có nắng lọt tới không.
  // Nhà, mái che, tán cây chắn bớt thì nắng thành từng vệt xiên. Nhìn ngược nắng thì sáng hơn, sát đất thì bụi dày hơn
  const shaftPass = pass(
    { depth: shot.depthTexture, unproject: new THREE.Matrix4(), toWorld: new THREE.Matrix4(), shade: null, toShade: new THREE.Matrix4(), sun: new THREE.Vector3() },
    `#include <packing>
    uniform sampler2D depth, shade; uniform mat4 unproject, toWorld, toShade; uniform vec3 sun;
    void main() {
      vec4 v = unproject * vec4(vec3(at, texture2D(depth, at).x) * 2.0 - 1.0, 1.0);
      vec3 eye = toWorld[3].xyz, way = mat3(toWorld) * (v.xyz / v.w);
      float whole = length(way), len = min(whole, 42.0);
      way /= whole;
      vec2 cell = mod(floor(gl_FragCoord.xy), 4.0);
      float sum = 0.0, lag = (mod(cell.x * 5.0 + cell.y * 9.0 + floor(cell.y * 0.5) * 2.0, 16.0) + 0.5) / 16.0;
      for (int i = 0; i < 16; i++) {
        vec3 p = eye + way * len * (float(i) + lag) / 16.0, s = (toShade * vec4(p, 1.0)).xyz;
        vec2 out2 = abs(s.xy - 0.5);
        float lit = max(out2.x, out2.y) > 0.5 || s.z > 1.0 ? 0.6 : step(s.z - 0.0012, unpackRGBAToDepth(texture2D(shade, s.xy)));
        sum += lit * exp(-max(p.y, 0.0) * 0.1);
      }
      float face = dot(way, sun), halo = 0.16 + 0.84 * pow(max(face * 0.5 + 0.5, 0.0), 7.0);
      gl_FragColor = vec4(sum / 16.0 * len / 42.0 * halo, clamp(-v.z / v.w / 45.0, 0.0, 1.0), 0.0, 1.0);
    }`
  );
  // Vệt lóe ngang của bóng đèn ban đêm, như quay bằng ống kính phim. Tính trên tấm nhỏ cho nhẹ
  const streakPass = pass(
    { map: soft[1][0].texture },
    `uniform sampler2D map;
    void main() {
      vec3 streak = vec3(0.0);
      for (int i = -7; i <= 7; i++) { float q = float(i); streak += max(texture2D(map, at + vec2(q * 0.013, 0.0)).rgb - 1.3, 0.0) * (1.0 - abs(q) / 8.0); }
      gl_FragColor = vec4(streak / (1.0 + streak) * vec3(0.75, 0.85, 1.15), 1.0);
    }`
  );
  const finalPass = pass(
    {
      map: shot.texture, depth: shot.depthTexture, corner: corners[1].texture, a: soft[0][0].texture, b: soft[1][0].texture, c: soft[2][0].texture, px: new THREE.Vector2(),
      exposure: 1, bloom: 0.5, tint: new THREE.Color(1, 1, 1), rich: 1.08, blur: 0, sharp: 0.015, dark: 0, time: 0, useCorner: 1, shaft: shafts[1].texture, streaks: streaks.texture, sunlight: new THREE.Color(0, 0, 0),
      split: 0.5, flare: 0, // split: vùng tối ngả lạnh, vùng sáng ngả ấm tới đâu. flare: vệt lóe ngang của bóng đèn ban đêm
      toWorld: new THREE.Matrix4(), view: new THREE.Vector2(), low: new THREE.Color(), mid: new THREE.Color(), top: new THREE.Color(), glow: new THREE.Color(), fog: new THREE.Color(), sun: new THREE.Vector3(), fogAt: new THREE.Vector2(10, 100),
    },
    `uniform sampler2D map, depth, corner, a, b, c, shaft, streaks; uniform float exposure, bloom, rich, blur, sharp, dark, time, useCorner, split, flare;
    uniform vec3 tint, sunlight, low, mid, top, glow, fog, sun; uniform vec2 px, view, fogAt; uniform mat4 toWorld;
    vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    void main() {
      vec3 color = texture2D(map, at).rgb;
      // Nét hơn một chút: kéo điểm này xa khỏi bốn điểm bên cạnh, nhưng không vượt quá điểm sáng nhất và tối nhất trong đám
      if (useCorner > 0.0) {
        vec3 n = texture2D(map, at + vec2(0.0, px.y)).rgb, s = texture2D(map, at - vec2(0.0, px.y)).rgb, e = texture2D(map, at + vec2(px.x, 0.0)).rgb, w = texture2D(map, at - vec2(px.x, 0.0)).rgb;
        color = clamp(color + (color - (n + s + e + w) * 0.25) * 0.55, min(color, min(min(n, s), min(e, w))), max(color, max(max(n, s), max(e, w))));
      }
      vec2 k = texture2D(corner, at).xy;
      float shade = mix(1.0, mix(k.x, 1.0, smoothstep(0.35, 1.0, k.y)), useCorner);
      color *= mix(vec3(0.2, 0.2, 0.3), vec3(1.0), shade); // góc kẹt ngả xanh lạnh chứ không đen kịt
      // Vật ở xa chìm vào đúng màu trời ở hướng đó, không phải một màu sương chung: phía mặt trời thì vàng rực, phía kia thì xanh
      float d = texture2D(depth, at).x;
      if (d < 0.99999) {
        float far = 17.0 / (170.05 - (d * 2.0 - 1.0) * 169.95), f = smoothstep(fogAt.x, fogAt.y, far);
        vec3 way = normalize(mat3(toWorld) * vec3((at * 2.0 - 1.0) * view, -1.0));
        float h = max(way.y, 0.0) * 0.75, near = max(dot(way, sun), 0.0);
        vec3 air = mix(mix(low, mid, smoothstep(0.0, 0.3, h)), top, smoothstep(0.1, 0.8, h)) + glow * (pow(near, 7.0) * 0.16 + pow(near, 90.0) * 0.35);
        color *= mix(vec3(1.0), mix(air, fog, 0.25) / max(fog, 0.02), f); // nhân chứ không cộng, để lòng hầm đen vẫn đen
      }
      vec3 near = texture2D(a, at).rgb;
      color = mix(color, near, blur * smoothstep(sharp, sharp + 0.045, k.y));
      vec3 light = max(near - 0.95, 0.0) * 0.5 + max(texture2D(b, at).rgb - 0.8, 0.0) * 0.7 + max(texture2D(c, at).rgb - 0.6, 0.0) * 0.8;
      light /= 1.0 + light * 1.5; // tường trắng gặp nắng gắt thì lóa vừa thôi, không cháy trắng cả mảng
      if (flare * useCorner > 0.0) light += texture2D(streaks, at).rgb * flare;
      color = (color + light * bloom + sunlight * texture2D(shaft, at).r) * tint * exposure;
      vec2 edge = at - 0.5;
      color *= 1.0 - dot(edge, edge) * (0.42 + dark * 1.7);
      float peak = max(color.r, max(color.g, color.b));
      color = mix(color, vec3(peak), smoothstep(0.9, 5.0, peak) * 0.55); // sáng quá thì ngả về trắng, khỏi cháy thành viền vàng viền đỏ
      color = film(color);
      float gray = dot(color, vec3(0.2126, 0.7152, 0.0722));
      color = mix(vec3(gray), color, rich - dark * 0.45);
      color *= mix(vec3(1.0), mix(vec3(0.86, 0.97, 1.16), vec3(1.05, 1.0, 0.93), smoothstep(0.02, 0.5, gray)), split);
      color = mix(color * 12.92, 1.055 * pow(max(color, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, color));
      float noise = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      gl_FragColor = vec4(color + noise * 0.009, 1.0);
    }`
  );

  // Gương phẳng: đặt máy quay lộn ngược dưới mặt nước rồi chụp. Mặt nước với đường ướt lấy ảnh này ra soi
  const twin = picture({ depthBuffer: true }), ghost = new THREE.PerspectiveCamera(), flip = new THREE.Matrix4(), cutPlane = new THREE.Plane(), edge = new THREE.Vector4(), far = new THREE.Vector4();
  function reflectScene(scene, eye, level) {
    // Lật máy quay qua mặt phẳng y = level
    flip.set(1, 0, 0, 0, 0, -1, 0, 2 * level, 0, 0, 1, 0, 0, 0, 0, 1);
    eye.updateMatrixWorld();
    ghost.position.setFromMatrixPosition(eye.matrixWorld).applyMatrix4(flip);
    const look = new THREE.Vector3(0, 0, -1).transformDirection(eye.matrixWorld), up = new THREE.Vector3(0, 1, 0).transformDirection(eye.matrixWorld);
    look.y *= -1, up.y *= -1;
    ghost.up.copy(up);
    ghost.lookAt(look.add(ghost.position));
    ghost.updateMatrixWorld();
    ghost.projectionMatrix.copy(eye.projectionMatrix);
    lens.mirror.matrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(ghost.projectionMatrix).multiply(ghost.matrixWorldInverse);
    // Dời mặt cắt gần của máy quay trùng mặt nước, để đồ nằm dưới nước khỏi lọt vào ảnh
    cutPlane.set(new THREE.Vector3(0, 1, 0), -level + 0.02).applyMatrix4(ghost.matrixWorldInverse);
    edge.set(cutPlane.normal.x, cutPlane.normal.y, cutPlane.normal.z, cutPlane.constant);
    const p = ghost.projectionMatrix.elements;
    far.set((Math.sign(edge.x) + p[8]) / p[0], (Math.sign(edge.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    edge.multiplyScalar(2 / edge.dot(far));
    p[2] = edge.x, p[6] = edge.y, p[10] = edge.z + 1, p[14] = edge.w;
    ghost.projectionMatrixInverse.copy(ghost.projectionMatrix).invert();
    lens.mirror.map.value = Scenery.NOTHING; // không được vừa vẽ vào ảnh vừa đọc chính ảnh đó
    renderer.setRenderTarget(twin);
    renderer.render(scene, ghost);
    lens.mirror.map.value = twin.texture;
  }

  const calm = ([rough, done]) => {
    smoothPass.uniforms.map.value = rough.texture;
    smoothPass.uniforms.px.value.set(1 / rough.width, 1 / rough.height);
    draw(smoothPass, done);
  };
  const look = finalPass.uniforms;
  let shotOf = null; // ảnh soi gương đang giữ là của mặt gương cao bao nhiêu
  const lens = {
    look,
    corners: true, // máy yếu thì tắt
    mirror: Scenery.MIRROR, // level: độ cao mặt gương, null là không soi
    sunColor: new THREE.Color(0, 0, 0), shadow: null, // tia nắng mạnh cỡ nào, và tấm bóng nắng để biết chỗ nào có nắng
    size(w, h) {
      shotOf = null;
      shot.setSize(w, h);
      corners.forEach((t) => t.setSize(w >> 1, h >> 1));
      soft.forEach((pair, i) => pair.forEach((t) => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2)))));
      const [sw, sh] = [Math.max(2, Math.round(w / 3)), Math.max(2, Math.round(h / 3))];
      shafts.forEach((t) => t.setSize(sw, sh)), streaks.setSize(sw, sh);
      twin.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
      look.px.value.set(1 / w, 1 / h);
      cornerPass.uniforms.px.value.set(1 / w, 1 / h);
      cornerPass.uniforms.aspect.value = w / h;
    },
    // rich = false: bỏ khử răng cưa và góc kẹt cho máy yếu
    rich(on) {
      if (lens.corners === on) return;
      lens.corners = on;
      shot.samples = on ? 4 : 0;
      shot.dispose();
    },
    shot,
    render(scene, eye, target = null) {
      // Chụp gương tốn gần bằng vẽ cả cảnh, nên hai khung hình mới chụp lại một lần
      const { level } = lens.mirror;
      scene.updateMatrixWorld(), (scene.matrixWorldAutoUpdate = false); // tính vị trí mọi món đúng một lần cho cả mấy lượt chụp
      if (level !== null && level !== shotOf) reflectScene(scene, eye, level), (shotOf = level);
      else shotOf = null;
      renderer.setRenderTarget(shot);
      renderer.render(scene, eye);
      if (lens.corners) {
        cornerPass.uniforms.unproject.value.copy(eye.projectionMatrixInverse);
        cornerPass.uniforms.zoom.value = eye.projectionMatrix.elements[5];
        draw(cornerPass, corners[0]);
        calm(corners);
      }
      look.toWorld.value.copy(eye.matrixWorld);
      look.view.value.set(eye.projectionMatrixInverse.elements[0], eye.projectionMatrixInverse.elements[5]);
      if (scene.fog) look.fog.value.copy(scene.fog.color), look.fogAt.value.set(scene.fog.near, scene.fog.far);
      const beam = lens.corners && lens.shadow?.map && lens.sunColor.r > 0.01;
      look.sunlight.value.copy(lens.sunColor).multiplyScalar(beam ? 1 : 0);
      if (beam) {
        const u = shaftPass.uniforms;
        u.unproject.value.copy(eye.projectionMatrixInverse), u.toWorld.value.copy(eye.matrixWorld);
        u.toShade.value.copy(lens.shadow.matrix), (u.shade.value = lens.shadow.map.texture), u.sun.value.copy(look.sun.value);
        draw(shaftPass, shafts[0]);
        calm(shafts);
      }
      look.useCorner.value = lens.corners ? 1 : 0;
      let from = shot.texture;
      for (const [one, two] of soft) {
        const { map, dir } = blurPass.uniforms;
        map.value = from;
        dir.value.set(1 / one.width, 0);
        draw(blurPass, two);
        map.value = two.texture;
        dir.value.set(0, 1 / one.height);
        draw(blurPass, one);
        from = one.texture;
      }
      if (lens.corners && look.flare.value) draw(streakPass, streaks);
      draw(finalPass, target);
      renderer.setRenderTarget(null);
    },
  };
  return lens;
}
