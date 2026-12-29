(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const sceneRoot = $("#scene"), progressBar = $("#progress-bar"), progressTrack = $("#progress-track"),
    progressLabel = $("#progress-label"), volumeControl = $("#volume"), muteButton = $("#mute-button"), motionButton = $("#motion-button");

  const imageFiles = ["assets/images/1001435983.jpg", "assets/images/1001435960.jpg", "assets/images/1001435981.jpg"];
  const voiceFile = "assets/audio/emmanuel-voice.m4a";
  const videoFiles = [
    "assets/video/emmanuel-christabel.mp4",
    "assets/video/20251013_180447.mp4",
    "assets/video/2026-05-08-153050143.mp4",
    "assets/video/Snapchat-458497494.mp4"
  ];
  const sceneNames = ["A little surprise", "Before we begin", "A moment more", "From Emmanuel", "His voice", "A memory", "Our moments", "A little rewind", "The photographs", "From my heart", "One last thing"];
  const letter = [
    "My beautiful Christabel,",
    "I don't even know where to begin, because sometimes words are not enough to explain how much someone means to you.",
    "But today, I want to try.",
    "Looking back at everything we've experienced this year, I realise that our journey hasn't always been perfect.",
    "We've had beautiful moments, difficult moments, misunderstandings, challenges and times when things weren't as easy as we wanted them to be.",
    "But through everything, one thing has continued to matter to me: us.",
    "I am grateful for the moments we've shared, the laughter, the conversations, the little things that might seem ordinary but mean so much to me.",
    "Thank you for being part of my life.",
    "Thank you for your patience, your love, your presence and the moments when you've stood by me.",
    "I know I am not perfect, and I know there are things we can both continue to learn and improve.",
    "But I want you to know that I genuinely value what we have.",
    "I don't just want beautiful moments with you. I want to build something meaningful with you.",
    "I want us to grow together, understand each other better, support each other's dreams and become better people along the way.",
    "I want more laughter, more adventures, more conversations, more memories and more reasons to smile.",
    "When things become difficult, I hope we remember why we chose each other.",
    "I hope we continue to communicate, forgive, learn and never stop making an effort.",
    "Christabel, you are special to me in ways I may not always know how to express.",
    "I pray that happiness, blessings, peace and beautiful opportunities continue to find you.",
    "I pray that life gives you reasons to smile even on the days when things feel difficult.",
    "And above everything, I hope that what we share continues to grow into something beautiful.",
    "Thank you for being you.",
    "Thank you for being part of my story.",
    "And thank you for giving me memories I will always cherish.",
    "I love you, Christabel."
  ];
  const finalLines = [
    "One last thing, Christabel...",
    "I don't know everything the future holds.",
    "But I know that I want to keep making beautiful memories with you.",
    "Through the good days and the difficult ones.",
    "Through laughter, growth, challenges and new beginnings.",
    "I hope we keep choosing each other.",
    "I hope we never stop learning how to love each other better.",
    "And I hope this is only the beginning of many beautiful chapters together.",
    "Here's to us, to our memories, to our future, and to everything beautiful still waiting for us."
  ];

  let sceneIndex = 0, memoryIndex = 0, masterVolume = Number(volumeControl.value), muted = false;
  let audioContext, musicGain, musicTimer, musicNodes = [];
  let voicePlaying = false, videoPlaying = false, personalAudio, videoPlayer, videoWatch, letterState = null;
  let revealTimers = [];

  const volume = () => (muted ? 0 : masterVolume);
  const button = (label, action, className = "button", attrs = "") =>
    `<button type="button" class="${className}" data-action="${action}" ${attrs}>${label}</button>`;
  const heart = "<span aria-hidden='true'>♥</span>";
  const back = () => `<button type="button" class="scene-back" data-action="back">← Back a moment</button>`;
  const lines = (list) => `<div class="sequence">${list.map((t, i) => `<p class="${i % 2 ? "sequence__soft" : ""}">${t}</p>`).join("")}</div>`;
  const eyebrow = (t) => `<p class="eyebrow">${t}</p>`;
  const actions = (html) => `<div class="actions">${html}</div>`;

  function renderScene(i) {
    switch (i) {
      case 0: return eyebrow("A small story, just for you") + lines(["Hey, Christabel...", "Yes, you.", "Someone has prepared something special for you.", "Something that comes straight from the heart."]) + actions(button(`Discover your surprise ${heart}`, "begin"));
      case 1: return back() + eyebrow("Before we continue") + lines(["Before we continue...", "I have something special waiting for you.", "But first, I need to ask you something.", "Are you really ready to discover what someone has been keeping in his heart?"]) + actions(button(`I'm curious ${heart}`, "curious") + button("Of course, show me!", "ready", "button button--quiet"));
      case 2: return back() + eyebrow("A moment more") + lines(["Wait a little...", "Because this isn't just another message.", "It's something personal.", "It's something from Emmanuel.", "Would you like to open it?"]) + actions(button(`Open my surprise ${heart}`, "open"));
      case 3: return back() + eyebrow("A note before the memories") + lines(["Christabel...", "There are some things I want you to know.", "And there are some words I want you to hear in my own voice.", "Whenever you're ready, we'll begin with a voice note from Emmanuel."]) + actions(button(`I'm ready to listen ${heart}`, "voice-intro"));
      case 4: return back() + eyebrow("A voice, from his heart to yours") + `<h2>Press play when you're ready.</h2><div class="audio-card">
        <div class="waveform" id="waveform" aria-hidden="true">${Array.from({ length: 31 }, (_, n) => `<span style="--i:${n}"></span>`).join("")}</div>
        <audio id="personal-audio" preload="metadata"></audio>
        <div class="media-controls">${button("Play voice note", "play-voice")}${button("Replay", "replay-voice", "button button--quiet", "disabled")}</div>
        <input class="media-progress" id="voice-progress" type="range" min="0" max="100" value="0" aria-label="Voice note progress" disabled>
        <p class="audio-card__note" id="voice-status" role="status">Loading Emmanuel's voice note...</p></div>` + actions(button(`Continue our story ${heart}`, "after-voice", "button button--quiet"));
      case 5: return back() + eyebrow("A little film of us") + lines(["Some moments are too beautiful to forget...", "And some memories deserve to be watched again."]) + actions(button(`Watch our memory ${heart}`, "video"));
      case 6: return back() + eyebrow("One of our moments") + `<h2>Take your time.</h2>
        <div class="memory-frame video-frame"><video id="memory-video" controls playsinline preload="auto" aria-label="A video memory from Emmanuel and Christabel"></video></div>
        <p class="memory-caption" id="video-caption"></p>` + actions(button("← Previous video", "prev-video", "button button--quiet") + button("Next video →", "next-video", "button button--quiet") + button(`See our memories ${heart}`, "gallery-intro"));
      case 7: return back() + eyebrow("A collection of little moments") + lines(["Every picture tells a story...", "And every memory reminds me how beautiful it is to have you in my life."]) + actions(button(`Take a little look ${heart}`, "gallery"));
      case 8: {
        const last = memoryIndex === imageFiles.length - 1;
        return back() + eyebrow(`Our memories · ${memoryIndex + 1} of ${imageFiles.length}`) + `<h2>A moment to keep.</h2>
          <figure class="memory-frame"><img id="memory-photo" alt="A photograph shared by Emmanuel for Christabel">
          <figcaption class="memory-placeholder" id="photo-placeholder" hidden><div><strong>Photo not available</strong><code>${imageFiles[memoryIndex]}</code></div></figcaption></figure>
          <p class="memory-caption">A memory from Emmanuel, kept just as it is.</p>` + actions((last ? "" : button("Next memory →", "next-memory")) + button(`Read what is in my heart ${heart}`, "letter", last ? "button" : "button button--quiet"));
      }
      case 9: return back() + eyebrow("A letter, from my heart") + `<h2>My beautiful <em>Christabel.</em></h2>
        <div id="letter-panel" class="letter-panel" aria-label="Love letter, revealed as it is read"></div>
        <div class="letter-tools">${button("Pause reading", "pause-letter", "button button--quiet")}${button("Replay letter", "replay-letter", "button button--quiet")}${button("Manual: off", "manual-letter", "button button--quiet")}${button("Narration: on", "toggle-narration", "button button--quiet")}</div>
        <p id="letter-status" class="letter-status" role="status" aria-live="polite"></p>` + actions(button("Skip to the final scene", "final", "button button--text"));
      default: return back() + eyebrow("One last thing") + lines(finalLines) + `<div class="final-heart" aria-hidden="true">♥</div>
        <div class="signature">Forever yours,<br>EMMANUEL ${heart}</div>
        <p class="scene-copy">Take all the time you need. This little moment is yours.</p>` + actions(button("Experience it all again ↺", "replay-experience"));
    }
  }

  // Shows the text one line after another, then the buttons.
  function revealScene() {
    const paragraphs = [...sceneRoot.querySelectorAll(".sequence p")];
    if (!paragraphs.length) return;
    const after = [...sceneRoot.querySelectorAll(".final-heart, .signature, .scene-copy, .actions")];
    const all = [...paragraphs, ...after];
    all.forEach((el) => {
      el.style.setProperty("animation", "none", "important");
      el.style.setProperty("transition", "opacity .9s ease, transform .9s ease, visibility .9s", "important");
      show(el, false);
    });
    let delay = 500;
    paragraphs.forEach((p) => {
      revealTimers.push(setTimeout(() => show(p, true), delay));
      delay += Math.min(3200, 1100 + p.textContent.length * 25);
    });
    revealTimers.push(setTimeout(() => after.forEach((el) => show(el, true)), delay));
  }
  function show(el, visible) {
    el.style.setProperty("opacity", visible ? "1" : "0", "important");
    el.style.setProperty("visibility", visible ? "visible" : "hidden", "important");
    el.style.setProperty("transform", visible ? "none" : "translateY(14px)", "important");
  }

  function leaveScene() {
    revealTimers.forEach(clearTimeout);
    revealTimers = [];
    stopLetter();
    clearInterval(videoWatch);
    if (videoPlayer) { videoPlayer.pause(); videoPlayer.removeAttribute("src"); videoPlayer.load(); videoPlayer = null; }
    if (personalAudio) { personalAudio.pause(); personalAudio = null; }
    voicePlaying = videoPlaying = false;
    fadeMusicBack();
  }

  function goTo(index, sound = true) {
    if (index < 0 || index >= sceneNames.length) return;
    leaveScene();
    if (sound) playChime(index > sceneIndex ? 587 : 440);
    sceneIndex = index;
    const percent = Math.round((index / (sceneNames.length - 1)) * 100);
    progressBar.style.width = `${percent}%`;
    progressTrack.setAttribute("aria-valuenow", String(percent));
    progressLabel.textContent = sceneNames[index];
    sceneRoot.className = "scene";
    sceneRoot.innerHTML = renderScene(index);
    sceneRoot.classList.toggle("scene--wide", [4, 6, 8, 9].includes(index));
    revealScene();
    if (index === 4) setupVoice();
    if (index === 6) setupVideo();
    if (index === 8) setupPhoto();
    if (index === 9) startLetter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // One click listener for every button, so none is ever bound twice.
  sceneRoot.addEventListener("click", (event) => {
    const el = event.target.closest("[data-action]");
    if (!el) return;
    const run = {
      "back": () => goTo(sceneIndex - 1),
      "begin": () => { startMusic("opening"); goTo(1); },
      "curious": () => { startMusic("anticipation"); goTo(2); },
      "ready": () => { startMusic("anticipation"); goTo(2); },
      "open": () => goTo(3),
      "voice-intro": () => goTo(4),
      "play-voice": playVoice,
      "replay-voice": () => { if (personalAudio) { personalAudio.currentTime = 0; playVoice(); } },
      "after-voice": () => goTo(5),
      "video": () => { startMusic("memories"); goTo(6); },
      "prev-video": () => videoPlayer && videoPlayer.step(-1),
      "next-video": () => videoPlayer && videoPlayer.step(1),
      "gallery-intro": () => goTo(7),
      "gallery": () => { memoryIndex = 0; goTo(8); },
      "next-memory": () => { memoryIndex++; goTo(8); },
      "letter": () => goTo(9),
      "pause-letter": togglePause,
      "replay-letter": startLetter,
      "manual-letter": toggleManual,
      "toggle-narration": toggleNarration,
      "final": () => goTo(10),
      "replay-experience": restart
    }[el.dataset.action];
    if (run) run();
  });

  function restart() {
    memoryIndex = 0;
    goTo(0, false);
    stopMusic();
  }

  function ensureAudio() {
    if (!audioContext) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioContext = new Ctx();
      musicGain = audioContext.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(audioContext.destination);
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }
  function playChime(frequency) {
    const ctx = ensureAudio();
    if (!ctx || volume() <= 0 || videoPlaying) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, now + 0.2);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055 * volume(), now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(now + 1.15);
  }
  // Music stays silent while the voice note or a video is playing.
  function fadeMusicBack() {
    if (!audioContext) return;
    const level = voicePlaying || videoPlaying ? 0 : volume() * 0.11;
    musicGain.gain.cancelScheduledValues(audioContext.currentTime);
    musicGain.gain.setTargetAtTime(level, audioContext.currentTime, 0.65);
  }
  function stopMusic() {
    clearInterval(musicTimer);
    musicNodes.forEach((n) => { try { n.stop(); } catch (_) {} });
    musicNodes = [];
  }
  function startMusic(mood) {
    const ctx = ensureAudio();
    if (!ctx) return;
    stopMusic();
    const chords = mood === "opening" ? [[146.83, 174.61, 220], [130.81, 164.81, 196]]
      : mood === "anticipation" ? [[130.81, 155.56, 196], [146.83, 174.61, 220]]
      : [[130.81, 164.81, 196], [110, 146.83, 174.61], [123.47, 155.56, 185], [98, 130.81, 164.81]];
    let chord = 0;
    const playChord = () => {
      musicNodes.forEach((n) => { try { n.stop(ctx.currentTime + 0.8); } catch (_) {} });
      musicNodes = chords[chord++ % chords.length].map((frequency, i) => {
        const osc = ctx.createOscillator(), level = ctx.createGain();
        osc.type = i ? "triangle" : "sine";
        osc.frequency.value = frequency;
        level.gain.value = i ? 0.22 : 0.55;
        osc.connect(level).connect(musicGain);
        osc.start();
        return osc;
      });
      fadeMusicBack();
    };
    playChord();
    musicTimer = setInterval(playChord, 6500);
  }

  function setupVoice() {
    personalAudio = $("#personal-audio");
    const audio = personalAudio, status = $("#voice-status"), wave = $("#waveform"), progress = $("#voice-progress");
    const stopped = () => { voicePlaying = false; wave.classList.remove("is-playing"); fadeMusicBack(); };
    audio.onerror = () => { status.textContent = `The voice note could not load. Check ${voiceFile}.`; };
    audio.onloadedmetadata = () => { status.textContent = "Emmanuel's voice note is ready. Press play whenever you like."; };
    audio.ontimeupdate = () => { if (audio.duration) progress.value = String((audio.currentTime / audio.duration) * 100); };
    audio.onplay = () => {
      voicePlaying = true;
      fadeMusicBack();
      wave.classList.add("is-playing");
      status.textContent = "Listening with you...";
      $('[data-action="replay-voice"]').disabled = false;
    };
    audio.onpause = stopped;
    audio.onended = () => { stopped(); status.textContent = "That was from my heart to yours. Continue whenever you're ready."; };
    audio.volume = volume();
    audio.src = voiceFile;
  }
  function playVoice() {
    if (!personalAudio) return;
    personalAudio.play().catch(() => {
      const status = $("#voice-status");
      if (status) status.textContent = "Tap play again. If it still fails, check the audio file.";
    });
  }

  function setupVideo() {
    const video = $("#memory-video"), caption = $("#video-caption");
    videoPlayer = video;
    let current = 0, lastTime = 0, stuck = 0, nudged = false, failures = 0;
    const say = (text) => { caption.textContent = `Video ${current + 1} of ${videoFiles.length}${text ? " · " + text : ""}`; };
    const load = (n) => {
      current = (n + videoFiles.length) % videoFiles.length;
      lastTime = stuck = 0;
      nudged = false;
      video.volume = volume();
      video.muted = muted;
      video.src = videoFiles[current];
      say("");
      video.play().catch(() => say("Press play to watch this memory."));
    };
    video.step = (direction) => { failures = 0; load(current + direction); };
    video.onplaying = () => { videoPlaying = true; failures = 0; fadeMusicBack(); say(""); };
    video.onpause = () => { videoPlaying = false; fadeMusicBack(); };
    video.onwaiting = () => say("Loading...");
    video.onended = () => {
      if (current < videoFiles.length - 1) load(current + 1);
      else caption.textContent = "Every beautiful moment means something to me. And I hope we have countless more.";
    };
    video.onerror = () => {
      if (!video.getAttribute("src")) return;
      if (++failures < videoFiles.length && current < videoFiles.length - 1) load(current + 1);
      else say("This video could not play. Please check the file.");
    };
    // If a video freezes: jump forward a little, then move to the next one.
    videoWatch = setInterval(() => {
      if (video.paused || video.ended || video.seeking) return;
      stuck = video.currentTime === lastTime ? stuck + 1 : 0;
      lastTime = video.currentTime;
      const stillDownloading = video.networkState === 2 && video.readyState < 3;
      if (stuck >= (stillDownloading ? 30 : 5)) {
        stuck = 0;
        if (!nudged) { nudged = true; video.currentTime += 0.5; video.play().catch(() => {}); }
        else if (current < videoFiles.length - 1) load(current + 1);
        else say("This video stopped. Tap Previous video or continue.");
      }
    }, 1000);
    load(0);
  }

  function setupPhoto() {
    const photo = $("#memory-photo");
    photo.onerror = () => { photo.hidden = true; $("#photo-placeholder").hidden = false; };
    photo.src = imageFiles[memoryIndex];
  }

  function stopLetter() {
    if (letterState) letterState.timers.forEach(clearTimeout);
    if (letterState) letterState.token++;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }
  function startLetter() {
    stopLetter();
    $("#letter-panel").innerHTML = "";
    const sentences = letter.flatMap((p) => p.match(/[^.!?]+[.!?]*/g).map((s) => s.trim()));
    letterState = { sentences, index: 0, paused: false, manual: false, waiting: false, narration: true, token: 0, timers: [], line: null };
    $('[data-action="pause-letter"]').textContent = "Pause reading";
    $('[data-action="manual-letter"]').textContent = "Manual: off";
    $('[data-action="toggle-narration"]').textContent = "Narration: on";
    readLine();
  }
  // Types the current line and reads it aloud; moves on when both are done.
  function readLine() {
    const state = letterState, status = $("#letter-status"), panel = $("#letter-panel");
    if (!state || !panel || state.paused || state.waiting) return;
    if (state.index >= state.sentences.length) {
      status.textContent = "I love you, Christabel. Take a little moment before the last scene.";
      $('[data-action="final"]').textContent = "Continue to the final scene";
      playChime(659);
      return;
    }
    const text = state.sentences[state.index], token = ++state.token;
    if (!state.line) { state.line = document.createElement("p"); panel.append(state.line); }
    const line = state.line;
    line.className = "letter-line is-active";
    status.textContent = "Reading, gently...";
    const canSpeak = state.narration && "speechSynthesis" in window && !!window.SpeechSynthesisUtterance;
    let typed = false, spoken = !canSpeak, done = false, shown = 0;
    const later = (fn, ms) => state.timers.push(setTimeout(fn, ms));
    const finish = () => {
      if (done || token !== state.token || !typed || !spoken) return;
      done = true;
      line.className = "letter-line is-read";
      state.line = null;
      state.index++;
      if (state.manual) {
        state.waiting = true;
        $('[data-action="manual-letter"]').textContent = "Continue to next line";
      } else later(readLine, 500);
    };
    const type = () => {
      if (token !== state.token) return;
      shown = Math.min(text.length, shown + 2);
      line.textContent = text.slice(0, shown);
      panel.scrollTop = panel.scrollHeight;
      if (shown < text.length) later(type, 70);
      else later(() => { typed = true; finish(); }, canSpeak ? 200 : 1200 + text.length * 25);
    };
    if (canSpeak) {
      const speech = new SpeechSynthesisUtterance(text);
      speech.rate = 0.91;
      speech.volume = volume();
      speech.onend = speech.onerror = () => { spoken = true; finish(); };
      window.speechSynthesis.speak(speech);
      later(() => { spoken = true; finish(); }, 3000 + text.length * 110);
    }
    type();
  }
  function togglePause() {
    if (!letterState) return;
    letterState.paused = !letterState.paused;
    $('[data-action="pause-letter"]').textContent = letterState.paused ? "Resume reading" : "Pause reading";
    if (letterState.paused) { stopLetter(); $("#letter-status").textContent = "Paused. Resume when you feel ready."; }
    else readLine();
  }
  function toggleNarration() {
    if (!letterState) return;
    letterState.narration = !letterState.narration;
    $('[data-action="toggle-narration"]').textContent = letterState.narration ? "Narration: on" : "Narration: off";
    stopLetter();
    readLine();
  }
  function toggleManual() {
    const state = letterState;
    if (!state) return;
    if (state.waiting) state.waiting = false;
    else state.manual = !state.manual;
    $('[data-action="manual-letter"]').textContent = state.manual ? "Manual: on" : "Manual: off";
    if (!state.waiting && !state.line) { stopLetter(); readLine(); }
  }

  function applyVolume() {
    if (personalAudio) personalAudio.volume = volume();
    if (videoPlayer) { videoPlayer.volume = volume(); videoPlayer.muted = muted; }
    fadeMusicBack();
  }
  volumeControl.addEventListener("input", () => { masterVolume = Number(volumeControl.value); applyVolume(); });
  muteButton.addEventListener("click", () => {
    muted = !muted;
    muteButton.setAttribute("aria-pressed", String(muted));
    muteButton.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound");
    applyVolume();
  });
  motionButton.addEventListener("click", () => {
    const paused = document.documentElement.classList.toggle("motion-paused");
    motionButton.setAttribute("aria-pressed", String(paused));
    motionButton.setAttribute("aria-label", paused ? "Resume animations" : "Pause animations");
  });
  $("#restart-button").addEventListener("click", restart);

  goTo(0, false);
})();
