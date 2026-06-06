const practiceSets = [
  {
    title: "Listen and Repeat",
    mode: "Listen and Repeat",
    topic: "Museum visit",
    scenario: "You are listening to visitor information at a museum. Listen to each sentence and repeat it clearly.",
    instruction: "Listen to each sentence and repeat what the speaker says.",
    note: "Listen to sentences 1-7 and repeat each one.",
    responseSeconds: 12,
    directionAudio: "",
    items: [
      {
        label: "Sentence 1",
        audio: "audio/listen-repeat/S1_1.mp3",
        text: "Is this your first time at our museum?",
      },
      {
        label: "Sentence 2",
        audio: "audio/listen-repeat/S1_2.mp3",
        text: "For modern art visit the eastern wing.",
      },
      {
        label: "Sentence 3",
        audio: "audio/listen-repeat/S1-3.mp3",
        text: "Classical paintings are located on the second floor.",
      },
      {
        label: "Sentence 4",
        audio: "audio/listen-repeat/S1-4.mp3",
        text: "The new exhibit of self portraits is very popular.",
      },
      {
        label: "Sentence 5",
        audio: "audio/listen-repeat/S1-5.mp3",
        text: "We offer group tours of gallery highlights at no extra charge.",
      },
      {
        label: "Sentence 6",
        audio: "audio/listen-repeat/S1-6.mp3",
        text: "Unfortunately, the sculpture hall is currently under renovation.",
      },
      {
        label: "Sentence 7",
        audio: "audio/listen-repeat/S1-7.mp3",
        text: "Our gift shop is running a special promotion on a wide selection of books.",
      },
    ],
  },
  {
    title: "Take an Interview",
    mode: "Take an Interview",
    topic: "Outdoor activities",
    scenario: "You are participating in a research study about outdoor activities.",
    instruction: "Listen to each interview question and speak for up to 45 seconds.",
    note: "Answer interview questions 1-4.",
    responseSeconds: 45,
    directionAudio: "",
    items: [
      {
        label: "Interview Question 1",
        audio: "audio/interview/S2-1.mp3",
        text: "Thank you for your participation. I have some questions about your outdoor activities. First, what kind of outdoor sports do you or your friends generally like to do? For example, do you like hiking, cycling, tennis, or other types of sport?",
      },
      {
        label: "Interview Question 2",
        audio: "audio/interview/S2-2.mp3",
        text: "Thank you. When you participate in your favorite outdoor activity, do you prefer to do it alone? Or do you like to do it together with your family or friends? Why?",
      },
      {
        label: "Interview Question 3",
        audio: "audio/interview/S2-3.mp3",
        text: "Interesting. Next I'd like to get your opinion. Where I live, outdoor activities are becoming increasingly popular. Do you think that in the place you live, the popularity of outdoor activities will increase in the future? Why or why not?",
      },
      {
        label: "Interview Question 4",
        audio: "audio/interview/S2-4.mp3",
        text: "Good points. I just have one more question. Some people believe that outdoor activities are essential for children's physical and mental health. Do you agree with this idea? Or do you think indoor activities can be just as beneficial for children? Explain why you think so.",
      },
    ],
  },
];

const els = {
  sectionLabel: document.querySelector("#sectionLabel"),
  setLabel: document.querySelector("#setLabel"),
  promptTitle: document.querySelector("#promptTitle"),
  promptText: document.querySelector("#promptText"),
  modeLabel: document.querySelector("#modeLabel"),
  progress: document.querySelector("#progress"),
  status: document.querySelector("#status"),
  topMenu: document.querySelector("#topMenu"),
  topPrev: document.querySelector("#topPrev"),
  topNext: document.querySelector("#topNext"),
  practiceMenu: document.querySelector("#practiceMenu"),
  startScreen: document.querySelector("#startScreen"),
  practiceScreen: document.querySelector("#practiceScreen"),
  questionScreen: document.querySelector("#questionScreen"),
  finishScreen: document.querySelector("#finishScreen"),
  questionNo: document.querySelector("#questionNo"),
  instruction: document.querySelector("#instruction"),
  audioNote: document.querySelector("#audioNote"),
  audioPlayer: document.querySelector("#audioPlayer"),
  phaseLabel: document.querySelector("#phaseLabel"),
  largeTimer: document.querySelector("#largeTimer"),
  barFill: document.querySelector("#barFill"),
  directionBtn: document.querySelector("#directionBtn"),
  listenBtn: document.querySelector("#listenBtn"),
  recordBtn: document.querySelector("#recordBtn"),
  questionBtn: document.querySelector("#questionBtn"),
  itemList: document.querySelector("#itemList"),
  recordingBox: document.querySelector("#recordingBox"),
  recordingList: document.querySelector("#recordingList"),
  questionTitle: document.querySelector("#questionTitle"),
  questionList: document.querySelector("#questionList"),
  backToPractice: document.querySelector("#backToPractice"),
  finishList: document.querySelector("#finishList"),
  restartBtn: document.querySelector("#restartBtn"),
};

let currentIndex = 0;
let activeItem = 1;
let mediaRecorder = null;
let stream = null;
let chunks = [];
let timerId = null;
let remaining = 45;
let recordings = [];

function currentSet() {
  return practiceSets[currentIndex];
}

function show(view) {
  els.startScreen.classList.toggle("show", view === "start");
  els.practiceScreen.classList.toggle("hide", view !== "practice");
  els.questionScreen.classList.toggle("show", view === "questions");
  els.finishScreen.classList.toggle("show", view === "finish");
  els.topPrev.disabled = view === "start";
  els.topNext.textContent = view === "finish" ? "Menu" : "Next";
}

function renderMenu() {
  els.practiceMenu.innerHTML = "";
  practiceSets.forEach((set, index) => {
    const button = document.createElement("button");
    button.className = "menu-button";
    button.type = "button";
    button.innerHTML = `<strong>${set.title}</strong><span>${set.topic}</span>`;
    button.addEventListener("click", () => startPractice(index));
    els.practiceMenu.append(button);
  });
}

function renderPractice() {
  const set = currentSet();
  const total = practiceSets.length;
  els.sectionLabel.textContent = set.mode;
  els.setLabel.textContent = set.title;
  els.promptTitle.textContent = set.title;
  els.promptText.innerHTML = `<p>${set.scenario}</p>`;
  els.modeLabel.textContent = set.mode;
  els.progress.textContent = `${currentIndex + 1} / ${total}`;
  els.status.textContent = `${set.responseSeconds} sec`;
  els.questionNo.textContent = set.title;
  els.instruction.textContent = set.instruction;
  els.audioNote.textContent = set.note;
  els.directionBtn.disabled = !set.directionAudio;
  els.phaseLabel.textContent = "Ready";
  els.largeTimer.textContent = "--:--";
  els.barFill.style.width = "0%";
  activeItem = 1;
  recordings = Array.from({ length: set.items.length }, () => null);
  renderItems();
  renderRecordings();
  playItem(1, false);
}

function renderItems() {
  const set = currentSet();
  els.itemList.innerHTML = "";
  set.items.forEach((item, index) => {
    const itemNo = index + 1;
    const row = document.createElement("div");
    row.className = `item-row${itemNo === activeItem ? " active" : ""}`;
    const label = document.createElement("strong");
    label.textContent = item.label;
    const button = document.createElement("button");
    button.className = "action secondary";
    button.type = "button";
    button.textContent = `Listen ${itemNo}`;
    button.addEventListener("click", () => playItem(itemNo, true));
    row.append(label, button);
    els.itemList.append(row);
  });
}

function playItem(itemNo, shouldPlay) {
  const set = currentSet();
  activeItem = itemNo;
  renderItems();
  els.listenBtn.textContent = `Listen ${itemNo}`;
  els.audioPlayer.src = set.items[itemNo - 1].audio;
  els.audioPlayer.load();
  if (shouldPlay) els.audioPlayer.play();
}

function playDirections() {
  const set = currentSet();
  if (!set.directionAudio) return;
  els.audioPlayer.src = set.directionAudio;
  els.audioPlayer.load();
  els.audioPlayer.play();
}

function renderRecordings() {
  const saved = recordings
    .map((recording, index) => ({ recording, index }))
    .filter((item) => item.recording);
  els.recordingBox.classList.toggle("hidden", saved.length === 0);
  els.recordingList.innerHTML = "";
  saved.forEach(({ recording, index }) => {
    const row = document.createElement("div");
    row.className = "recording-item";
    const label = document.createElement("strong");
    label.textContent = `${index + 1}`;
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.src = recording.url;
    row.append(label, audio);
    els.recordingList.append(row);
  });
}

async function ensureMic() {
  if (stream) return stream;
  stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  return stream;
}

async function toggleRecording() {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    stopTimer();
    return;
  }

  try {
    const mic = await ensureMic();
    const itemIndex = activeItem - 1;
    chunks = [];
    mediaRecorder = new MediaRecorder(mic);
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: "audio/webm" });
      if (recordings[itemIndex]?.url) URL.revokeObjectURL(recordings[itemIndex].url);
      recordings[itemIndex] = { blob, url: URL.createObjectURL(blob) };
      els.recordBtn.textContent = "Start Recording";
      renderRecordings();
    };
    mediaRecorder.start();
    els.recordBtn.textContent = "Stop Recording";
    startTimer();
  } catch (error) {
    alert("Please allow microphone access to record.");
  }
}

function startTimer() {
  const set = currentSet();
  remaining = set.responseSeconds;
  els.phaseLabel.textContent = "Recording";
  tick();
  timerId = setInterval(() => {
    remaining -= 1;
    tick();
    if (remaining <= 0 && mediaRecorder?.state === "recording") {
      mediaRecorder.stop();
      stopTimer();
    }
  }, 1000);
}

function tick() {
  const total = currentSet()?.responseSeconds || 45;
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  els.largeTimer.textContent = `${mm}:${ss}`;
  els.status.textContent = `${mm}:${ss}`;
  els.barFill.style.width = `${Math.max(0, (remaining / total) * 100)}%`;
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  els.phaseLabel.textContent = "Saved";
}

function showQuestions() {
  const set = currentSet();
  els.questionTitle.textContent = `${set.title} Questions`;
  els.questionList.innerHTML = set.items.map((item) => `<li>${item.text}</li>`).join("");
  show("questions");
}

function finishPractice() {
  const set = currentSet();
  els.finishList.innerHTML = "";
  els.promptTitle.textContent = "Finished";
  els.promptText.innerHTML = `<p>${set.title} practice is complete.</p>`;
  show("finish");
}

function startPractice(index) {
  currentIndex = index;
  show("practice");
  renderPractice();
}

function showStart() {
  els.sectionLabel.textContent = "Ready";
  els.setLabel.textContent = "Start";
  els.promptTitle.textContent = "Smart TOEFL Speaking";
  els.promptText.innerHTML = "";
  els.progress.textContent = "Before start";
  els.status.textContent = "Ready";
  show("start");
}

els.topMenu.onclick = showStart;
els.restartBtn.onclick = showStart;
els.topPrev.onclick = () => {
  if (currentIndex > 0) startPractice(currentIndex - 1);
};
els.topNext.onclick = () => {
  if (els.startScreen.classList.contains("show") && practiceSets.length) startPractice(0);
  else if (els.finishScreen.classList.contains("show")) showStart();
  else if (currentIndex < practiceSets.length - 1) startPractice(currentIndex + 1);
  else finishPractice();
};
els.listenBtn.onclick = () => playItem(activeItem, true);
els.directionBtn.onclick = playDirections;
els.recordBtn.onclick = toggleRecording;
els.questionBtn.onclick = showQuestions;
els.backToPractice.onclick = () => show("practice");

renderMenu();
showStart();
