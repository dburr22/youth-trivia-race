/* ===== Admin Password Prompt ===== */
const ADMIN_PASSWORD = "Youth2026"; // set your password here
const entered = prompt("Enter admin password:");
if (entered !== ADMIN_PASSWORD) {
  alert("Incorrect password! Access denied.");
  window.location.href = "/"; // redirect to main game page
}


import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, get, set, update, remove, push } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

/* Firebase Config (same as script.js) */
const firebaseConfig = {
  apiKey: "AIzaSyDdapgpTJbzcEShoqgEDRKkdDYxswXKBOk",
  authDomain: "youthtriviahunt.firebaseapp.com",
  databaseURL: "https://youthtriviahunt-default-rtdb.firebaseio.com",
  projectId: "youthtriviahunt",
  storageBucket: "youthtriviahunt.firebasestorage.app",
  messagingSenderId: "1084095641682",
  appId: "1:1084095641682:web:5d56f15cbb00443802478b"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

/* Elements */
const questionList = document.getElementById("question-list");
const newQuestionInput = document.getElementById("new-question");
const newAnswerInput = document.getElementById("new-answer");
const newClueInput = document.getElementById("new-clue");
const addBtn = document.getElementById("add-btn");
const resetScoresBtn = document.getElementById("reset-scores");

/* Load Questions */
async function loadQuestions() {
  const snapshot = await get(ref(db, "questions"));
  questionList.innerHTML = "";
  if (snapshot.exists()) {
    snapshot.forEach(child => {
      const q = child.val();
      const key = child.key;

      const div = document.createElement("div");
      div.classList.add("question-item");
      div.innerHTML = `
        <strong>${q.question}</strong> - Answer: ${q.answer} - Clue: ${q.clue}
        <button onclick="editQuestion('${key}')">Edit</button>
        <button onclick="deleteQuestion('${key}')">Delete</button>
      `;
      questionList.appendChild(div);
    });
  }
}

/* Add Question */
addBtn.addEventListener("click", async () => {
  const question = newQuestionInput.value.trim();
  const answer = newAnswerInput.value.trim();
  const clue = newClueInput.value.trim();
  if (!question || !answer || !clue) return alert("All fields required!");

  const newRef = push(ref(db, "questions"));
  await set(newRef, { question, answer, clue });

  newQuestionInput.value = "";
  newAnswerInput.value = "";
  newClueInput.value = "";

  loadQuestions();
});

/* Edit Question */
window.editQuestion = async function (key) {
  const snapshot = await get(ref(db, `questions/${key}`));
  if (!snapshot.exists()) return;
  const q = snapshot.val();
  const question = prompt("Edit question:", q.question) || q.question;
  const answer = prompt("Edit answer:", q.answer) || q.answer;
  const clue = prompt("Edit clue:", q.clue) || q.clue;

  await update(ref(db, `questions/${key}`), { question, answer, clue });
  loadQuestions();
};

/* Delete Question */
window.deleteQuestion = async function (key) {
  if (!confirm("Delete this question?")) return;
  await remove(ref(db, `questions/${key}`));
  loadQuestions();
};

/* Reset Scores */
resetScoresBtn.addEventListener("click", async () => {
  if (!confirm("Reset all team scores?")) return;
  for (let i = 1; i <= 12; i++) {
    const team = `Team ${i}`;
    await set(ref(db, `scores/${team}`), { score: 0 });
  }
  alert("Scores reset!");
});

/* Initialize */
loadQuestions();
