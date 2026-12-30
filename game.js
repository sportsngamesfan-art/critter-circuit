async function Fc() {
  const macRender=/(Macintosh|Mac OS X)/.test(navigator.userAgent)
  const compatibility=new URLSearchParams(location.search).has('safe')

  let Q = new HE(),
    A = new XI(52, 1, 0.055, 1300),
    I = new $D({
      canvas: GI("view"),
      antialias: !0,
      powerPreference: "high-performance",
    }),
    g = localStorage.quality==="0" || new URLSearchParams(location.search).has("low");
  ((I.shadowMap.enabled = !g),
    (I.shadowMap.type = RQ),
    (I.toneMapping = Ci),
    (I.toneMappingExposure = 1.23));
  let scaleFactor=1
  function qualityPreset(){
    const quality=Number(localStorage.quality??(g?0:2))
    if(compatibility)return 1
    return Number.isInteger(quality)&&quality>=0&&quality<=3?quality:2
  }
  function C() {
    ((A.aspect = innerWidth / innerHeight),
      A.updateProjectionMatrix(),
      I.setPixelRatio(DQ(devicePixelRatio,[.68,.9,1.15,1.5][qualityPreset()]*(compatibility?.8:macRender&&qualityPreset()!==3?.92:1))*scaleFactor),
      I.setSize(innerWidth, innerHeight, !1));
  }
  ((onresize = C), C());
  let B = new Cs(new cB().setURLModifier((IA) => window.bundled?.[IA] || IA)),
    [E, i, o, s] = await Promise.all([
      ...["world", "kart", "miso"].map((IA) =>
        B.loadAsync("assets/" + IA + ".glb"),
      ),
      fetch(window.bundled?.["assets/road.json"] || "assets/road.json").then(
        (IA) => IA.json(),
      ),
      iQ.init(),
    ]),
    t = s.map((IA) => new sC(...IA)),
    e = t.length,
    h = (IA) => t[((IA % e) + e) % e],
    S = (IA) => {
      let QA = h(stage?Math.min(e-1,IA+2):IA+2)
        .clone()
        .sub(h(stage?Math.max(0,IA-2):IA-2));
      return cc(QA.x, QA.z);
    },
    a = new Ui();
  a.scale.setScalar(850);
  let K = a.material.uniforms;
  ((K.turbidity.value = 4),
    (K.rayleigh.value = 1.6),
    (K.mieCoefficient.value = 0.004),
    K.sunPosition.value.set(40, 16, -28).normalize(),
    Q.add(a));
  let w = new Float32Array(8192 * 4);
  for (let IA = 0; IA < 64; IA++)
    for (let QA = 0; QA < 128; QA++) {
      let SA = IA / 63,
        c = 4 * Math.exp(-((QA - 48) ** 2 + (IA - 45) ** 2) / 45);
      w.set(
        [
          0.28 + 0.4 * SA + c,
          0.31 + 0.5 * SA + c * 0.8,
          0.21 + 0.84 * SA + c * 0.6,
          1,
        ],
        4 * (128 * IA + QA),
      );
    }
  let M = new zC(w, 128, 64, pg, Eg);
  ((M.mapping = pQ),
    (M.needsUpdate = !0),
    g || (Q.environment = M),
    (Q.environmentIntensity = 0.36),
    (Q.fog = new qE(13361122, 0.0055)));
  let F = new lQ(16769709, 2.15);
  ((F.castShadow = !0),
    F.shadow.mapSize.set(1024, 1024),
    Object.assign(F.shadow.camera, {
      top: 24,
      right: 24,
      left: -24,
      bottom: -24,
      near: 1,
      far: 130,
    }),
    (F.shadow.normalBias = 0.048),
    (F.shadow.bias = -48e-5),
    Q.add(F, F.target, new _E(16775404, 11840132, 1.05), E.scene));
  let l = new iQ.World({ x: 0, y: -24, z: 0 });
  ((l.timestep = 1 / 60), E.scene.updateMatrixWorld(!0));
  let r = 0;
  if (
    (E.scene.traverse((IA) => {
      if (
        IA.isMesh &&
        ((IA.receiveShadow = !0),
        (IA.castShadow = !/terrain|road/i.test(IA.name)),
        /^(terrain|road)/i.test(IA.name))
      ) {
        let QA = IA.geometry.clone().applyMatrix4(IA.matrixWorld),
          SA = QA.attributes.position,
          c = new Float32Array(SA.count * 3);
        for (let U = 0; U < SA.count; U++)
          new sC().fromBufferAttribute(SA, U).toArray(c, U * 3);
        (l.createCollider(
          iQ.ColliderDesc.trimesh(
            c,
            QA.index
              ? new Uint32Array(QA.index.array)
              : Uint32Array.from({ length: SA.count }, (U, u) => u),
          ),
        ),
          r++,
          QA.dispose());
      }
    }),
    !r)
  )
    throw Error("Missing ground");
  l.step();
  let J = (IA, QA, SA) => {
      let c = l.castRay(
        new iQ.Ray({ x: IA, y: SA + 15, z: QA }, { x: 0, y: -1, z: 0 }),
        80,
        !0,
        iQ.QueryFilterFlags.ONLY_FIXED,
      );
      return c ? SA + 15 - c.timeOfImpact : SA - 10;
    },
    G = new lg(),
    y = new lg();
  (G.add(y),
    y.add(i.scene, o.scene),
    o.scene.position.set(0, 0.83, 0.24),
    Q.add(G));
  const trim=(await B.loadAsync("assets/trim.glb")).scene;i.scene.add(trim)
  let N = [],
    q = [];
  (y.traverse((IA) => {
    (/^wheel_[FR][LR]$/i.test(IA.name) && N.push(IA),
      IA.isMesh && ((IA.castShadow = !0), (IA.receiveShadow = !0)));
  }),
    i.scene.traverse((IA) => {
      let QA = IA.material?.color;
      QA &&
        /cranberry/i.test(IA.material.name) &&
        !q.includes(QA) &&
        ((IA.material.map = null),
        (IA.material.metalness = 0.23),
        QA.set(12530981),
        q.push(QA));
    }));
  let L = new gi(o.scene);
  o.animations.length && L.clipAction(o.animations[0]).play();
  let f = [0, 1, 2].map((IA, QA) => {
    let SA = gs(G);
    return (
      Q.add(SA),
      SA.traverse((c) => {
        q.includes(c.material?.color) &&
          ((c.material = c.material.clone()),
          c.material.color.set([2657685, 13209633, 5462424][QA]));
      }),
      SA
    );
  });
  for (let IA of ["#bf3525", "#257b75", "#e4a526", "#544780"]) {
    let QA = document.createElement("button");
    ((QA.style.background = IA),
      (QA.title = "Paint " + IA),
      (QA.onclick = () => {
        (q.forEach((SA) => SA.set(IA)), (localStorage.paint = IA));
      }),
      GI("chips").append(QA));
  }
  localStorage.paint && q.forEach((IA) => IA.set(localStorage.paint));
  /*include chassis*/
  let H = [];
  for (let IA of [...E.scene.children])
    /Evergreen|Wildflower|Meadow/.test(IA.name) &&
      IA.traverse((QA) => {
        if (!QA.isMesh) return;
        let SA = QA.geometry,
          c = SA.index?.array,
          U = SA.attributes.position,
          u = new Map();
        for (let BA = 0; BA < (c?.length || U.count); BA += 3) {
          let AA = c ? c[BA] : BA,
            tA =
              Math.floor(U.getX(AA) / 48) + 100 * Math.floor(U.getZ(AA) / 48);
          (u.has(tA) || u.set(tA, []),
            u.get(tA).push(AA, c ? c[BA + 1] : BA + 1, c ? c[BA + 2] : BA + 2));
        }
        for (let BA of u.values()) {
          let AA = new Ig();
          ((AA.attributes = { ...SA.attributes }), AA.setIndex(BA));
          let tA = new Kg(),
            UA = new sC();
          for (let z of BA) tA.expandByPoint(UA.fromBufferAttribute(U, z));
          AA.boundingSphere = tA.getBoundingSphere(new Sg());
          let V = new WI(AA, QA.material);
          (V.applyMatrix4(QA.matrixWorld),
            (V.castShadow = !0),
            (V.receiveShadow = !0),
            Q.add(V),
            H.push(V));
        }
        QA.visible = !1;
      });
  let m = "menu",
    v = !1,
    gA = !1,
    b = 0,
    CA = 0,
    _ = 0,
    EA = 0,
    MA = 0,
    lA = 0,
    vA = 0,
    j = 0,
    nA = !1,
    YA = 1,
    xA = [0, Math.floor(e * 0.5)],
    cA = [0, 0, 0],
    jA = new sC(),
    LI = new sC(),
    TA = 0,
    eI = (IA) =>
      Math.floor(IA / 60) + ":" + (IA % 60).toFixed(2).padStart(5, "0");
  function SI(IA) {
    if(IA!=="hud")boosting=false;nextStream=-1;((m = IA), (v = IA === "hud"));
    for (let QA of ["menu", "garage", "pause", "hud"])
      GI(QA).hidden = QA !== IA;
    ((GI("shade").hidden = v),
      (GI("help").hidden = IA === "garage"),
      aE.clear(),
      wE && (wE.gain.value = Th.gain.value = Oh.gain.value = 0),
      (Io.volume = v ? 0.19 : 0.28),
      (GI("pb").textContent = localStorage.record
        ? "Best lap   " + eI(+localStorage.record)
        : ""));
  }
  function $A(IA) {
    lastPose=null;P.setRotation({x:0,y:0,z:0,w:1},true);P.setAngvel(new sC(),true);
    ((CA = (IA + e) % e), (b = S(CA)));
    let QA = h(CA).clone();
    ((QA.y = J(QA.x, QA.z, QA.y) + 0.35),
      P.setTranslation(QA, !0),
      P.setLinvel(new sC(), !0),
      G.position.copy(QA),
      (G.position.y -= 0.31),
      G.rotation.set(0, b + _s, 0),
      (j = vA = lA = 0),
      jA.copy(G.position).add(new sC(-SE(b) * 6, 3, -zi(b) * 6)),
      LI.copy(G.position));
  }
  function fI(IA, QA = 0) {
    doctorEnd(IA?'restart':'exit')
    forgeRace=false;actionResultForge.hidden=true;
    resetSlipper();resetRun(IA,QA);
    (Cy(),
      (_ = QA),
      (gA = IA),
      (EA = 0),
      (MA = IA ? -3 : 0),
      (cA = stage?[0,0,2]:[-2,-4,-6]),
      $A(QA),
      f.forEach((SA) => (SA.visible = IA)),
      SI("hud"));
    if(IA)doctorStart()
  }
  function NI() {
    doctorEnd('exit')
    forgeRace=false;actionResultForge.hidden=true;viewMode=0;hidePlates=false;mission=false;cut=0;raceLevel=null;dismount(false);episode=-1;restorePass();
    ($A(0), f.forEach((IA) => (IA.visible = !1)), SI("menu"));
  }
  function ig(IA = !1) {
    (SI("pause"),
      (GI("resume").hidden = IA),
      (GI("title").textContent = IA ? "Finish \xB7 " + YA + "/4" : "Paused"),
      (GI("result").textContent = IA
        ? eI(MA) +
          "   /   " +
          (YA === 1 ? "Gold" : YA === 2 ? "Silver" : "Finisher")
        : ""),
      IA && (doctorEnd('finish'),award()),IA && !stage &&
        ((localStorage.record = DQ(+localStorage.record || 1 / 0, MA)),
        (localStorage.races = Number(localStorage.races || 0) + 1)));
  }
  ((GI("race").onclick = () => fI(!0)),
    (GI("roam").onclick = () => fI(!1)),
    (GI("shop").onclick = () => SI("garage")),
    (GI("back").onclick = GI("home").onclick = NI),
    (GI("again").onclick = () => forgeRace?startForgeRace():mission?beginTrail():fI(gA, _)),
    (GI("resume").onclick = () => SI("hud")),
    (onkeydown = (IA) => {
      if (!sheet.open && !IA.repeat) {
        if (IA.code === "Escape") {
          v ? ig() : m === "pause" && !GI("resume").hidden ? SI("hud") : NI();
          return;
        }
        v &&
          (IA.preventDefault(),
          aE.add(IA.code),trailInput(IA.code),
          IA.code==='KeyV'&&!forgeRace&&!cut&&!dueling()&&(viewMode=(viewMode+1)%3),
          IA.code==='KeyX'&&(hidePlates=!hidePlates),
          IA.code==='KeyY'&&cycleHeadlights(),
          IA.code === "KeyF" && launchSlipper(),IA.code === "KeyR" && (mission?beginTrail():foot?walker.position.copy(safeSpot):recover()),
          IA.code === "KeyE" && !foot && !mission && !gA && IA.shiftKey && TA >= 0 && fI(!0, TA));
      }
    }),
    (onkeyup = (IA) => aE.delete(IA.code)),
    (onblur = () => {
      v && ig();
    }));
  let KI = (IA, QA) => Number(aE.has(IA) || aE.has(QA) || padKeys.has(IA) || padKeys.has(QA)),
    Ng = t.reduce((IA, QA, SA) => IA + QA.distanceTo(h(SA + 1)), 0) / e;
  function ZI() {
    if(foot){walkTick();return} if(mission&&stepQuest===3){aE.clear();j=0;return}
    /*include tick*/
    (
      gA &&
        ((YA = 1),
        f.forEach((iA, eA) => {
          /*include ai*/
          (iA.position.lerpVectors(
            h(kA),
            h(stage?Math.min(finish,kA+1):kA+1),
            cA[eA] - Math.floor(cA[eA]),
          ),
            (iA.position.x += zi(mA) * lanes[eA]),
            (iA.position.z -= SE(mA) * lanes[eA]),
            (iA.position.y = J(iA.position.x, iA.position.z, iA.position.y)),
            iA.rotation.set(
              Math.atan((h(stage?Math.min(finish,kA+1):kA+1).y - h(kA).y) / Ng),
              mA + _s,
              0,
              "YXZ",
            ),
            (cA[eA] > EA || cA[eA]>=finish) && YA++);
        }),
        EA >= finish && MA > 0 && (mission?finishBridge():ig(!0))));
  }
  let aI = GI("map").getContext("2d"),
    Cg = 140 / Math.max(...t.map((IA) => Math.hypot(IA.x, IA.z)));
  function rg() {
    bearing();drawMap();
    (
      (GI("readout").textContent = gA
        ? YA + " / 4   \xB7   " + Math.max(0, Math.floor((EA / finish) * 100)) + "%"
        : surface.toUpperCase()),
      (GI("event").textContent = gA
        ? eI($i(0, MA))
        : TA >= 0
          ? "Shift E   \xB7   Race from here"
          : regionName()),
      (GI("num").textContent = Math.round(oQ(j) * 3.6)),
      (GI("meter").style.width = 100 * $i(lA, vA) + "%"),
      (GI("toast").textContent =
        boosting ? "NITRO" : MA < 0
          ? Math.ceil(-MA)
          : vA
            ? "BOOST"
            : nA
              ? "DRIFT"
              : gA && MA < 0.8
                ? "GO!"
                : ""),
      Gg &&
        ((Ao.frequency.value = 55 + profile.vehicle*3 + oQ(j)*6 + (boosting?65:0)),
        (wE.gain.value = 0.042 + oQ(j) * 0.002),
        (Oh.gain.value = (boosting?.16:.06) + oQ(j) * 0.006),
        (Th.gain.value = nA ? 0.27 : 0)));
  }
  /*include world*/
  /*include physics*/
  /*include events*/
  /*include interface*/
  /*include atmosphere*/
  /*include fuzz*/
  /*include masonry*/
  /*include surf*/
  /*include terrain*/
  /*include light*/
  /*include materials*/
  /*include grove*/
  /*include alpine*/
  /*include story*/
  /*include weather*/
  /*include spray*/
  /*include headlights*/
  /*include chappal*/
  /*include solid*/
  /*include adventure*/
  /*include motion*/
  /*include expressions*/
  /*include camera*/
  /*include mystic*/
  /*include shore*/
  /*include millenv*/
  /*include circle*/
  /*include soundscape*/
  /*include wildlife*/
  /*include trail*/
  /*include millstory*/
  /*include phone*/
  /*include chart*/
  /*include village*/
  /*include housebuilder*/
  /*include forge*/
  /*include baygrass*/
  /*include trio*/
  /*include controls*/
  /*include suntrace*/
  /*include budget*/
  /*include race-doctor*/
  NI();
  let d = performance.now(),
    og = 0,
    kI = 0,
    nI = d;
  function KA(IA) {
    let QA = DQ(0.125, (IA - d) / 1e3);
    startBench();pollPad();
    if(kI===0&&IA-nI>1000)nI=IA;if (((d = IA), v)) {
      for (og += QA; og >= 1 / 60 && v;) (ZI(), (og -= 1 / 60));
      rg();adventureHUD();controlsFrame();
    }
    let SA = activePoint();
    streamWorld(SA.x,SA.z,IA/1000); atmosphere(IA,QA); weatherFrame(IA*.001,QA);sprayFrame(QA);headlightsFrame(QA);
    if (m === "menu" || m === "garage") {
      let c = b + (m === "garage" ? orbit : 0.74 + (profile.still?0:0.12) * SE(IA * 35e-5)),
        U = m === "garage" ? zoom : 4.9;
      (A.position
        .copy(SA)
        .add(new sC(SE(c) * U, m === "garage" ? 2.2 : 1.65, zi(c) * U)),
        A.lookAt(SA.x, SA.y + 0.91, SA.z),
        A.translateX(-DQ(1.46, A.aspect * 0.94)));
    } else {
      let c = new sC(SE(b), 0, zi(b)),
        U = SA.clone().addScaledVector(c, -6.1);
      ((U.y += 3.15),
        (U.y = $i(U.y, J(U.x, U.z, SA.y) + 1.4)),
        jA.lerp(U, 1 - Math.exp(-QA * 10)),
        LI.lerp(
          SA.clone()
            .addScaledVector(c, 3.3)
            .add(new sC(0, 1, 0)),
          1 - Math.exp(-QA * 14),
        ),
        A.position.copy(jA),
        A.lookAt(LI));
    }
    if(v&&(cut||dueling()))directScene()
    villageFrame();framePlayer(SA,QA);cameraEffects(QA,IA*.001)
    for (let c of H) {
      let U = c.geometry.boundingSphere.center.distanceTo(SA);
      ((c.visible = U < 126 && (!/Pine/i.test(c.material.name) && (U>58 || !/Maple|Broadleaf|Bark/i.test(c.material.name)))), (c.castShadow = U < 54));
    }
    (F.position.copy(SA).add(weatherSun),
      F.target.position.copy(SA),
      a.position.copy(A.position),
      samplePlayerPose(QA),updateMotion(QA),expressionsFrame(QA),soundscapeFrame(QA),
      circleFrame(QA),wildlifeFrame(QA),trailFrame(QA),mysticFrame(),shoreFrame(),chartFrame(QA),millEnvFrame(QA),millStoryFrame(QA),updateQuestHud(),renderSun(IA*.001),comicFrame(),
      window.capture &&
        ((window.frame = I.domElement.toDataURL("image/jpeg", 0.92)),
        (window.capture = !1)),
      (GI("loading").hidden = !0),
      endBench(),kI++,
      IA - nI > 1e3 &&
        ((window.stats = {
          sunTrace:{...sunTraceGeometry,enabled:sunTraceUniforms.traceOn.value===1},
          cpuMs:cpuTotal/Math.max(cpuCount,1),gpuMs:lastGPU,renderScale:scaleFactor,
          textures:I.info.memory.textures,geometries:I.info.memory.geometries,
          kartVisible:G.visible,walkingBuddy,viewMode,hidePlates,fov:A.fov,kick,foot,stepQuest,cut,walker:walker.position.toArray(),clockHour:weatherHour,rain:rainfall.value,hit:Array.from(stunned),trees:groves.map(pair=>pair[0].count),fur:coats.length,fuel,boosting,stage,gate,surface,finish,
          fps: (kI * 1e3) / (IA - nI),
          calls: I.info.render.calls,
          tris: I.info.render.triangles,
          mode: m,
          index: CA,
          N: e,
          progress: EA,
          speed: j,
          pos: SA.toArray(),
          wheels: N.length,
          paints: q.length,
          colliders: r,
        }),
        doctorSample(window.stats.fps),adaptResolution(window.stats.fps),(kI = 0),
        (nI = IA)),
      requestAnimationFrame(KA));
  }
  KA(performance.now());
}
Fc().catch((Q) => {
  ((GI("loading").textContent = "Load failed \xB7 " + Q.message),
    console.error(Q));
});
