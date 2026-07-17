const WEBAPP_URL = "https://script.google.com/macros/s/AKfycbzG4eTbjI1WWIZnE87aCLPXBtYY_3DKygdlcclKH8OKvMBDVkZhpt62fMApbSLaLI18/exec";

const questions = [
  {
    question: "Capital of India?",
    answers: ["Mumbai", "Delhi", "Kolkata", "Chennai"],
    correct: 1
  },
  {
    question: "Red Planet?",
    answers: ["Mars", "Earth", "Venus", "Jupiter"],
    correct: 0
  },
  {
    question: "How many continents?",
    answers: ["5", "6", "7", "8"],
    correct: 2
  },
  {
    question: "Largest ocean?",
    answers: ["Pacific", "Indian", "Atlantic", "Arctic"],
    correct: 0
  },
  {
    question: "National Animal of India?",
    answers: ["Tiger", "Lion", "Elephant", "Leopard"],
    correct: 0
  }
];

let current = 0;
let score = 0;
let correctCount = 0;
let wrongCount = 0;
let time = 20;
let timer;
let hasAnswered = false;
let studentData = {};

function startQuiz() {
  const name = document.getElementById("name").value.trim();
  const cls = document.getElementById("class").value.trim();
  const roll = document.getElementById("roll").value.trim();
  const school = document.getElementById("school").value.trim();

  if (!name || !cls || !roll || !school) {
    alert("Fill all details");
    return;
  }

  studentData = { name, className: cls, roll, school };
  current = 0;
  score = 0;
  correctCount = 0;
  wrongCount = 0;
  localStorage.setItem("student", name);

  document.getElementById("register").classList.add("hidden");
  document.getElementById("quiz").classList.remove("hidden");
  loadQuestion();
}

function loadQuestion() {
  clearInterval(timer);
  hasAnswered = false;
  time = 20;

  const q = questions[current];
  document.getElementById("question").innerText = q.question;
  document.getElementById("bar").style.width = `${(current / questions.length) * 100}%`;

  const answers = document.getElementById("answers");
  answers.innerHTML = "";

  q.answers.forEach((answer, index) => {
    const btn = document.createElement("button");
    btn.className = "answer";
    btn.innerText = answer;
    btn.onclick = () => checkAnswer(index);
    answers.appendChild(btn);
  });

  timer = setInterval(() => {
    time--;
    document.getElementById("timer").innerText = "⏰ " + time;

    if (time <= 0) {
      clearInterval(timer);
      if (!hasAnswered) {
        wrongCount++;
      }
      nextQuestion();
    }
  }, 1000);
}

function checkAnswer(i) {
  if (hasAnswered) {
    return;
  }

  hasAnswered = true;
  clearInterval(timer);

  const correct = questions[current].correct;
  const buttons = document.querySelectorAll(".answer");

  buttons.forEach((btn, index) => {
    if (index === correct) {
      btn.classList.add("correct");
    }

    if (index === i && i !== correct) {
      btn.classList.add("wrong");
    }

    btn.disabled = true;
  });

  if (i === correct) {
    score++;
    correctCount++;
  } else {
    wrongCount++;
  }

  setTimeout(nextQuestion, 1500);
}

function nextQuestion() {
  current++;

  if (current < questions.length) {
    loadQuestion();
  } else {
    showResult();
  }
}

function getRank(scored) {
  if (scored === questions.length) return "Legend";
  if (scored >= 4) return "Master";
  if (scored >= 3) return "Pro";
  return "Beginner";
}

function saveResult() {
  const rank = getRank(score);
  const data = {
    ...studentData,
    score,
    correct: correctCount,
    wrong: wrongCount,
    totalQuestions: questions.length,
    rank
  };

  fetch(WEBAPP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  })
    .then(async (response) => {
      const text = await response.text();
      console.log("Backend response:", text);
      return text;
    })
    .then(() => console.log("Result submission completed"))
    .catch((err) => {
      console.error("Result save failed", err);
      alert("Result could not be sent. Please check the Apps Script deployment URL.");
    });
}

function showResult() {
  document.getElementById("quiz").classList.add("hidden");
  document.getElementById("result").classList.remove("hidden");

  const rank = getRank(score);
  document.getElementById("player").innerText = localStorage.getItem("student") || studentData.name;
  document.getElementById("score").innerText = `Score: ${score}/${questions.length}`;
  document.getElementById("rank").innerText = `Rank: ${rank}`;

  saveResult();
}