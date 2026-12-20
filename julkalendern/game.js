"use strict";

const $ = id => document.getElementById(id);
const quiz = $("quiz");
const problemsPerDay = 10;
let today;
let solved;
let activeDay;
let round;
let savedLocally = true;

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function puzzles(year, day) {
  const random = randomSource(year * 100 + day);
  const pick = count => Math.floor(random() * count);
  const operands = 2 + Math.floor((day - 1) / 8);
  const mixed = (day - 1) % 8 >= 4;
  const maxAnswer = operands === 2 ? 10 : 20;
  const take = pool => pool.splice(pick(pool.length), 1)[0];
  const targets = [];
  function sample(min, max, count) {
    const pool = Array.from({ length: max - min + 1 }, (_, i) => min + i);
    for (let i = 0; i < count; i++) targets.push(take(pool));
  }
  // Pick distinct low, middle and high answers before building the expressions.
  const lowEnd = operands === 2 ? 3 : 6;
  const highStart = operands === 2 ? 8 : 14;
  sample(mixed ? 0 : operands - 1, lowEnd, 3);
  sample(lowEnd + 1, highStart - 1, 4);
  sample(highStart, maxAnswer, 3);

  // A leading subtraction can reach at most 9 − 1 plus the remaining digits.
  const minusTargets = [];
  if (mixed) {
    const eligible = targets.filter(n => n <= 8 + 9 * (operands - 2));
    // With just two operands, only subtraction can give zero.
    if (operands === 2 && eligible.includes(0)) {
      eligible.splice(eligible.indexOf(0), 1);
      minusTargets.push(0);
    }
    while (minusTargets.length < problemsPerDay / 2) minusTargets.push(take(eligible));
  }
  const plusTargets = targets.filter(n => !minusTargets.includes(n));
  const problems = [];
  while (problems.length < problemsPerDay) {
    const startWithMinus = mixed && problems.length % 2 === 1;
    const answer = take(startWithMinus ? minusTargets : plusTargets);
    let text;
    if (mixed) {
      // Try a random prefix until one nonzero digit can finish the expression.
      let total;
      do {
        total = startWithMinus ? 1 + pick(9) : pick(10);
        text = String(total);
        for (let i = 1; i < operands - 1; i++) {
          const add = i === 1 ? !startWithMinus : total === 0 || (total < maxAnswer && random() < 0.5);
          const amount = 1 + pick(Math.min(9, add ? maxAnswer - total : total));
          text += ` ${add ? "+" : "−"} ${amount}`;
          total += add ? amount : -amount;
        }
      } while (total === answer || Math.abs(answer - total) > 9 ||
               (operands === 2 && (total > answer) !== startWithMinus));
      text += ` ${total < answer ? "+" : "−"} ${Math.abs(answer - total)}`;
    } else {
      let remaining = answer;
      const terms = [];
      for (let i = operands - 1; i >= 0; i--) {
        const min = Math.max(terms.length ? 1 : 0, remaining - 9 * i);
        const max = Math.min(9, remaining - i);
        const digit = min + pick(max - min + 1);
        terms.push(digit);
        remaining -= digit;
      }
      text = terms.join(" + ");
    }
    const choices = [];
    while (choices.length < 2) {
      const wrong = pick(maxAnswer + 1);
      if (wrong !== answer && !choices.includes(wrong)) choices.push(wrong);
    }
    choices.splice(pick(3), 0, answer);
    problems.push({ text, answer, choices });
  }
  return problems;
}

function storageKey(version = 2) {
  return `north-pole-quest-v${version}-${today.getFullYear()}`;
}

function loadProgress() {
  const counts = Array(hatchMotifs.length).fill(0);
  let raw;
  let legacy;
  try {
    raw = localStorage.getItem(storageKey());
    legacy = raw === null;
    if (legacy) raw = localStorage.getItem(storageKey(1));
  } catch {
    savedLocally = false;
    return counts;
  }
  if (!raw) return counts;
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return counts;
    return counts.map((_, i) => {
      const count = data[i];
      if (!Number.isInteger(count) || count < 0 || count > (legacy ? 5 : problemsPerDay)) return 0;
      return legacy && count === 5 ? problemsPerDay : count;
    });
  } catch {
    return counts;
  }
}

function createHatch([motifName, pattern], index) {
  const day = index + 1;
  const door = document.createElement("button");
  door.className = "door";
  const number = document.createElement("strong");
  number.textContent = String(day).padStart(2, "0");
  const stateLabel = document.createElement("span");
  const star = document.createElement("i");
  star.textContent = "★";
  star.setAttribute("aria-hidden", "true");
  door.append(star, number, drawHatchMotif(pattern), stateLabel);
  door.onclick = () => {
    activeDay = day;
    round = puzzles(today.getFullYear(), day);
    const suffix = [1, 2, 21, 22].includes(day) ? "a" : "e";
    $("day-title").textContent = `Den ${day}:${suffix} december`;
    showProblem();
    quiz.showModal();
  };
  $("doors").append(door);
  const barStar = document.createElement("span");
  $("star-bar").append(barStar);
  return { door, star, stateLabel, barStar, motifName };
}

const hatches = hatchMotifs.map(createHatch);

function refresh() {
  const now = new Date();
  if (!today || today.getFullYear() !== now.getFullYear()) {
    if (quiz.open) quiz.close();
    today = now;
    savedLocally = true;
    solved = loadProgress();
  }
  today = now;
  const unlocked = now.getMonth() === 11 ? Math.min(24, now.getDate()) : 0;
  $("year").textContent = now.getFullYear();
  const earned = solved.filter(count => count === problemsPerDay).length;
  $("stars").textContent = earned;
  $("hint").textContent = !savedLocally ? "Dina stjärnor sparas bara så länge sidan är öppen." : unlocked ? "Välj en öppen lucka. Lös alla tio talen för att få en stjärna!" : "Den första luckan öppnas den 1 december. Vi ses då!";
  hatches.forEach(({ door, star, stateLabel, barStar, motifName }, index) => {
    const day = index + 1;
    const count = solved[index];
    const locked = day > unlocked;
    const complete = count === problemsPerDay;
    const state = complete ? "KLAR!" : locked ? "LÅST" : count ? "FORTSÄTT" : "ÖPPNA";
    door.classList.toggle("complete", complete);
    door.disabled = locked;
    door.setAttribute("aria-label", `Lucka ${day}: ${motifName}, ${state.toLowerCase()}`);
    star.hidden = !complete;
    stateLabel.textContent = state;
    barStar.textContent = index < earned ? "★" : "☆";
    barStar.classList.toggle("earned", index < earned);
  });
}

function showProblem() {
  const count = solved[activeDay - 1];
  $("win").hidden = count !== problemsPerDay;
  $("play").hidden = count === problemsPerDay;
  if (count === problemsPerDay) {
    if (quiz.open) $("back").focus();
    return;
  }
  const problem = round[count];
  $("step").textContent = `Tal ${count + 1} av ${problemsPerDay}`;
  $("progress").max = problemsPerDay;
  $("progress").value = count;
  $("problem").textContent = `${problem.text} = __`;
  $("feedback").textContent = count ? "Fortsätt där du slutade!" : "";
  $("choices").replaceChildren(...problem.choices.map(choice => {
    const button = document.createElement("button");
    button.textContent = choice;
    button.onclick = () => {
      if (choice !== problem.answer) {
        button.disabled = true;
        $("feedback").textContent = "Inte riktigt. Räkna en gång till och försök igen!";
        return;
      }
      // Another tab may have advanced this or a different hatch since it opened.
      const stored = loadProgress();
      solved[activeDay - 1] = count + 1;
      solved = solved.map((value, i) => Math.max(value, stored[i]));
      try {
        localStorage.setItem(storageKey(), JSON.stringify(solved));
        savedLocally = true;
      }
      catch { savedLocally = false; }
      showProblem();
      if (solved[activeDay - 1] < problemsPerDay) {
        $("feedback").textContent = "Rätt! Här kommer nästa tal.";
        $("problem").focus();
      } else {
        refresh();
      }
    };
    return button;
  }));
}

// Draw the postcard on a small pixel grid so all scenery has crisp edges.
function paintVillage() {
  const ctx = $("village").getContext("2d");
  if (!ctx) return;
  const random = randomSource(2412);
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  rect(0, 0, 520, 122, "#233450");
  for (let i = 0; i < 130; i++) {
    rect(Math.floor(random() * 520), Math.floor(random() * 100), 1, 1, "#b8d5e0");
  }
  rect(438, 12, 12, 16, "#ffdf94");
  rect(435, 15, 18, 10, "#ffdf94");
  for (let x = 0; x < 520; x += 4) {
    const y = 81 + Math.round(8 * Math.sin(x / 39));
    rect(x, y, 4, 122 - y, "#46647a");
  }
  function pine(x, y, size) {
    rect(x - 1, y - 5, 3, 7, "#745748");
    for (let row = size; row > 0; row--) {
      const half = Math.ceil(row / 2);
      rect(x - half, y - size * 2 + row * 2, half * 2 + 1, 2, "#295c59");
      rect(x - half, y - size * 2 + row * 2, half, 1, "#bde3dc");
    }
  }
  for (let i = 0; i < 42; i++) pine(i * 13, 94, 5 + Math.floor(random() * 9));
  rect(0, 95, 520, 27, "#adcbd7");
  function cabin(x, y, width) {
    rect(x, y, width, 16, "#b25a51");
    rect(x + width - 8, y - 16, 4, 12, "#925155");
    for (let i = 0; i < 9; i++) {
      rect(x + i - 3, y - i * 2, width + 6 - i * 2, 2, i > 5 ? "#e5f1e7" : "#6e4852");
    }
    rect(x + 4, y + 4, 6, 6, "#ffd071");
    rect(x + width - 11, y + 4, 6, 6, "#ffd071");
    rect(x + Math.floor(width / 2) - 2, y + 7, 5, 9, "#493d46");
  }
  cabin(352, 83, 30);
  cabin(420, 91, 39);
  pine(395, 106, 23);
  pine(491, 117, 31);
}

$("close").onclick = $("back").onclick = () => quiz.close();
quiz.addEventListener("close", () => {
  refresh();
  $("doors").children[activeDay - 1]?.focus();
});
function updateAtMidnight() {
  refresh();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  setTimeout(updateAtMidnight, midnight.getTime() - Date.now() + 50);
}
paintVillage();
updateAtMidnight();
