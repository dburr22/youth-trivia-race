import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, get, set, update, onValue, push } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

/* ===== Firebase Config ===== */
const firebaseConfig = {
  apiKey: "AIzaSyDdapgpTJbzcEShoqgEDRKkdDYxswXKBOk",
  authDomain: "youthtriviahunt.firebaseapp.com",
  databaseURL: "https://youthtriviahunt-default-rtdb.firebaseio.com",
  projectId: "youthtriviahunt",
  storageBucket: "youthtriviahunt.firebasestorage.app",
  messagingSenderId: "1084095641682",
  appId: "1:1084095641682:web:5d56f15cbb00443802478b"
};

/* ===== Initialize Firebase ===== */
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

/* ===== Global Variables ===== */
let questions = [];
let currentQuestion = 0;
let locked = false;
let scores = {};

/* ===== DOM Elements ===== */
const teamSelect = document.getElementById("team");
const scoreList = document.getElementById("score-list");

/* ===== Initialize Teams ===== */
for (let i = 1; i <= 12; i++) {
  const teamName = `Team ${i}`;
  const opt = document.createElement("option");
  opt.value = teamName;
  opt.textContent = teamName;
  teamSelect.appendChild(opt);
  scores[teamName] = 0;
}

/* ===== Load Questions from Firebase ===== */
async function loadQuestions() {
  try {
    const snapshot = await get(ref(db, "questions"));
    questions = [];
    if (snapshot.exists()) {
      snapshot.forEach(child => {
        questions.push({ key: child.key, ...child.val() });
      });
    }
    currentQuestion = 0;
    loadQuestion();
  } catch (err) {
    console.error("Error loading questions:", err);
  }
}

/* ===== Load Single Question ===== */
function loadQuestion() {
  if (!questions[currentQuestion]) return;

  const qObj = questions[currentQuestion];
  document.getElementById("question").textContent = qObj.question;
  document.getElementById("answer").value = "";
  document.getElementById("clue-box").classList.add("hidden");

  const nextBtn = document.getElementById("next-btn");
  nextBtn.style.display = "inline-block";
  nextBtn.textContent = (currentQuestion === questions.length - 1) ? "Finish" : "Next Question";

  locked = false;
  updateProgressBar();
}

/* ===== Update Progress Bar ===== */
function updateProgressBar() {
  const progress = (currentQuestion / questions.length) * 100;
  document.getElementById("progress-bar").style.width = progress + "%";
}

/* ===== Submit Answer ===== */
window.submitAnswer = function () {
  if (locked) return;

  const team = teamSelect.value;
  if (!team) return alert("Select a team!");

  const answerInput = document.getElementById("answer").value.trim().toLowerCase();
  const qObj = questions[currentQuestion];

  if (answerInput === qObj.answer.toLowerCase()) {
    document.getElementById("clue-box").textContent = qObj.clue;
    document.getElementById("clue-box").classList.remove("hidden");
    document.getElementById("answer").style.borderColor = "green";

    if (!scores[team]) scores[team] = 0;
    scores[team]++;
    update(ref(db, `scores/${team}`), { score: scores[team] });

    locked = true;
  } else {
    document.getElementById("answer").style.borderColor = "red";
  }
};

/* ===== Next Question ===== */
window.nextQuestion = function () {
  if (!locked && currentQuestion !== questions.length - 1) {
    alert("Please answer correctly first!");
    return;
  }

  currentQuestion++;
  if (currentQuestion >= questions.length) {
    document.getElementById("question").textContent = "🏁 Hunt Complete!";
    document.getElementById("answer").style.display = "none";
    document.getElementById("submit-btn").style.display = "none";
    document.getElementById("next-btn").style.display = "none";
    document.getElementById("clue-box").classList.add("hidden");
    updateProgressBar();
  } else {
    loadQuestion();
  }
};

/* ===== Real-Time Scoreboard ===== */
const scoresRef = ref(db, "scores");
onValue(scoresRef, snapshot => {
  scoreList.innerHTML = "";
  if (snapshot.exists()) {
    snapshot.forEach(child => {
      const team = child.key;
      const score = child.val().score || 0;
      scores[team] = score;

      const li = document.createElement("li");
      li.textContent = `${team}: ${score} pts`;
      scoreList.appendChild(li);
    });
  }
});

/* ===== Initialize Game ===== */
loadQuestions();
