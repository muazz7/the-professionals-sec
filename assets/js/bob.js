/* The pendulum weight: the TP monogram as a real 3D medal.
   One canvas is shared; it moves into whichever stage is on screen. */
(function () {
  const canvas = document.createElement('canvas');
  canvas.className = 'gl';
  canvas.setAttribute('aria-hidden', 'true');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { renderer = null; }

  // No WebGL: a flat medal that still swings.
  if (!renderer) {
    const flat = document.createElement('div');
    flat.className = 'flat-bob';
    flat.innerHTML = PLogo.svg('#F8F7F4');
    let host = null;
    window.Bob = {
      attach(el) { if (host !== el) { el.appendChild(flat); host = el; } },
      draw(p) {
        flat.style.visibility = p.visible ? 'visible' : 'hidden';
        flat.style.width = flat.style.height = p.r * 2 + 'px';
        flat.style.transform = `translate(${p.x - p.r}px,${p.y - p.r}px) rotate(${-p.angle}rad)`;
      }
    };
    return;
  }

  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const FOV = 22;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 12000);

  /* studio light: soft boxes baked into an environment map */
  (function () {
    const s = new THREE.Scene();
    s.background = new THREE.Color(0x27344a);
    const box = (w, h, x, y, z, v, c) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c || 0xffffff).multiplyScalar(v), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    box(8, 5, -5, 7, 5, 5); box(3, 9, 8, 2, 3, 3.2); box(10, 2, 0, -7, 4, 1.1, 0x38b2ac); box(4, 4, -8, -1, 2, 1.4, 0xdfe8f2); box(6, 6, 0, 2, -8, 1.2);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(s, 0.035).texture;
    pm.dispose();
  })();

  const key = new THREE.DirectionalLight(0xfffaf0, 1.0); key.position.set(-0.5, 0.9, 1); scene.add(key);

  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xfaf6ea, roughness: 0.5, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.72 });
  const navy = new THREE.MeshPhysicalMaterial({ color: 0x050b17, roughness: 0.6, metalness: 0, specularIntensity: 0.35, clearcoat: 0.08, clearcoatRoughness: 0.3, envMapIntensity: 0.2 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xa9b8ca, roughness: 0.2, metalness: 1, envMapIntensity: 1.15 });

  /* geometry, in logo units: centre 0,0, radius 100 */
  const medal = new THREE.Group();
  const circle = new THREE.Shape(); circle.absarc(0, 0, 103, 0, Math.PI * 2, false);
  const body = new THREE.ExtrudeGeometry(circle, { depth: 20, bevelEnabled: true, bevelThickness: 7, bevelSize: 7, bevelSegments: 6, curveSegments: 96 });
  body.translate(0, 0, -10);
  medal.add(new THREE.Mesh(body, navy));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(108, 6.5, 20, 120), steel);
  medal.add(rim);
  const face = new THREE.ExtrudeGeometry(PLogo.toShapes(), { depth: 7, bevelEnabled: true, bevelThickness: 2.4, bevelSize: 1.6, bevelOffset: -1.6, bevelSegments: 4, curveSegments: 72 });
  face.translate(-100, -100, 0); face.scale(0.93, 0.93, 1);
  const front = new THREE.Mesh(face, ivory); front.position.z = 15.5; medal.add(front);
  const back = new THREE.Mesh(face, ivory); back.position.z = -15.5; back.rotation.y = Math.PI; medal.add(back);

  const spin = new THREE.Group(); spin.add(medal);            // turns around the cord
  const hook = new THREE.Mesh(new THREE.TorusGeometry(11, 3.6, 14, 40), steel); hook.position.y = 125;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(9, 12, 10, 28), steel); collar.position.y = 115;
  spin.add(hook, collar);
  const root = new THREE.Group(); root.add(spin); scene.add(root);

  let W = 0, H = 0, host = null, blank = false;
  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (w === W && h === H) return;
    W = w; H = h;
    renderer.setPixelRatio(Math.max(1.5, Math.min(window.devicePixelRatio || 1, 2)));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.z = H / 2 / Math.tan(FOV * Math.PI / 360);
    camera.far = camera.position.z * 3; camera.near = camera.position.z * 0.2;
    camera.updateProjectionMatrix();
  }

  window.Bob = {
    attach(el) { if (host !== el) { host = el; const grab = el.querySelector('.grab'); grab ? el.insertBefore(canvas, grab) : el.appendChild(canvas); } },
    /* p: { x, y (centre, px), r (radius px), angle (cord angle), yaw, tilt, visible } */
    draw(p) {
      size();
      if (!p.visible) { if (!blank) { renderer.clear(); blank = true; } return; }
      blank = false;
      root.position.set(p.x - W / 2, H / 2 - p.y, 0);
      root.rotation.z = p.angle;
      root.scale.setScalar(p.r / 114);
      spin.rotation.y = p.yaw || 0;
      spin.rotation.x = p.tilt || 0;
      renderer.render(scene, camera);
    }
  };
})();
