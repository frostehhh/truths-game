type Option = string | string[];

interface Puzzle {
  options: [Option, Option, Option];
  answer: 0 | 1 | 2;
}

type BoxIndex = 0 | 1 | 2;
type Filter = 'all' | 'single' | 'multiple';

const BOX_COLORS = ['blue', 'white', 'black'] as const;
const BOX_LABELS = ['Blue Box', 'White Box', 'Black Box'] as const;

const RESULT_MESSAGES: [number, number, string][] = [
  [0,   0,   'The boxes had you completely fooled. Study the logic and try again!'],
  [1,   3,   'A tough puzzle. Keep sharpening your deductive reasoning.'],
  [4,   6,   'Not bad — you spotted the lies more often than not.'],
  [7,   8,   'Sharp mind! The boxes rarely got the better of you.'],
  [9,   9,   'Excellent! One mistake shy of perfection.'],
  [10, 10,   'Perfect score! You are a master of deduction.'],
];

let questions: Puzzle[] = [];
let filtered: Puzzle[] = [];
let filter: Filter = 'all';
let currentIndex = 0;
let score = 0;
let answered = false;

function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function isMultiStatement(puzzle: Puzzle): boolean {
  return puzzle.options.some(o => Array.isArray(o) && o.length > 1);
}

function applyFilter(): void {
  if (filter === 'single')   filtered = questions.filter(p => !isMultiStatement(p));
  else if (filter === 'multiple') filtered = questions.filter(isMultiStatement);
  else                            filtered = questions;
  currentIndex = 0;
  score = 0;
}

async function loadQuestions(): Promise<void> {
  const res = await fetch('/questions.json');
  questions = (await res.json()) as Puzzle[];
  applyFilter();
  render();
}

function render(): void {
  const q = filtered[currentIndex];
  answered = false;

  el('progress-text').textContent = `Puzzle ${currentIndex + 1} of ${filtered.length}`;
  el('score-text').textContent = `Score: ${score}`;

  const feedback = el('feedback');
  feedback.textContent = '';
  feedback.className = 'feedback';

  el<HTMLButtonElement>('next-btn').hidden = true;

  const container = el('boxes-container');
  container.innerHTML = '';

  q.options.forEach((option, i) => {
    const idx = i as BoxIndex;
    const lines = Array.isArray(option) ? option : [option];

    const box = document.createElement('button');
    box.className = `box ${BOX_COLORS[idx]}`;
    box.dataset.index = String(idx);
    box.setAttribute('aria-label', `${BOX_LABELS[idx]}: ${lines.join('. ')}`);
    box.innerHTML = `
      <span class="box-label">${BOX_LABELS[idx]}</span>
      ${lines.map(s => `<span class="box-statement">${s}</span>`).join('<div class="stmt-divider"></div>')}
    `;
    box.addEventListener('click', () => handleGuess(idx));
    container.appendChild(box);
  });
}

function handleGuess(index: BoxIndex): void {
  if (answered) return;
  answered = true;

  const q = filtered[currentIndex];
  const boxes = document.querySelectorAll<HTMLButtonElement>('.box');
  const isCorrect = index === q.answer;

  boxes.forEach(b => b.classList.add('disabled'));

  if (isCorrect) {
    score++;
    boxes[index].classList.add('correct');
  } else {
    boxes[index].classList.add('wrong');
    boxes[q.answer].classList.add('correct');
  }

  el('score-text').textContent = `Score: ${score}`;

  const feedback = el('feedback');
  feedback.textContent = isCorrect
    ? 'Correct! You found the prize.'
    : `Wrong. The prize was in the ${BOX_LABELS[q.answer]}.`;
  feedback.className = `feedback ${isCorrect ? 'correct' : 'wrong'}`;

  const nextBtn = el<HTMLButtonElement>('next-btn');
  nextBtn.hidden = false;
  nextBtn.textContent = currentIndex < filtered.length - 1 ? 'NEXT PUZZLE →' : 'SEE RESULTS';
}

function showResults(): void {
  const msg = RESULT_MESSAGES.find(([lo, hi]) => score >= lo && score <= hi)?.[2] ?? '';

  el('boxes-container').innerHTML = `
    <div class="results">
      <h2>GAME OVER</h2>
      <div class="final-score">${score} / ${filtered.length}</div>
      <div class="score-label">Puzzles solved</div>
      <p class="result-message">${msg}</p>
    </div>
  `;

  const feedback = el('feedback');
  feedback.textContent = '';
  feedback.className = 'feedback';

  const nextBtn = el<HTMLButtonElement>('next-btn');
  nextBtn.hidden = false;
  nextBtn.textContent = 'PLAY AGAIN';
  nextBtn.addEventListener('click', restart, { once: true });
}

function restart(): void {
  currentIndex = 0;
  score = 0;
  render();
}

el('next-btn').addEventListener('click', () => {
  if (currentIndex < filtered.length - 1) {
    currentIndex++;
    render();
  } else {
    showResults();
  }
});

el<HTMLSelectElement>('filter-select').addEventListener('change', (e) => {
  filter = (e.target as HTMLSelectElement).value as Filter;
  applyFilter();
  render();
});

loadQuestions();
