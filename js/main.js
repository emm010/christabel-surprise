(() => {
  "use strict";

  const sceneRoot = document.querySelector("#scene");
  const progressBar = document.querySelector("#progress-bar");
  const progressTrack = document.querySelector("#progress-track");
  const progressLabel = document.querySelector("#progress-label");
  const volumeControl = document.querySelector("#volume");
  const muteButton = document.querySelector("#mute-button");
  const motionButton = document.querySelector("#motion-button");
  const imageFiles = [
    "assets/images/1001435983.jpg",
    "assets/images/1001435960.jpg",
    "assets/images/1001435981.jpg"
  ];
  const finalImage = "assets/images/20251020_163923.jpg";
  const voiceFile = "assets/audio/emmanuel-voice.m4a";
  const videoFiles = [
  "assets/video/emmanuel-christabel.mp4",
  "assets/video/20251013_180447.mp4",
  "assets/video/2026-05-08-153050143.mp4",
  "assets/video/Snapchat-458497494.mp4"
];
  const mediaAssets = {
  voice: true,
  video: true,
  photos: [true, true, true]
};
  const sceneNames = [
    "A little surprise", "Before we continue", "A moment more", "One question",
    "Congratulations", "A moment to keep", "A note before the memories", "His voice",
    "A little film of us", "One of our moments", "A collection of little moments",
    "Our memories", "A letter, from my heart", "One last thing"
  ];
  const answerReactions = [
    "I knew you'd say yes, Christabel. My forever person—and my favourite source of wahala. 😂❤️",
    "The fine print is simple: unlimited love, plenty of laughter, and Emmanuel's wahala for life. 😭😂",
    "Caught me! But the only catch is that I'm keeping you close and loving you forever. 😂❤️",
    "Then the case is closed, Christabel. I'm keeping the girl who's already stolen my heart. 🥰❤️"
  ];
  const letterParagraphs = [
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

  let sceneIndex = 0;
  let memoryIndex = 0;
  let selectedAnswer = null;
  let audioContext;
  let musicNodes = [];
  let musicGain;
  let musicTimer;
  let sceneTimers = [];
  let videoTimer;
  let masterVolume = Number(volumeControl.value);
  let muted = false;
  let voicePlaying = false;
  let letterState = null;
  let personalAudio;
  let videoPlayer;

  function safeText(value) {
    const node = document.createElement("span");
    node.textContent = value;
    return node.innerHTML;
  }

  function button(label, action, className = "button", attributes = "") {
    return `<button type="button" class="${className}" data-action="${action}" ${attributes}>${label}</button>`;
  }

  function setProgress(index) {
    const percent = Math.round((index / (sceneNames.length - 1)) * 100);
    progressBar.style.width = `${percent}%`;
    progressTrack.setAttribute("aria-valuenow", String(percent));
    progressLabel.textContent = sceneNames[index] || "A little surprise";
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function clearSceneTimers() {
    sceneTimers.forEach((timer) => clearTimeout(timer));
    sceneTimers = [];
  }

  function scheduleSceneTimer(callback, delay) {
    const timer = window.setTimeout(callback, delay);
    sceneTimers.push(timer);
    return timer;
  }

  function leaveCurrentScene() {
    clearSceneTimers();
    if (videoTimer) {
      clearInterval(videoTimer);
      videoTimer = null;
    }
    if (letterState) {
      letterState.cancelled = true;
      if (letterState.timer) clearTimeout(letterState.timer);
      if (letterState.fallbackTimer) clearTimeout(letterState.fallbackTimer);
      letterState = null;
    }
    if (sceneIndex === 9 && videoPlayer && !videoPlayer.paused) videoPlayer.pause();
    stopSpeech();
  }

  function goTo(index, { sound = true, direction = 1 } = {}) {
    if (index < 0 || index >= sceneNames.length) return;
    if (sceneIndex === 7 && personalAudio && !personalAudio.paused) {
      personalAudio.pause();
      voicePlaying = false;
      fadeMusicBack();
    }
    leaveCurrentScene();
    if (sound) playChime(direction === 1 ? 587 : 440);
    sceneIndex = index;
    setProgress(index);
    sceneRoot.className = "scene";
    sceneRoot.innerHTML = renderScene(index);
    sceneRoot.classList.toggle("scene--celebration", index === 4);
    sceneRoot.classList.toggle("scene--wide", [7, 9, 11, 12].includes(index));
    bindScene(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function backButton() {
    return `<button type="button" class="scene-back" data-action="back">← Back a moment</button>`;
  }

  function renderScene(index) {
    switch (index) {
      case 0:
        return `<p class="eyebrow">A small story, just for you</p>
          <div class="sequence"><p>Hey, Christabel...</p><p class="sequence__soft">Yes, you.</p>
          <p>Someone has prepared something special for you.</p><p class="sequence__soft">Something that comes straight from the heart.</p></div>
          <div class="actions">${button("Discover your surprise <span aria-hidden='true'>♥</span>", "begin")}</div>`;
      case 1:
        return `${backButton()}<p class="eyebrow">Before we continue</p><div class="sequence">
          <p>Before we continue...</p><p class="sequence__soft">I have something special waiting for you.</p>
          <p>But first, I need to ask you something.</p></div>
          <h2 style="margin-top:27px">Are you really ready to discover what someone has been keeping in his heart?</h2>
          <div class="actions">${button("I'm curious <span aria-hidden='true'>♥</span>", "curious")}
          ${button("Of course, show me!", "ready", "button button--quiet")}</div>`;
      case 2:
        return `${backButton()}<p class="eyebrow">A moment more</p><div class="sequence">
          <p>Wait a little...</p><p class="sequence__soft">Because this isn't just another message.</p>
          <p>It's something personal.</p><p class="sequence__soft">It's something from Emmanuel.</p></div>
          <h2 style="margin-top:27px">Would you like to open it?</h2>
          <div class="actions">${button("Open my surprise <span aria-hidden='true'>♥</span>", "open")}</div>`;
      case 3:
        return selectedAnswer === null
          ? `${backButton()}<p class="eyebrow">One playful question</p>
            <h2 class="question-prompt">Christabel, are you really ready for what comes next? Because I hope you know that Emmanuel isn't planning to let you go anytime soon! 😂❤️</h2>
            <div class="answer-list" aria-label="Choose your answer">
              ${button("Of course! I'm ready for forever with Emmanuel. ❤️", "answer-0", "button answer-button")}
              ${button("Wait ooo, what exactly am I signing up for? 😭", "answer-1", "button answer-button")}
              ${button("I knew there was a catch! 😂", "answer-2", "button answer-button")}
              ${button("Too late, I've already fallen for him. 🥰", "answer-3", "button answer-button")}
            </div>`
          : `${backButton()}<p class="eyebrow">I had a feeling, Christabel...</p>
            <h2 class="answer-reaction">${answerReactions[selectedAnswer]}</h2>
            <div class="actions">${button("Continue <span aria-hidden='true'>♥</span>", "continue-to-congrats")}</div>`;
      case 4:
        return `<div class="celebration" aria-hidden="true">
            ${Array.from({ length: 28 }, (_, i) => `<span class="confetti" style="left:${(i * 37) % 100}%;animation-delay:-${((i * 43) % 500) / 100}s;--drift:${((i * 29) % 120) - 60}px"></span>`).join("")}
            ${Array.from({ length: 8 }, (_, i) => `<span class="celebration-heart" style="left:${(i * 43 + 8) % 100}%;animation-delay:-${((i * 7) % 40) / 10}s">♥</span>`).join("")}
            ${Array.from({ length: 8 }, (_, i) => `<span class="celebration-sparkle" style="left:${(i * 31 + 16) % 100}%;top:${(i * 23 + 9) % 85}%;animation-delay:-${((i * 9) % 40) / 10}s">✦</span>`).join("")}
          </div>
          <div class="congratulations">
            <h1>CONGRATULATIONS, CHRISTABEL! 🎉❤️</h1>
            <p>You've officially been stuck with Emmanuel forever! 😂</p>
            <p>No refunds. No exchanges. You're keeping me!</p>
            <p>Here's to genuine love, endless laughter and a lifetime of Emmanuel's wahala. ❤️</p>
          </div>`;
      case 5:
        return `${backButton()}<p class="eyebrow">A moment to keep</p>
          <figure class="final-photo-frame"><img src="${finalImage}" alt="A favourite photograph of Christabel and Emmanuel together"></figure>
          <div class="actions">${button("Continue <span aria-hidden='true'>♥</span>", "show-note")}</div>`;
      case 6:
        return `${backButton()}<p class="eyebrow">A note before the memories</p>
          <div class="sequence"><p>Christabel...</p><p class="sequence__soft">There are some things I want you to know.</p>
          <p>And there are some words I want you to hear in my own voice.</p></div>
          <p class="scene-copy">Whenever you're ready, we'll begin with a voice note from Emmanuel.</p>
          <div class="actions">${button("I'm ready to listen ❤️", "voice-intro")}</div>`;
      case 7:
        return `${backButton()}<p class="eyebrow">A voice, from his heart to yours</p>
          <h2>Press play when you're ready.</h2><div class="audio-card">
          <div class="waveform" id="waveform" aria-hidden="true">${Array.from({ length: 31 }, (_, i) => `<span style="--i:${i}"></span>`).join("")}</div>
          <audio id="personal-audio" preload="metadata"></audio>
          <div class="media-controls">${button("Play voice note", "play-voice")}
          ${button("Replay", "replay-voice", "button button--quiet", "disabled")}</div>
          <input class="media-progress" id="voice-progress" type="range" min="0" max="100" value="0" aria-label="Voice note progress" disabled>
          <p class="audio-card__note" id="voice-status" role="status">Emmanuel's original recording will play here when <code>${voiceFile}</code> is added.</p>
          </div><div class="actions">${button("Continue our story <span aria-hidden='true'>♥</span>", "after-voice", "button button--quiet")}</div>`;
      case 8:
        return `${backButton()}<p class="eyebrow">A little film of us</p><div class="sequence">
          <p>Some moments are too beautiful to forget...</p><p class="sequence__soft">And some memories deserve to be watched again.</p></div>
          <div class="actions">${button("Watch our memory <span aria-hidden='true'>♥</span>", "video")}</div>`;
      case 9:
        return `${backButton()}<p class="eyebrow">One of our moments</p><h2>Take your time.</h2>
          <div class="memory-frame video-frame" id="video-frame"><video id="memory-video" controls playsinline preload="metadata" aria-label="A video memory from Emmanuel and Christabel"></video>
          <div class="memory-placeholder" id="video-placeholder" hidden><div><strong>Video not added yet</strong>Add Emmanuel's original video at <code>${videoFiles[0]}</code>.</div></div></div>
          <p class="memory-caption" id="video-caption">A memory, just as it happened.</p>
          <div class="actions">${button("See our memories <span aria-hidden='true'>♥</span>", "gallery-intro")}</div>`;
      case 10:
        return `${backButton()}<p class="eyebrow">A collection of little moments</p><div class="sequence">
          <p>Every picture tells a story...</p>
          <p class="sequence__soft">And every memory reminds me how beautiful it is to have you in my life.</p></div>
          <div class="actions">${button("Take a little look <span aria-hidden='true'>♥</span>", "gallery")}</div>`;
      case 11:
        return `${backButton()}<p class="eyebrow">Our memories · ${memoryIndex + 1} of ${imageFiles.length}</p>
          <h2 id="memory-heading">A moment to keep.</h2>
          <figure class="memory-frame" id="photo-frame"><img id="memory-photo" alt="A photograph shared by Emmanuel for Christabel">
          <figcaption class="memory-placeholder" id="photo-placeholder" hidden><div><strong>Photo not available here</strong><code>${imageFiles[memoryIndex]}</code><br>Add Emmanuel's original photo to this path.</div></figcaption></figure>
          <p class="memory-caption" id="photo-caption">A memory from Emmanuel, kept just as it is.</p>
          <div class="actions">${button(memoryIndex === imageFiles.length - 1 ? "Read what is in my heart <span aria-hidden='true'>♥</span>" : "Next memory <span aria-hidden='true'>→</span>", "next-memory")}
          ${button("Read what is in my heart <span aria-hidden='true'>♥</span>", "letter", "button button--quiet")}</div>`;
      case 12:
        return `${backButton()}<p class="eyebrow">A letter, from my heart</p><h2>My beautiful <em>Christabel.</em></h2>
          <div id="letter-panel" class="letter-panel" aria-label="Love letter, revealed as it is read"></div>
          <div class="letter-tools">
          ${button("Pause reading", "pause-letter", "button button--quiet")}
          ${button("Replay letter", "replay-letter", "button button--quiet")}
          ${button("Manual: off", "manual-letter", "button button--quiet", "aria-pressed='false'")}
          ${button("Narration: on", "toggle-narration", "button button--quiet", "aria-pressed='true'")}
          </div><p id="letter-status" class="letter-status" role="status" aria-live="polite"></p>
          <div class="actions">${button("Skip to the final scene", "final", "button button--text")}</div>`;
      case 13:
        return `${backButton()}<p class="eyebrow">One last thing</p><div class="sequence">
          ${finalLines.map((line, i) => `<p class="${i % 2 ? "sequence__soft" : ""}">${safeText(line)}</p>`).join("")}
          </div><div class="final-heart" aria-hidden="true">♥</div>
          <div class="signature">Forever yours,<br>EMMANUEL <span aria-hidden="true">♥</span></div>
          <p class="scene-copy">Take all the time you need. This little moment is yours.</p>
          <div class="actions">${button("Experience it all again <span aria-hidden='true'>↺</span>", "replay-experience")}</div>`;
      default:
        return `<p class="eyebrow">With all my love</p><h1>For Christabel</h1>`;
    }
  }

  function bindScene(index) {
    if (index === 4) {
      scheduleSceneTimer(() => {
        if (sceneIndex === 4) goTo(5, { sound: false });
      }, 8000);
    }
    const sequence = sceneRoot.querySelector(".sequence");
    if (sequence) {
      const lines = [...sequence.querySelectorAll("p")];
      const actions = sceneRoot.querySelector(".actions");
      const extraText = [1, 2, 6].includes(index)
  ? [...sceneRoot.querySelectorAll(":scope > h2, :scope > .scene-copy")]
  : [];

extraText.forEach((element) => {
  element.style.opacity = "0";
  element.style.transition = "opacity .9s ease";
});
      const finalDetails = index === 13
        ? [...sceneRoot.querySelectorAll(".final-heart, .signature, .scene-copy")]
        : [];
      finalDetails.forEach((element) => {
        element.style.opacity = "0";
        element.style.transition = "opacity .9s ease";
      });
      if (actions) {
        actions.style.opacity = "0";
        actions.style.pointerEvents = "none";
        actions.style.transition = "opacity .7s ease";
        actions.querySelectorAll("button").forEach((buttonEl) => { buttonEl.disabled = true; });
      }
      // FIX: hide every line first (including the 4th), so the stylesheet cannot show one early.
      lines.forEach((line) => {
        line.classList.add("sequence__pending");
        line.style.setProperty("animation", "none", "important");
        line.style.setProperty("opacity", "0", "important");
        line.style.setProperty("transition", "opacity .9s ease", "important");
      });
      lines.forEach((line, lineIndex) => {
        scheduleSceneTimer(() => {
          if (!sceneRoot.contains(line)) return;
          line.classList.remove("sequence__pending");
          line.classList.add("sequence__revealed");
          line.style.setProperty("opacity", "1", "important");
          if (lineIndex === lines.length - 1 && actions) {
            scheduleSceneTimer(() => {
              if (!sceneRoot.contains(actions)) return;
              actions.style.opacity = "1";
              actions.style.pointerEvents = "";
              actions.querySelectorAll("button").forEach((buttonEl) => { buttonEl.disabled = false; });
              finalDetails.forEach((element) => { element.style.opacity = "1"; });
              extraText.forEach((element) => { element.style.opacity = "1"; });
            }, 550);
          }
        }, 2000 * (lineIndex + 1));
      });
    }
    sceneRoot.querySelectorAll("[data-action]").forEach((el) => {
      el.addEventListener("click", () => handleAction(el.dataset.action));
    });
    if (index === 7) setupVoice();
    if (index === 9) setupVideo();
    if (index === 11) setupPhoto();
    if (index === 12) startLetter();
  }

  function handleAction(action) {
    switch (action) {
      case "back": goTo(sceneIndex - 1, { direction: -1 }); break;
      case "begin": startAudio(); startMusic("opening"); goTo(1); break;
      case "curious": startMusic("anticipation"); playChime(698); goTo(2); break;
      case "ready": startMusic("anticipation"); playChime(494); goTo(2); break;
      case "open": playChime(784); goTo(3); break;
      case "answer-0":
      case "answer-1":
      case "answer-2":
      case "answer-3":
        selectedAnswer = Number(action.slice("answer-".length));
        goTo(3, { sound: false });
        break;
      case "continue-to-congrats": goTo(4); break;
      case "show-note": goTo(6); break;
      case "voice-intro": startAudio(); goTo(7); break;
      case "play-voice": playVoice(); break;
      case "replay-voice": replayVoice(); break;
      case "after-voice": fadeMusicBack(); goTo(8); break;
      case "video": startMusic("memories"); goTo(9); break;
      case "gallery-intro": goTo(10); break;
      case "gallery": memoryIndex = 0; goTo(11); break;
      case "next-memory":
        if (memoryIndex < imageFiles.length - 1) {
          memoryIndex++;
          goTo(11, { sound: true });
        } else goTo(12);
        break;
      case "letter": goTo(12); break;
      case "pause-letter": toggleLetterPause(); break;
      case "replay-letter": startLetter(true); break;
      case "manual-letter": toggleManualReading(); break;
      case "toggle-narration": toggleNarration(); break;
      case "final": goTo(13); break;
      case "replay-experience":
        memoryIndex = 0;
        selectedAnswer = null;
        fadeMusic(0);
        goTo(0);
        break;
    }
  }

  function ensureAudioContext() {
    if (!audioContext) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      audioContext = new AudioContext();
      musicGain = audioContext.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(audioContext.destination);
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }

  function startAudio() {
    ensureAudioContext();
  }

  function playChime(frequency = 587) {
    const ctx = ensureAudioContext();
    if (!ctx || muted || masterVolume <= 0) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.5, ctx.currentTime + .2);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.055 * masterVolume, ctx.currentTime + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.1);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 1.15);
  }

  function stopMusicNodes() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    musicNodes.forEach((node) => {
      try { node.stop(); } catch (_) { /* A node may already have stopped. */ }
    });
    musicNodes = [];
  }

  function startMusic(mood) {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    stopMusicNodes();
    const chordSets = mood === "opening"
      ? [[146.83, 174.61, 220], [130.81, 164.81, 196], [146.83, 185, 220], [130.81, 164.81, 196]]
      : mood === "anticipation"
        ? [[130.81, 155.56, 196], [146.83, 174.61, 220], [164.81, 196, 246.94], [146.83, 174.61, 220]]
        : [[130.81, 164.81, 196], [110, 146.83, 174.61], [123.47, 155.56, 185], [98, 130.81, 164.81]];
    let chord = 0;
    const playChord = () => {
      if (!audioContext || !musicGain) return;
      musicNodes.forEach((node) => {
        try { node.stop(ctx.currentTime + .9); } catch (_) { /* Already stopping. */ }
      });
      musicNodes = [];
      const fadeAt = ctx.currentTime;
      musicGain.gain.cancelScheduledValues(fadeAt);
      musicGain.gain.setTargetAtTime(muted || voicePlaying ? 0 : masterVolume * .11, fadeAt, .8);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1800, fadeAt);
      filter.Q.value = .35;
      filter.connect(musicGain);

      const chordSet = chordSets[chord % chordSets.length];
      chordSet.forEach((frequency, index) => {
        const oscillator = ctx.createOscillator();
        const level = ctx.createGain();
        oscillator.type = index === 0 ? "sine" : "triangle";
        oscillator.frequency.setValueAtTime(frequency, fadeAt);
        oscillator.detune.setValueAtTime(index === 1 ? -4 : index === 2 ? 4 : 0, fadeAt);
        level.gain.setValueAtTime(.0001, fadeAt);
        level.gain.exponentialRampToValueAtTime(index === 0 ? .24 : .09, fadeAt + 1.2);
        level.gain.exponentialRampToValueAtTime(.0001, fadeAt + 5.2);
        oscillator.connect(level).connect(filter);
        oscillator.start(fadeAt);
        oscillator.stop(fadeAt + 5.4);
        musicNodes.push(oscillator);
      });

      const melody = [0, 2, 1, 4, 3, 2, 5, 4];
      const melodyScale = chordSet.map((frequency) => frequency * 2);
      const melodyIndex = chord % melody.length;
      [0, 1, 2].forEach((step) => {
        const frequency = melodyScale[melody[(melodyIndex + step * 2) % melody.length] % melodyScale.length] || melodyScale[0];
        const noteAt = fadeAt + .8 + step * 1.35;
        const oscillator = ctx.createOscillator();
        const level = ctx.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, noteAt);
        level.gain.setValueAtTime(.0001, noteAt);
        level.gain.exponentialRampToValueAtTime(.105, noteAt + .12);
        level.gain.exponentialRampToValueAtTime(.0001, noteAt + 1.18);
        oscillator.connect(level).connect(filter);
        oscillator.start(noteAt);
        oscillator.stop(noteAt + 1.25);
        musicNodes.push(oscillator);
      });
      chord++;
    };
    playChord();
    musicTimer = setInterval(playChord, 5200);
  }

  function fadeMusic(value) {
    if (!audioContext || !musicGain) return;
    const now = audioContext.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setTargetAtTime(value, now, .65);
  }

  function fadeMusicBack() {
    if (audioContext && musicNodes.length) fadeMusic(muted || voicePlaying ? 0 : masterVolume * .11);
  }

  function setupVoice() {
    personalAudio = document.querySelector("#personal-audio");
    if (!personalAudio || personalAudio.dataset.voiceSetup === "true") return;
    personalAudio.dataset.voiceSetup = "true";
    const status = document.querySelector("#voice-status");
    const waveform = document.querySelector("#waveform");
    const play = sceneRoot.querySelector('[data-action="play-voice"]');
    const replay = sceneRoot.querySelector('[data-action="replay-voice"]');
    const progress = document.querySelector("#voice-progress");
    personalAudio.addEventListener("error", () => {
      status.textContent = `Recording not found. Add Emmanuel's original, unedited voice note to ${voiceFile}; this player will then work here.`;
      play.disabled = true;
    }, { once: true });
    if (mediaAssets.voice) {
      personalAudio.src = voiceFile;
      personalAudio.load();
    } else {
      status.textContent = `Recording not found. Add Emmanuel's original, unedited voice note to ${voiceFile}; this player will then work here.`;
      play.disabled = true;
    }
    personalAudio.addEventListener("loadedmetadata", () => {
      status.textContent = "Emmanuel's original voice note is ready. Press play whenever you like.";
    });
    personalAudio.addEventListener("timeupdate", () => {
      if (Number.isFinite(personalAudio.duration) && personalAudio.duration > 0) {
        progress.value = String((personalAudio.currentTime / personalAudio.duration) * 100);
      }
    });
    personalAudio.addEventListener("play", () => {
      voicePlaying = true;
      personalAudio.volume = muted ? 0 : masterVolume;
      fadeMusic(0);
      waveform.classList.add("is-playing");
      status.textContent = "Listening with you...";
      replay.disabled = false;
    });
    personalAudio.addEventListener("pause", () => {
      voicePlaying = false;
      waveform.classList.remove("is-playing");
      fadeMusicBack();
    });
    personalAudio.addEventListener("ended", () => {
      voicePlaying = false;
      waveform.classList.remove("is-playing");
      status.textContent = "That was from my heart to yours.";
      fadeMusicBack();
      scheduleSceneTimer(() => {
        if (sceneIndex === 7) {
          fadeMusicBack();
          status.textContent = "That was from my heart to yours. Continue whenever you're ready.";
        }
      }, 1800);
    });
  }

  function playVoice() {
    if (!personalAudio) return;
    startAudio();
    if (!personalAudio.error) {
      fadeMusic(0);
      personalAudio.play().catch(() => {
        const status = document.querySelector("#voice-status");
        if (status) status.textContent = "Your browser could not play this file. Check that the original recording is a supported MP3, M4A, WAV or OGG file.";
      });
    }
  }

  function replayVoice() {
    if (!personalAudio) return;
    personalAudio.currentTime = 0;
    playVoice();
  }
  function setupVideo() {
  videoPlayer = document.querySelector("#memory-video");

  const player = videoPlayer;
  const placeholder = document.querySelector("#video-placeholder");
  const caption = document.querySelector("#video-caption");

  let currentVideoIndex = 0;
  let lastTime = 0;
  let frozenSeconds = 0;
  let nudged = false;

  videoPlayer.volume = muted ? 0 : masterVolume;

  function playCurrentVideo() {
    const videoPath = videoFiles[currentVideoIndex];

    lastTime = 0;
    frozenSeconds = 0;
    nudged = false;

    player.hidden = false;
    placeholder.hidden = true;

    caption.textContent =
      `Video ${currentVideoIndex + 1} of ${videoFiles.length}`;

    player.src = videoPath;
    player.load();

    player.play().catch(() => {
      caption.textContent = "Press play to watch this memory.";
    });
  }

  // FIX: one place that moves on to the next video.
  function playNextVideo() {
    currentVideoIndex++;

    if (currentVideoIndex < videoFiles.length) {
      playCurrentVideo();
    } else {
      currentVideoIndex = videoFiles.length - 1;
      clearInterval(videoTimer);
      videoTimer = null;
      caption.textContent =
        "Every beautiful moment means something to me. And I hope we have countless more.";
    }
  }

  player.addEventListener("ended", playNextVideo);

  // FIX: a video that cannot load no longer blocks the ones after it.
  player.addEventListener("error", () => {
    if (currentVideoIndex < videoFiles.length - 1) {
      playNextVideo();
    } else {
      player.hidden = true;
      placeholder.hidden = false;
      caption.textContent =
        `Could not load ${videoFiles[currentVideoIndex]}. Please check the filename.`;
    }
  });

  // FIX: if a video freezes while playing, skip the bad spot, then go to the next video.
  videoTimer = window.setInterval(() => {
    if (!player.isConnected) {
      clearInterval(videoTimer);
      videoTimer = null;
      return;
    }
    if (player.paused || player.ended || player.seeking) return;

    frozenSeconds = player.currentTime === lastTime ? frozenSeconds + 1 : 0;
    lastTime = player.currentTime;

    const stillDownloading = player.networkState === 2 && player.readyState < 3;
    if (frozenSeconds < (stillDownloading ? 30 : 5)) return;
    frozenSeconds = 0;

    if (!nudged) {
      nudged = true;
      player.currentTime += 1;
    } else {
      playNextVideo();
    }
  }, 1000);

  if (mediaAssets.video && videoFiles.length > 0) {
    playCurrentVideo();
  } else {
    videoPlayer.hidden = true;
    placeholder.hidden = false;
  }
  }

  function setupPhoto() {
    const photo = document.querySelector("#memory-photo");
    const placeholder = document.querySelector("#photo-placeholder");
    const path = imageFiles[memoryIndex];
    if (mediaAssets.photos[memoryIndex]) {
      photo.src = path;
    } else {
      photo.hidden = true;
      placeholder.hidden = false;
    }
    photo.addEventListener("error", () => {
      photo.hidden = true;
      placeholder.hidden = false;
    }, { once: true });
  }

  function sentenceParts(paragraph) {
    return paragraph.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g)?.map((part) => part.trim()).filter(Boolean) || [paragraph];
  }

  function startLetter(reset = false) {
    if (letterState) {
      letterState.cancelled = true;
      if (letterState.timer) clearTimeout(letterState.timer);
    }
    stopSpeech();
    const panel = document.querySelector("#letter-panel");
    if (!panel) return;
    if (reset) panel.innerHTML = "";
    else if (panel.children.length) return;
    const sentences = letterParagraphs.flatMap((paragraph, paragraphIndex) => {
      const parts = sentenceParts(paragraph);
      return parts.map((text, partIndex) => ({
        text: partIndex === parts.length - 1 ? `${text}${paragraphIndex < letterParagraphs.length - 1 ? "" : ""}` : text,
        paragraphEnd: partIndex === parts.length - 1
      }));
    });
    letterState = { sentences, index: 0, paused: false, manual: false, waitingManual: false, narration: true, cancelled: false, timer: null, activeNode: null, currentResume: null };
    sceneRoot.querySelector('[data-action="pause-letter"]').textContent = "Pause reading";
    sceneRoot.querySelector('[data-action="manual-letter"]').textContent = "Manual: off";
    sceneRoot.querySelector('[data-action="manual-letter"]').setAttribute("aria-pressed", "false");
    sceneRoot.querySelector('[data-action="toggle-narration"]').textContent = "Narration: on";
    sceneRoot.querySelector('[data-action="toggle-narration"]').setAttribute("aria-pressed", "true");
    const status = document.querySelector("#letter-status");
    status.textContent = "Your browser's available voice will read the letter as each line appears. You can pause or turn narration off.";
    stepLetter();
  }

  function stepLetter() {
    const state = letterState;
    if (!state || state.cancelled || state.paused || state.waitingManual) return;
    if (state.index >= state.sentences.length) {
      document.querySelector("#letter-status").textContent = "I love you, Christabel. Take a little moment before the last scene.";
      sceneRoot.querySelector('[data-action="final"]').textContent = "Continue to the final scene";
      playChime(659);
      return;
    }
    const item = state.sentences[state.index];
    state.utterance = null;
    const panel = document.querySelector("#letter-panel");
    const status = document.querySelector("#letter-status");
    const line = document.createElement("p");
    line.className = "letter-line is-active";
    line.textContent = "";
    panel.append(line);
    state.activeNode = line;
    panel.querySelectorAll(".is-active").forEach((node) => {
      if (node !== line) node.classList.replace("is-active", "is-read");
    });
    panel.scrollTo({ top: panel.scrollHeight, behavior: "smooth" });
    const reveal = (text) => {
      line.textContent = text;
      panel.scrollTo({ top: panel.scrollHeight, behavior: "smooth" });
    };
    let finished = false;
    const finish = () => {
      if (!letterState || letterState !== state || state.cancelled || state.paused) return;
    if (finished) return;
    finished = true;
    if (state.timer) clearTimeout(state.timer);
    if (state.fallbackTimer) clearTimeout(state.fallbackTimer);
      line.textContent = item.text;
      line.classList.replace("is-active", "is-read");
      state.index++;
      if (state.manual) {
        state.waitingManual = true;
        const manualControl = sceneRoot.querySelector('[data-action="manual-letter"]');
        if (manualControl) manualControl.textContent = "Continue to next line";
        document.querySelector("#letter-status").textContent = "Take your time. Continue to the next line whenever you are ready.";
        return;
      }
      const delay = item.paragraphEnd ? 720 : 360;
      state.timer = window.setTimeout(stepLetter, delay);
    };
    const canSpeak = state.narration && "speechSynthesis" in window && window.SpeechSynthesisUtterance;
    if (canSpeak) {
      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.rate = .91;
      utterance.pitch = 1.02;
      let revealedThrough = 0;
      let gotBoundary = false;
      utterance.onstart = () => {
        if (status?.isConnected) status.textContent = "Reading, gently...";
      };
      utterance.onboundary = (event) => {
        if (event.charIndex >= 0) {
          gotBoundary = true;
          const end = event.name === "word" ? Math.min(item.text.length, event.charIndex + (item.text.slice(event.charIndex).match(/^\S+/)?.[0].length || 1)) : event.charIndex + 1;
          revealedThrough = Math.max(revealedThrough, end);
          reveal(item.text.slice(0, revealedThrough));
        }
      };
      utterance.onend = finish;
      utterance.onerror = (event) => {
        if (event.error === "canceled" || event.error === "interrupted") return;
        if (state.fallbackTimer) clearTimeout(state.fallbackTimer);
        if (status?.isConnected) status.textContent = "Narration isn't available right now; the letter will continue on screen.";
        if (!gotBoundary) typeLine(item.text, reveal, finish);
        else finish();
      };
      window.speechSynthesis.speak(utterance);
      state.utterance = utterance;
      state.fallbackTimer = window.setTimeout(() => {
        if (!gotBoundary && letterState === state && !state.paused && !state.cancelled) typeLine(item.text, reveal, () => {});
      }, 500);
    } else {
      document.querySelector("#letter-status").textContent = "Narration is unavailable in this browser; the letter will appear line by line.";
      typeLine(item.text, reveal, finish);
    }
  }

  function typeLine(text, reveal, finish, fromIndex = 0) {
    let index = fromIndex;
    const state = letterState;
    if (!state) return;
    const type = () => {
      if (letterState !== state || state.cancelled || state.paused) return;
      index = Math.min(text.length, index + (text.length > 100 ? 3 : 2));
      reveal(text.slice(0, index));
      state.currentResume = () => typeLine(text, reveal, finish, index);
      if (index < text.length) state.timer = window.setTimeout(type, 58);
      else state.timer = window.setTimeout(finish, Math.max(1000, text.split(/\s+/).length * 330));
    };
    state.currentResume = () => typeLine(text, reveal, finish, index);
    type();
  }

  function toggleLetterPause() {
    if (!letterState) return;
    letterState.paused = !letterState.paused;
    const pauseButton = sceneRoot.querySelector('[data-action="pause-letter"]');
    if (letterState.paused) {
      if (letterState.timer) clearTimeout(letterState.timer);
      if ("speechSynthesis" in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.pause();
      document.querySelector("#letter-status").textContent = "Paused. Resume when you feel ready.";
      pauseButton.textContent = "Resume reading";
    } else {
      const speechActive = "speechSynthesis" in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending);
      if (speechActive) window.speechSynthesis.resume();
      document.querySelector("#letter-status").textContent = "Reading, gently...";
      pauseButton.textContent = "Pause reading";
      if (!speechActive && letterState.currentResume) letterState.currentResume();
      else if (!speechActive) stepLetter();
    }
  }

  function toggleNarration() {
    if (!letterState) return;
    const wasNarrating = letterState.narration;
    letterState.narration = !wasNarrating;
    const toggle = sceneRoot.querySelector('[data-action="toggle-narration"]');
    toggle.textContent = letterState.narration ? "Narration: on" : "Narration: off";
    toggle.setAttribute("aria-pressed", String(letterState.narration));
    if (wasNarrating) {
      stopSpeech();
      const state = letterState;
      if (state.timer) clearTimeout(state.timer);
      if (state.fallbackTimer) clearTimeout(state.fallbackTimer);
      const item = state.sentences[state.index];
      if (item && state.activeNode) {
        state.activeNode.textContent = item.text;
        state.activeNode.classList.replace("is-active", "is-read");
        state.index++;
        if (state.manual) {
          state.waitingManual = true;
          sceneRoot.querySelector('[data-action="manual-letter"]').textContent = "Continue to next line";
          document.querySelector("#letter-status").textContent = "Narration is off. Continue to the next line whenever you are ready.";
        } else if (!state.paused) {
          state.timer = window.setTimeout(stepLetter, 600);
        }
      } else if (!state.paused) {
        stepLetter();
      }
    } else {
      document.querySelector("#letter-status").textContent = "Narration will resume with the next line.";
    }

  }

  function toggleManualReading() {
    if (!letterState) return;
    if (letterState.waitingManual) {
      letterState.waitingManual = false;
      const control = sceneRoot.querySelector('[data-action="manual-letter"]');
      control.textContent = "Manual: on";
      stepLetter();
      return;
    }
    letterState.manual = !letterState.manual;
    const control = sceneRoot.querySelector('[data-action="manual-letter"]');
    control.textContent = letterState.manual ? "Manual: on" : "Manual: off";
    control.setAttribute("aria-pressed", String(letterState.manual));
  }

  volumeControl.addEventListener("input", () => {
    masterVolume = Number(volumeControl.value);
    if (audioContext && musicGain && !muted && !voicePlaying && musicNodes.length) fadeMusic(masterVolume * .11);
    if (personalAudio) personalAudio.volume = muted ? 0 : masterVolume;
    if (videoPlayer) videoPlayer.volume = muted ? 0 : masterVolume;
  });
  muteButton.addEventListener("click", () => {
    muted = !muted;
    muteButton.setAttribute("aria-pressed", String(muted));
    muteButton.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound");
    if (audioContext && musicGain) fadeMusic(muted || voicePlaying ? 0 : masterVolume * .11);
    if (personalAudio) personalAudio.volume = muted ? 0 : masterVolume;
    if (videoPlayer) videoPlayer.volume = muted ? 0 : masterVolume;
  });
  motionButton.addEventListener("click", () => {
    const paused = document.documentElement.classList.toggle("motion-paused");
    motionButton.setAttribute("aria-pressed", String(paused));
    motionButton.setAttribute("aria-label", paused ? "Resume animations" : "Pause animations");
  });
  document.querySelector("#restart-button").addEventListener("click", () => {
    memoryIndex = 0;
    selectedAnswer = null;
    fadeMusic(0);
    goTo(0, { sound: false });
  });

  goTo(0, { sound: false });
})();
