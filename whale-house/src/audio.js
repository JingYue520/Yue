// Lightweight procedural Web Audio ambience & interaction micro-SFX for Whale House.
// Zero external audio files required — works smoothly on both http:// and file://.
window.HouseAudio = (() => {
  let ctx = null, master = null, ambGain = null, enabled = false;
  let currentRoom = 'living', currentSky = 'day', sleepNoise = false;
  let noiseNode = null, noiseFilter = null, noiseLfo = null, noiseLfoGain = null;
  let extraTimer=null,vinylTimer=null,vinylStep=0,lastStepAt=0,vinylDue=0,vinylRemaining=0;
  let track=null,audio=null,paused=true,musicError=false,voice=null,shower=false,voiceToken=0;
  const visitors=[],listeners=new Set(),musicNodes=new Set(),voiceNodes=new Set(),finaleNodes=new Set();

  const VINYL_TRACKS = {
    jazz: { name: '雨夜胶片慢爵士', notes: [261.63, 329.63, 392.00, 493.88, 440.00, 392.00, 329.63, 293.66], tempo: 680 },
    sunset: { name: '橘子海日落弦音', notes: [293.66, 369.99, 440.00, 587.33, 554.37, 440.00, 369.99, 329.63], tempo: 620 },
    whale: { name: '深海蓝鲸摇篮曲', notes: [220.00, 261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 261.63], tempo: 840 },
  };

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    ambGain = ctx.createGain();
    ambGain.gain.value = 0.0001;
    ambGain.connect(master);

    // Loopable soft pink-ish noise buffer for wind, rain, simmer, and cozy room tone
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }

    noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 380;
    noiseFilter.Q.value = 0.7;

    noiseLfo = ctx.createOscillator();
    noiseLfo.frequency.value = 0.18;
    noiseLfoGain = ctx.createGain();
    noiseLfoGain.gain.value = 90;
    noiseLfo.connect(noiseLfoGain);
    noiseLfoGain.connect(noiseFilter.frequency);

    noiseNode.connect(noiseFilter);
    noiseFilter.connect(ambGain);
    noiseNode.start();
    noiseLfo.start();
    return ctx;
  }

  function scheduleAmbientDetails() {
    clearTimeout(extraTimer);
    if (!enabled || !ctx) return;
    const isBal = currentRoom === 'balcony';
    if (isBal && currentSky === 'starry') {
      // Gentle distant summer cricket chirp every 1.4 - 3.6s
      extraTimer = setTimeout(() => {
        if (enabled && currentRoom === 'balcony' && currentSky === 'starry') playCricket();
        scheduleAmbientDetails();
      }, 1400 + Math.random() * 2200);
    } else if (currentRoom === 'aquarium') {
      extraTimer = setTimeout(() => {
        if (enabled && currentRoom === 'aquarium') playWhaleSong();
        scheduleAmbientDetails();
      }, 3600 + Math.random() * 2600);
    } else if (currentSky === 'rain') {
      // Cozy sporadic raindrop tap on pergola roof or room window glass across the whole house!
      extraTimer = setTimeout(() => {
        if (enabled && currentSky === 'rain') playRaindrop();
        scheduleAmbientDetails();
      }, (isBal ? 260 : 540) + Math.random() * (isBal ? 520 : 880));
    } else {
      extraTimer = setTimeout(scheduleAmbientDetails, 2500);
    }
  }

  function playCricket() {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const pulses = 2 + Math.floor(Math.random() * 2);
    const freq = 3950 + Math.random() * 420;
    for (let i = 0; i < pulses; i++) {
      const t = now + i * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.012, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.075);
    }
  }

  function playRaindrop() {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startF = 680 + Math.random() * 750;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(startF * 0.48, now + 0.045);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.014 + Math.random() * 0.01, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  function playWhaleSong() {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 185 + Math.random() * 75;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.42, now + 0.65);
    osc.frequency.exponentialRampToValueAtTime(base * 0.86, now + 1.55);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.022, now + 0.38);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 1.72);
  }

  const vinylNames={jazz:'Rainy darkroom jazz',sunset:'Tangerine dusk strings',whale:'Blue whale lullaby'};
  function getPlaylist(){
    const notes=window.HOUSE?.rooms?.memory?.shelves.find(s=>s.id==='gramophone')?.items[0]?.tracks;
    return [
      ...(window.HouseMusicLibrary?.localTracks||[]),
      ...Object.entries(VINYL_TRACKS).map(([id,t])=>({
        ...notes?.find(note=>note.id===id),id,title:t.name,titleEn:vinylNames[id],kind:'vinyl'
      })),
      ...visitors
    ];
  }
  function getMusicState(){
    const vinyl=track?.kind==='vinyl'?VINYL_TRACKS[track.id]:null;
    return {track,paused,error:musicError,
      current:vinyl?Math.max(0,vinylStep*vinyl.tempo-(paused?vinylRemaining:Math.max(0,vinylDue-performance.now())))/1000:audio?.currentTime||0,
      duration:vinyl?vinyl.notes.length*vinyl.tempo/1000:audio?.duration||0};
  }
  function notifyMusic(){const state=getMusicState();listeners.forEach(fn=>fn(state));}
  function subscribeMusic(fn){listeners.add(fn);fn(getMusicState());return ()=>listeners.delete(fn);}
  function stopNodes(nodes){
    for(const osc of nodes){try{osc.stop();}catch{}}
    nodes.clear();
  }
  function tone(freq,volume,delay,duration,type,nodes,fall=1,formant=0){
    if(!ctx||!enabled)return;
    const start=ctx.currentTime+delay;
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    let filter=null;
    osc.type=type;
    osc.frequency.setValueAtTime(freq,start);
    osc.frequency.exponentialRampToValueAtTime(freq*fall,start+duration*.88);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.027);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    if(formant){
      filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=formant;filter.Q.value=1.35;
      osc.connect(filter);filter.connect(gain);
    }else osc.connect(gain);
    gain.connect(master);
    nodes.add(osc);
    osc.onended=()=>{nodes.delete(osc);osc.disconnect();filter?.disconnect();gain.disconnect();};
    osc.start(start);osc.stop(start+duration+.01);
  }
  function scheduleVinylLoop(){
    const song=VINYL_TRACKS[track?.id];
    if(paused||!enabled||!song)return;
    if(vinylStep>=song.notes.length){vinylStep=0;}
    const beat=vinylStep++,freq=song.notes[beat],dur=song.tempo/1000;
    tone(freq,.035,0,dur*.88,'sine',musicNodes);
    tone(freq*2,.011,0,dur*.52,'sine',musicNodes);
    if(beat%2===0){
      const root=song.notes[beat<4?0:4]/2;
      [1,beat<4?1.25:1.188,1.5,1.875].forEach((ratio,i)=>tone(root*ratio,.012,i*.042,dur*1.72,'sine',musicNodes));
    }
    vinylDue=performance.now()+song.tempo;
    vinylTimer=setTimeout(scheduleVinylLoop,song.tempo);
    notifyMusic();
  }
  function detachAudio(){
    if(!audio)return;
    const previous=audio;audio=null;
    previous.pause();previous.removeAttribute('src');previous.load();
  }
  function pauseMusic(){
    if(!track||paused)return;
    paused=true;vinylRemaining=Math.max(0,vinylDue-performance.now());
    clearTimeout(vinylTimer);stopNodes(musicNodes);
    audio?.pause();notifyMusic();
  }
  function resumeMusic(){
    if(!track||!paused)return;
    musicError=false;
    if(!enabled){
      if(track.kind==='vinyl'&&!setEnabled(true))return;
      if(track.kind!=='vinyl')setEnabled(true);
    }
    paused=false;
    if(track.kind==='vinyl'){
      vinylDue=performance.now()+vinylRemaining;
      if(vinylRemaining>0)vinylTimer=setTimeout(scheduleVinylLoop,vinylRemaining);else scheduleVinylLoop();
    }else if(audio){
      const media=audio;
      if(media.error)media.load();
      media.play().catch(()=>{if(audio===media&&!paused){paused=true;musicError=true;notifyMusic();}});
    }
    notifyMusic();
  }
  function playTrack(idOrObj){
    const next=typeof idOrObj==='string'?getPlaylist().find(t=>t.id===idOrObj):idOrObj;
    if(!next)return false;
    if(track?.id===next.id){resumeMusic();return true;}
    pauseMusic();detachAudio();
    track=next;paused=true;vinylStep=0;vinylRemaining=0;
    if(next.kind!=='vinyl'){
      const media=new Audio(next.src);audio=media;media.preload='metadata';media.volume=.72;
      for(const event of ['timeupdate','durationchange','loadedmetadata'])media.addEventListener(event,()=>{if(audio===media)notifyMusic();});
      media.addEventListener('ended',()=>{if(audio===media)nextTrack();});
      media.addEventListener('error',()=>{if(audio===media){paused=true;musicError=true;notifyMusic();}});
    }
    resumeMusic();return true;
  }
  function nextTrack(){
    const list=getPlaylist(),index=list.findIndex(t=>t.id===track?.id);
    if(list.length)playTrack(list[(index+1)%list.length].id);
  }
  function togglePause(){if(paused)resumeMusic();else pauseMusic();}
  function playVinyl(id){
    if(!id){pauseMusic();return '';}
    if(track?.id===id)togglePause();else playTrack(VINYL_TRACKS[id]?id:'jazz');
    return paused?'':track?.id||'';
  }
  let visitorId=0;
  function importVisitorFiles(files){
    const added=[];
    for(const file of Array.from(files||[])){
      if(!/^audio\//.test(file.type)&&!/\.(mp3|flac|ogg|wav|m4a|aac|opus|webm|aiff?)$/i.test(file.name))continue;
      const item={id:'visitor:'+ ++visitorId,title:file.name.replace(/\.[^.]+$/,''),src:URL.createObjectURL(file),kind:'visitor'};
      visitors.push(item);added.push(item);
    }
    if(added.length)playTrack(added[0]);
    return added.length;
  }
  function speakChibiVoice(cueId,shortText){
    if(!enabled||!ctx)return;
    const stamp=++voiceToken;
    const fallback=()=>{
      if(stamp!==voiceToken||!enabled)return;
      stopNodes(voiceNodes);
      const notes=cueId==='thinking'?[570,695,640]:cueId==='reply'?[655,840]:[690,820,1035];
      notes.forEach((f,i)=>tone(f,.040,i*.083,.14,'triangle',voiceNodes,i===notes.length-1?.89:1.16,i%2?1740:1110));
    };
    voice?.pause();voice=null;
    if(!shortText||!window.HouseMusicLibrary?.voiceCues?.includes(cueId)){fallback();return;}
    voice=new Audio('assets/voices/'+encodeURIComponent(cueId)+'.mp3');
    voice.volume=.55;voice.play().catch(fallback);
  }
  function setShower(flag){
    const next=Boolean(flag);
    if(shower!==next){shower=next;applyAmbience();}
  }
  function playFinale(){
    stopNodes(finaleNodes);
    pauseMusic();
    [523.25,659.25,587.33,783.99,880,783.99,987.77,1046.5,783.99,659.25,587.33,523.25].forEach((f,i)=>{
      tone(f,.041,i*.37,.72,'sine',finaleNodes);
      tone(f*2,.012,i*.37,.38,'sine',finaleNodes);
      if(i%3===0){tone(f/2,.016,i*.37,1.05,'sine',finaleNodes);tone(f*.75,.013,i*.37,1.05,'sine',finaleNodes);}
    });
    return ()=>stopNodes(finaleNodes);
  }
  window.addEventListener('pagehide',event=>{
    if(event.persisted){pauseMusic();voiceToken++;voice?.pause();stopNodes(voiceNodes);stopNodes(finaleNodes);return;}
    pauseMusic();detachAudio();voice?.pause();stopNodes(voiceNodes);stopNodes(musicNodes);stopNodes(finaleNodes);
    visitors.splice(0).forEach(item=>URL.revokeObjectURL(item.src));
  });

  function applyAmbience() {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    let freq = 260, q = 0.8, level = 0.05, lfoFreq = 0.12, lfoAmt = 45, type = 'lowpass';
    if (currentRoom === 'bedroom' && sleepNoise) {
      type = 'lowpass'; freq = 960; q = .55; level = .22; lfoFreq = .10; lfoAmt = 85;
    } else if (currentRoom === 'hallBath' && shower) {
      type='bandpass';freq=1380;q=.48;level=.25;lfoFreq=.31;lfoAmt=180;
    } else if (currentRoom === 'balcony') {
      if (currentSky === 'rain') {
        type = 'bandpass'; freq = 1150; q = 0.45; level = 0.28; lfoFreq = 0.25; lfoAmt = 140;
      } else if (currentSky === 'starry') {
        type = 'bandpass'; freq = 420; q = 0.9; level = 0.14; lfoFreq = 0.14; lfoAmt = 110;
      } else {
        type = 'bandpass'; freq = 520; q = 0.75; level = 0.16; lfoFreq = 0.19; lfoAmt = 150;
      }
    } else if (currentRoom === 'kitchen') {
      if (currentSky === 'rain') {
        type = 'bandpass'; freq = 720; q = 0.6; level = 0.14; lfoFreq = 0.25; lfoAmt = 80;
      } else {
        type = 'lowpass'; freq = 460; q = 0.9; level = 0.09; lfoFreq = 0.45; lfoAmt = 60;
      }
    } else if (currentRoom === 'aquarium') {
      type = 'lowpass'; freq = 195; q = 1.15; level = 0.11; lfoFreq = 0.09; lfoAmt = 48;
    } else if (currentRoom === 'memory') {
      type = 'bandpass'; freq = 340; q = 0.85; level = 0.065; lfoFreq = 0.14; lfoAmt = 38;
    } else if (currentSky === 'rain') {
      type = 'lowpass'; freq = 520; q = 0.65; level = 0.11; lfoFreq = 0.20; lfoAmt = 65;
    } else {
      type = 'lowpass'; freq = 240; q = 0.7; level = 0.045; lfoFreq = 0.10; lfoAmt = 30;
    }
    noiseFilter.type = type;
    noiseFilter.frequency.setTargetAtTime(freq, now, 0.45);
    noiseFilter.Q.setTargetAtTime(q, now, 0.45);
    noiseLfo.frequency.setTargetAtTime(lfoFreq, now, 0.45);
    noiseLfoGain.gain.setTargetAtTime(lfoAmt, now, 0.45);
    ambGain.gain.setTargetAtTime(level, now, 0.5);
    scheduleAmbientDetails();
  }

  function setEnabled(flag) {
    enabled = Boolean(flag);
    if (enabled) {
      const c = ensureContext();
      if (!c) { enabled = false; return false; }
      if (c.state === 'suspended') c.resume();
      master.gain.setTargetAtTime(0.75, c.currentTime, 0.18);
      applyAmbience();
      playChime(587.33, 0.06, 0.16);
    } else {
      sleepNoise = false;
      pauseMusic();voiceToken++;voice?.pause();stopNodes(voiceNodes);stopNodes(musicNodes);stopNodes(finaleNodes);
      clearTimeout(extraTimer);
      if (ctx && master) {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
      }
    }
    return enabled;
  }

  function setSleepNoise(flag) {
    if (flag && !enabled && !setEnabled(true)) return false;
    sleepNoise = Boolean(flag);
    applyAmbience();
    return sleepNoise;
  }

  function setEnvironment(room, sky = 'day') {
    currentRoom = room || 'living';
    currentSky = sky || 'day';
    if (currentRoom !== 'bedroom') sleepNoise = false;
    applyAmbience();
  }

  function playChime(freq = 523.25, vol = 0.05, dur = 0.24) {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function play(type) {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    if (type === 'step') {
      if (now - lastStepAt < 0.24) return;
      lastStepAt = now;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const f = 105 + Math.random() * 28;
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.055);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'door') {
      playChime(293.66, 0.045, 0.22);
      setTimeout(() => playChime(392.00, 0.04, 0.26), 90);
    } else if (type === 'drawer') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(220, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'recline') {
      playChime(392.0, 0.045, 0.32);
      setTimeout(() => playChime(493.88, 0.04, 0.38), 110);
      setTimeout(() => playChime(587.33, 0.038, 0.48), 220);
    } else if (type === 'stand') {
      playChime(440.0, 0.04, 0.18);
      setTimeout(() => playChime(523.25, 0.035, 0.20), 75);
    } else if (type === 'water') {
      for (let i = 0; i < 4; i++) {
        setTimeout(() => playChime(520 + i * 115 + Math.random() * 40, 0.038, 0.16), i * 85);
      }
    } else if (type === 'meteor') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1760, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.55);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.022, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.62);
    } else if (type === 'sky') {
      playChime(659.25, 0.04, 0.22);
    } else if (type === 'tv') {
      playChime(740, 0.032, 0.06);
      setTimeout(() => playChime(520, 0.025, 0.08), 45);
    } else if (type === 'page') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.10);
      osc.connect(gain); gain.connect(master);
      osc.start(now); osc.stop(now + 0.11);
    } else if (type === 'soda') {
      // Crisp can pop + brief fizzy sparkle
      playChime(880, 0.035, 0.07);
      for (let i = 0; i < 5; i++) {
        setTimeout(() => playChime(1100 + Math.random() * 900, 0.015, 0.06), 60 + i * 45);
      }
    } else if (type === 'sit') {
      playChime(349.23, 0.04, 0.22);
      setTimeout(() => playChime(440.0, 0.038, 0.28), 90);
    } else if (type === 'switch') {
      // Crisp mechanical brass-rocker click (initial snap + housing tap)
      const osc1 = ctx.createOscillator(), g1 = ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(1950, now);
      osc1.frequency.exponentialRampToValueAtTime(520, now + 0.022);
      g1.gain.setValueAtTime(0.0001, now);
      g1.gain.exponentialRampToValueAtTime(0.085, now + 0.003);
      g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      osc1.connect(g1); g1.connect(master);
      osc1.start(now); osc1.stop(now + 0.032);

      const osc2 = ctx.createOscillator(), g2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(420, now + 0.016);
      osc2.frequency.exponentialRampToValueAtTime(160, now + 0.052);
      g2.gain.setValueAtTime(0.0001, now + 0.016);
      g2.gain.exponentialRampToValueAtTime(0.055, now + 0.020);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);
      osc2.connect(g2); g2.connect(master);
      osc2.start(now + 0.016); osc2.stop(now + 0.062);
    } else if (type === 'pot') {
      // Warm cast-iron lid lift clink + soft steam swell
      playChime(392, 0.04, 0.16);
      setTimeout(() => playChime(587.33, 0.032, 0.24), 75);
    } else if (type === 'fridge') {
      // Soft magnetic fridge door seal release + bright interior chime
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain); gain.connect(master);
      osc.start(now); osc.stop(now + 0.12);
      setTimeout(() => playChime(784, 0.025, 0.14), 95);
    } else if (type === 'mahjongDraw') {
      playChime(1520,.025,.045);
      setTimeout(()=>playChime(1050,.021,.04),30);
    } else if (type === 'mahjongChi') {
      playChime(570,.040,.09);
    } else if (type === 'mahjongPong') {
      playChime(440,.052,.10);
      playChime(880,.024,.07);
    } else if (type === 'mahjongKong') {
      playChime(360,.044,.11);
      setTimeout(()=>playChime(720,.034,.15),75);
    } else if (type === 'mahjongCatch') {
      playChime(160,.086,.10);
      playChime(840,.062,.067);
      playChime(2960,.030,.033);
    } else if (type === 'mahjongTile') {
      playChime(1220 + Math.random() * 170, 0.038, 0.061);
      playChime(485, 0.026, 0.047);
    } else if (type === 'mahjongWin') {
      [523.25,659.25,783.99].forEach((freq,i) => setTimeout(() => playChime(freq,0.042,.22),90*i));
    } else if (type === 'teaPour') {
      playChime(410, .028, .16);
      for (let i=1;i<5;i++) setTimeout(() => playChime(690+Math.random()*180,.014,.075),i*53);

    } else if (type === 'draw') {
      // Playful wooden fortune-stick rattle chimes
      for (let i = 0; i < 4; i++) {
        setTimeout(() => playChime(460 + i * 80 + Math.random() * 55, 0.028, 0.11), i * 55);
      }
    } else if (type === 'sticker') {
      [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => setTimeout(() => playChime(f, 0.042, 0.26), i * 75));
    } else if (type === 'aurora') {
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => setTimeout(() => playChime(f, 0.045, 0.42), i * 95));
    }
  }

  return {
    toggle() { return setEnabled(!enabled); },
    setEnabled,
    setEnvironment,
    setSleepNoise,
    playVinyl,
    getPlaylist,playTrack,pauseMusic,resumeMusic,togglePause,nextTrack,importVisitorFiles,getMusicState,subscribeMusic,
    speakChibiVoice,setShower,playFinale,
    get vinylTrack() { return !paused&&track?.kind==='vinyl'?track.id:''; },
    get sleepNoise() { return sleepNoise; },
    play,
    get enabled() { return enabled; },
  };
})();
