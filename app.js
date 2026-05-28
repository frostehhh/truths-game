const BOX_COLORS = ['blue', 'white', 'black'];
const BOX_LABELS = ['Blue Box', 'White Box', 'Black Box'];

const RESULT_MESSAGES = [
  [0, 0,   "The boxes had you completely fooled. Study the logic and try again!"],
  [1, 3,   "A tough puzzle. Keep sharpening your deductive reasoning."],
  [4, 6,   "Not bad — you spotted the lies more often than not."],
  [7, 8,   "Sharp mind! The boxes rarely got the better of you."],
  [9, 9,   "Excellent! One mistake shy of perfection."],
  [10, 10, "Perfect score! You are a master of deduction."],
];

let questions = [];
let currentIndex = 0;
let score = 0;
let answered = false;

async function loadQuestions() {
  const res = await fetch('questions.json');
  questions = await res.json();
  render();
}

function render() {
  const q = questions[currentIndex];
  answered = false;

  document.getElementById('progress-text').textContent =
    `Puzzle ${currentIndex + 1} of ${questions.length}`;
  document.getElementById('score-text').textContent = `Score: ${score}`;

  const feedback = document.getElementById('feedback');
  feedback.textContent = '';
  feedback.className = 'feedback';

  const nextBtn = document.getElementById('next-btn');
  nextBtn.hidden = true;

  const container = document.getElementById('boxes-container');
  container.innerHTML = '';

  q.statements.forEach((statement, i) => {
    const box = document.createElement('button');
    box.className = `box ${BOX_COLORS[i]}`;
    box.dataset.index = i;
    box.setAttribute('aria-label', `${BOX_LABELS[i]}: ${statement}`);
    const lines = statement.split('\n').filter(l => l.trim());
    const statementsHTML = lines
      .map(l => `<span class="box-statement">${l}</span>`)
      .join('<div class="stmt-divider"></div>');
    box.innerHTML = `
      <span class="box-label">${BOX_LABELS[i]}</span>
      ${statementsHTML}
    `;
    box.addEventListener('click', () => handleGuess(i));
    container.appendChild(box);
  });
}

function handleGuess(index) {
  if (answered) return;
  answered = true;

  const q = questions[currentIndex];
  const boxes = document.querySelectorAll('.box');
  const isCorrect = index === q.answer;

  boxes.forEach(b => b.classList.add('disabled'));

  if (isCorrect) {
    score++;
    boxes[index].classList.add('correct');
  } else {
    boxes[index].classList.add('wrong');
    boxes[q.answer].classList.add('correct');
  }

  document.getElementById('score-text').textContent = `Score: ${score}`;

  const feedback = document.getElementById('feedback');
  if (isCorrect) {
    feedback.textContent = 'Correct! You found the prize.';
    feedback.className = 'feedback correct';
  } else {
    feedback.textContent = `Wrong. The prize was in the ${BOX_LABELS[q.answer]}.`;
    feedback.className = 'feedback wrong';
  }

  const nextBtn = document.getElementById('next-btn');
  nextBtn.hidden = false;
  nextBtn.textContent = currentIndex < questions.length - 1
    ? 'NEXT PUZZLE →'
    : 'SEE RESULTS';
}

document.getElementById('next-btn').addEventListener('click', () => {
  if (currentIndex < questions.length - 1) {
    currentIndex++;
    render();
  } else {
    showResults();
  }
});

function showResults() {
  const msg = RESULT_MESSAGES.find(([lo, hi]) => score >= lo && score <= hi)?.[2] ?? '';

  const container = document.getElementById('boxes-container');
  container.innerHTML = `
    <div class="results">
      <h2>GAME OVER</h2>
      <div class="final-score">${score} / ${questions.length}</div>
      <div class="score-label">Puzzles solved</div>
      <p class="result-message">${msg}</p>
    </div>
  `;

  const feedback = document.getElementById('feedback');
  feedback.textContent = '';
  feedback.className = 'feedback';

  const nextBtn = document.getElementById('next-btn');
  nextBtn.hidden = false;
  nextBtn.textContent = 'PLAY AGAIN';
  nextBtn.addEventListener('click', restart, { once: true });
}

function restart() {
  currentIndex = 0;
  score = 0;
  render();
}

loadQuestions();
