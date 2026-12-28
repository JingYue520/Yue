// Reusable character micro-actions & autonomous idle life system.
// Brings 大肥鱼 to life inside each room with age-stage-differentiated motions & quiet whispers.
window.HouseCharacterActions = (() => {
  const T = THREE;

  function create() {
    let idleTime = 0, lastRoom = '', nextDrowse = 7, nextReading = 5, nextSpontaneous = 6.5, readingIndex = 0, spontaneousIdx = 0;
    let lastWhisperAt = -99;
    let gazeYaw = 0, gazePitch = 0, conversation = 0;
    let activeGesture = null; // { name, elapsed, duration, targetPos, mode }

    const WHISPERS = {
      bedroomDrowse: {
        'child-happy': '眼睛有点睁不开了……我想抱着小鲸鱼。',
        'teen-melancholy': '窗外很安静，今晚可以早点休息。',
      },
      studyReading:{
        'child-happy':'先翻过这一页，看看下一页有没有画。',
        'teen-melancholy':'这一段想再默读一次。',
      },
      kitchenSniff: {
        'child-happy': '🍲 哇——炖锅里飘出番茄牛腩的香味了！好想偷尝一口～',
        'teen-melancholy': '🍲 锅里咕嘟咕嘟的声音，让人突然觉得今晚没那么冷了。',
      },
      livingStretch: {
        'child-happy': '🛋️ 软软的沙发伸个大懒腰——大肥鱼抱枕好舒服！',
        'teen-melancholy': '🛋️ 陷在沙发里发一会儿呆，什么都不用想。',
      },
      balconyRain: {
        'child-happy': '🌧️ 嘿嘿，伸手接住一滴冰凉的小雨点！',
        'teen-melancholy': '🌧️ 听雨打在玻璃棚上的声音，心里安静多了。',
      },
      balconyStar: {
        'child-happy': '🌌 快看天上！刚刚是不是有一颗流星飞过去了？',
        'teen-melancholy': '🌌 星星离我们很远，但光还是会慢慢落下来。',
      },
      aquariumWhale: {
        'child-happy': '🐋 大蓝鲸带着小蓝鲸游过来啦！它在看我耶！',
        'teen-melancholy': '🐋 在深海里慢慢游着，不用说话也很安心。',
      },
    };

    function resetIdle() {
      idleTime = gazeYaw = gazePitch = conversation = 0;
      nextDrowse = 7;
      nextReading = 5;
      nextSpontaneous = 5.5 + Math.random() * 4;
      readingIndex = 0;
      activeGesture = null;
    }

    function trigger(name, duration = 1.6, targetPos = null) {
      activeGesture = { name, elapsed: 0, duration, targetPos };
    }

    function update({
      dt, time, character, roomId, weather, lightMode,
      moving, seated, lounging, sofaSitting, actionBusy,
      cameraPos, talking, hotspots, onWhisper,
    }) {
      if (!character?.userData?.rig) return;
      if(roomId!==lastRoom){resetIdle();lastRoom=roomId;}
      const form = character.userData.form;
      const rig = character.userData.rig;
      const isChild = form === 'child-happy', isTeen = form === 'teen-melancholy';
      const amp = isChild ? 1.15 : isTeen ? 0.65 : 0.85;
      const busy = moving || actionBusy || seated || sofaSitting || lounging;
      if (busy && (activeGesture?.name === 'drowse' || activeGesture?.name === 'lookAround' || activeGesture?.name === 'apronSmooth')) {
        activeGesture = null;
      }
      if((moving||actionBusy)&&activeGesture?.name==='reading')activeGesture=null;

      // 0. Live Camera / Visitor Eye-Contact & Talking Micro-Life (makes her notice & look at you!)
      let targetGazeYaw = 0, targetGazePitch = 0;
      if (!moving && !actionBusy && cameraPos && rig.head) {
        const dx = cameraPos.x - character.position.x;
        const dz = cameraPos.z - character.position.z;
        const camDist = Math.hypot(dx, dz);
        let relYaw = Math.atan2(dx, dz) - character.rotation.y;
        while (relYaw > Math.PI) relYaw -= Math.PI * 2;
        while (relYaw < -Math.PI) relYaw += Math.PI * 2;
        const cone = talking ? 2.35 : 1.38;
        if (Math.abs(relYaw) < cone && camDist > 0.45 && camDist < 6.8) {
          const strength = talking ? 0.62 : 0.36;
          targetGazeYaw = T.MathUtils.clamp(relYaw * strength, -0.46, 0.46);
          const eyeH = character.position.y + (0.78);
          targetGazePitch = T.MathUtils.clamp(-(cameraPos.y - eyeH) * 0.14, -0.18, 0.16);
        }
      }
      gazeYaw = T.MathUtils.damp(gazeYaw, targetGazeYaw, 5.5, dt);
      gazePitch = T.MathUtils.damp(gazePitch, targetGazePitch, 5.5, dt);
      if (rig.head && (Math.abs(gazeYaw) > 0.002 || Math.abs(gazePitch) > 0.002)) {
        rig.head.rotation.y += gazeYaw;
        rig.head.rotation.x += gazePitch;
      }
      conversation = T.MathUtils.damp(conversation, talking && !moving && !actionBusy ? 1 : 0, 9, dt);
      if (conversation > .001 && rig.head) {
        const beat = amp * conversation;
        rig.head.rotation.x += Math.sin(time * 5.2) * .025 * beat;
        rig.head.rotation.z += Math.sin(time * 2.7) * .021 * beat;
        // The scanned sleeves share triangles with the apron and side curls. Return
        // toward bind pose while listening. Never override seated or prop poses.
        if (!busy) {
          for (const joint of [rig.rightArm,rig.leftArm,rig.rightElbow,rig.leftElbow]) {
            if (!joint) continue;
            joint.rotation.x *= 1 - conversation;
            joint.rotation.z *= 1 - conversation;
          }
        }
      }

      // 1. Active explicit gesture overlay (wave, bow, think, listen, lookAround, apronSmooth, etc.)
      if (activeGesture) {
        activeGesture.elapsed += dt;
        const p = T.MathUtils.clamp(activeGesture.elapsed / activeGesture.duration, 0, 1);
        const env = Math.sin(Math.PI * p);
        const rArm = rig.arms?.[0], lArm = rig.arms?.[1];
        const rShoulder = rArm?.shoulder || rig.rightArm, rElbow = rArm?.elbow || rig.rightElbow;
        const lShoulder = lArm?.shoulder || rig.leftArm, lElbow = lArm?.elbow || rig.leftElbow;
        if (activeGesture.name === 'liftLid' || activeGesture.name === 'sniff') {
          if (rig.head) rig.head.rotation.x += 0.14 * env * amp;
        } else if (activeGesture.name === 'wave' || activeGesture.name === 'happy') {
          // Keep the public wave cue, but greet with two soft beats rather than
          // rotating the fused sleeve. The hair has its own independent pivot.
          const pulse = (a,b) => Math.sin(Math.PI * T.MathUtils.clamp((p-a)/(b-a),0,1)) ** 2;
          const nod = isChild ? .145*pulse(.12,.54) + .068*pulse(.52,.87)
                              : -.095*pulse(0,.52) + .12*pulse(.36,.92);
          const tilt = (isChild ? .115 : -.052)*pulse(.19,1);
          const scale = busy ? .48 : 1;
          rig.head.rotation.x += nod*scale;
          rig.head.rotation.z += tilt*scale;
          if (!busy) {
            rig.body.rotation.x += .24*nod;
            rig.body.rotation.z += .19*tilt;
            rig.hair.rotation.z += .34*tilt;
            rig.hair.rotation.x += .22*nod;
          }
        } else if (activeGesture.name === 'bow') {
          if (!busy) rig.body.rotation.x += .078 * env;
          rig.head.rotation.x += .12 * env;
        } else if (activeGesture.name === 'think') {
          rig.head.rotation.z += .10 * env * amp;
          rig.head.rotation.x += .07 * env;
          rig.head.rotation.y -= .08 * env;
        } else if (activeGesture.name === 'listen') {
          if (rig.head) {
            rig.head.rotation.z -= 0.10 * env * amp;
            rig.head.rotation.x += 0.07 * Math.sin(p * Math.PI * 2) * env;
          }
        } else if (activeGesture.name === 'lookAround') {
          const pan = Math.sin(p * Math.PI * 2);
          if (rig.head) {
            rig.head.rotation.y += 0.34 * pan * env * amp;
            rig.head.rotation.z += 0.06 * pan * env;
          }
          if (rig.chest) rig.chest.rotation.y += 0.12 * pan * env;
        } else if (activeGesture.name === 'apronSmooth') {
          if (rig.head) rig.head.rotation.x += 0.10 * env;
          rShoulder?.rotateX(-0.32 * env);
          lShoulder?.rotateX(-0.32 * env);
          rElbow?.rotateX(-0.44 * env);
          lElbow?.rotateX(-0.44 * env);
          if (rig.torso) rig.torso.rotation.y += 0.05 * Math.sin(p * Math.PI * 2) * env;
        } else if (activeGesture.name === 'drowse') {
          if (rig.head) rig.head.rotation.x += .21 * env * amp;
          const arm = rig.arms?.[1];
          (arm?.shoulder || rig.leftArm)?.rotateX(-(isChild ? 1.08 : .32) * env);
          (arm?.elbow || rig.leftElbow)?.rotateX(-(isChild ? .85 : .26) * env);
        } else if(activeGesture.name==='reading'){
          const {mode}=activeGesture;
          const emphasis=mode==='page'?Math.sin(p*Math.PI*2)*env:env;
          const arm=rig.arms?.[0];
          const shoulder=arm?.shoulder||rig.rightArm;
          const elbow=arm?.elbow||rig.rightElbow;
          rig.head.rotation.x+=(mode==='think'?.090:.17)*amp*env;
          if(mode==='page')shoulder?.rotateY(.27*emphasis*amp);
          if(mode!=='read'){
            shoulder?.rotateX(-(mode==='page'?.18:.24)*env*amp);
            elbow?.rotateX(-(mode==='page'?.29:.47)*env*amp);
            if(arm)arm.wrist.rotateX(.16*emphasis);
          }
        } else if (activeGesture.name === 'openFridge') {
          if (rig.head) rig.head.rotation.y += 0.12 * env;
        } else if (activeGesture.name === 'cheer') {
          const bounce = Math.sin(p * Math.PI * 3) * env;
          if (rig.head) rig.head.rotation.x -= 0.12 * env * amp;
          if (!busy) rig.body.rotation.z += .048 * bounce * amp;
        }
        if (p >= 1) activeGesture = null;
      }

      // 2. Autonomous idle room life
      if (moving || actionBusy || talking || activeGesture?.name === 'wave') {
        idleTime = 0;
        nextDrowse = 7;
        nextReading = 5;
        nextSpontaneous = 5.5 + Math.random() * 4;
        return;
      }
      idleTime += dt;

      // Universal spontaneous micro-life in ANY room so standing still never feels frozen!
      if (!busy && !talking && !activeGesture && idleTime >= nextSpontaneous) {
        const pool = isChild
            ? ['lookAround', 'wave', 'lookAround']
            : ['lookAround', 'think', 'apronSmooth'];
        const pick = pool[spontaneousIdx++ % pool.length];
        trigger(pick, pick === 'lookAround' ? 2.6 : 2.1);
        if (character.userData.blink) character.userData.blink.forced = 0.18;
        nextSpontaneous = idleTime + (isChild ? 6.5 : 10.5) + Math.random() * 4.5;
      }
      if(roomId==='study'&&hotspots?.deskPos&&idleTime>=nextReading){
        const [x,,z]=hotspots.deskPos;
        if(hotspots.readingSeat||(!seated&&Math.hypot(character.position.x-x,character.position.z-z)<2)){
          const order=isChild?['page','read','think']:isTeen?['read','think','page']:['think','page','read'];
          const mode=order[readingIndex++%order.length];
          activeGesture={name:'reading',mode,elapsed:0,duration:isTeen?3.1:mode==='page'?1.85:2.55};
          nextReading=idleTime+(isChild?9:isTeen?17:13);
          if(time-lastWhisperAt>21){lastWhisperAt=time;onWhisper?.(WHISPERS.studyReading[form]);}
        }
      }
      if(roomId==='bedroom'&&!seated&&!sofaSitting&&!lounging
        &&idleTime>=nextDrowse+(lightMode==='ambient'||weather==='starry'?0:5)){
        trigger('drowse',isTeen?2.8:2.1);
        if(character.userData.blink)character.userData.blink.forced=.27;
        nextDrowse=idleTime+18+Math.random()*12;
        if(time-lastWhisperAt>19){
          lastWhisperAt=time;
          onWhisper?.(WHISPERS.bedroomDrowse[form]||WHISPERS.bedroomDrowse['child-happy']);
        }
      }

      // Kitchen: approaching & pausing near the simmering Dutch oven triggers a curious sniff!
      if (roomId === 'kitchen' && !seated && hotspots?.stovePos) {
        const d = Math.hypot(character.position.x - hotspots.stovePos[0], character.position.z - hotspots.stovePos[2]);
        if (d < 2.25 && idleTime > 1.8) {
          const sniffWave = Math.max(0, Math.sin(time * 2.1)) * 0.11 * amp;
          if (rig.head) rig.head.rotation.x += sniffWave;
          if (time - lastWhisperAt > 18 && idleTime > 2.4) {
            lastWhisperAt = time;
            onWhisper?.(WHISPERS.kitchenSniff[form] || WHISPERS.kitchenSniff['child-happy']);
          }
        }
      }

      // Living room sofa: relaxed stretch / glancing toward TV after sitting awhile
      if (roomId === 'living' && sofaSitting && idleTime > 4.5) {
        const glance = Math.sin(time * 0.55) * 0.16 * amp;
        if (rig.head) rig.head.rotation.y += glance;
        if (time - lastWhisperAt > 24 && idleTime > 6.5) {
          lastWhisperAt = time;
          onWhisper?.(WHISPERS.livingStretch[form] || WHISPERS.livingStretch['child-happy']);
        }
      }

      // Balcony: gaze upward at starry sky or tilt gently watching raindrops
      if (roomId === 'balcony' && !actionBusy && idleTime > 3.5) {
        if (weather === 'starry' && rig.head) {
          rig.head.rotation.x -= 0.08 * amp * (0.5 + 0.5 * Math.sin(time * 0.7));
          if (lounging && time - lastWhisperAt > 26 && idleTime > 7.5) {
            lastWhisperAt = time;
            onWhisper?.(WHISPERS.balconyStar[form] || WHISPERS.balconyStar['child-happy']);
          }
        } else if (weather === 'rain' && rig.head) {
          rig.head.rotation.z += 0.05 * amp * Math.sin(time * 0.9);
          if (time - lastWhisperAt > 26 && idleTime > 6.5) {
            lastWhisperAt = time;
            onWhisper?.(WHISPERS.balconyRain[form] || WHISPERS.balconyRain['child-happy']);
          }
        }
      }

      // Starlit Aquarium: smoothly follow the swimming blue whale with gentle gaze & whisper
      if (roomId === 'aquarium' && !actionBusy && hotspots?.whalePos && idleTime > 1.5) {
        const dx = hotspots.whalePos[0] - character.position.x;
        const dz = hotspots.whalePos[2] - character.position.z;
        let diff = Math.atan2(dx, dz) - character.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (rig.head && Math.abs(diff) < 1.35) {
          rig.head.rotation.y += T.MathUtils.clamp(diff * 0.42, -0.45, 0.45);
          rig.head.rotation.x -= 0.07 * amp;
        }
        if (time - lastWhisperAt > 23 && idleTime > 4.2) {
          lastWhisperAt = time;
          onWhisper?.(WHISPERS.aquariumWhale[form] || WHISPERS.aquariumWhale['child-happy']);
        }
      }
    }

    return { resetIdle, trigger, update };
  }

  return { create };
})();
