const DAYS = ['月', '火', '水', '木', '金', '土', '日'];

const defaultHabits = ['リベ大動画', '読書', '運動'];

function init() {
  showDate();
  loadChecklist();
  loadHabits();
  loadMemo();
}

function showDate() {
  const now = new Date();
  const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
  document.getElementById('today-date').textContent = now.toLocaleDateString('ja-JP', options);
}

// --- チェックリスト ---

function loadChecklist() {
  const saved = JSON.parse(localStorage.getItem('checklist-state') || '{}');
  document.querySelectorAll('#daily-checklist input[type="checkbox"]').forEach((cb, i) => {
    cb.checked = saved[i] || false;
    if (cb.checked) cb.closest('li').classList.add('done');
    cb.addEventListener('change', () => {
      cb.closest('li').classList.toggle('done', cb.checked);
      saveChecklistState();
    });
  });

  const customTasks = JSON.parse(localStorage.getItem('custom-tasks') || '[]');
  customTasks.forEach(task => appendTaskItem(task));
}

function saveChecklistState() {
  const state = {};
  document.querySelectorAll('#daily-checklist input[type="checkbox"]').forEach((cb, i) => {
    state[i] = cb.checked;
  });
  localStorage.setItem('checklist-state', JSON.stringify(state));
}

function appendTaskItem(text) {
  const li = document.createElement('li');
  const label = document.createElement('label');
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.addEventListener('change', () => {
    li.classList.toggle('done', cb.checked);
  });
  label.appendChild(cb);
  label.appendChild(document.createTextNode(' ' + text));
  li.appendChild(label);
  document.getElementById('daily-checklist').appendChild(li);
}

function addTask() {
  const input = document.getElementById('new-task');
  const text = input.value.trim();
  if (!text) return;
  appendTaskItem(text);
  const tasks = JSON.parse(localStorage.getItem('custom-tasks') || '[]');
  tasks.push(text);
  localStorage.setItem('custom-tasks', JSON.stringify(tasks));
  input.value = '';
}

document.getElementById('new-task').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// --- 習慣トラッカー ---

function loadHabits() {
  const habits = JSON.parse(localStorage.getItem('habits') || 'null') || defaultHabits;
  const container = document.getElementById('habit-tracker');
  container.innerHTML = '';
  habits.forEach(name => renderHabitRow(name, container));
}

function renderHabitRow(name, container) {
  const weekKey = getWeekKey();
  const state = JSON.parse(localStorage.getItem('habit-state-' + weekKey) || '{}');

  const row = document.createElement('div');
  row.className = 'habit-row';

  const nameEl = document.createElement('span');
  nameEl.className = 'habit-name';
  nameEl.textContent = name;
  row.appendChild(nameEl);

  const daysEl = document.createElement('div');
  daysEl.className = 'habit-days';

  const todayIndex = (new Date().getDay() + 6) % 7; // 月=0, 日=6

  DAYS.forEach((day, i) => {
    const box = document.createElement('div');
    const isToday = i === todayIndex;
    const isDone = state[name] && state[name][i];
    box.className = ['day-box', isDone ? 'done' : '', isToday ? 'today' : ''].filter(Boolean).join(' ');
    box.textContent = day;
    box.addEventListener('click', () => {
      const s = JSON.parse(localStorage.getItem('habit-state-' + weekKey) || '{}');
      if (!s[name]) s[name] = {};
      s[name][i] = !s[name][i];
      box.classList.toggle('done', s[name][i]);
      localStorage.setItem('habit-state-' + weekKey, JSON.stringify(s));
    });
    daysEl.appendChild(box);
  });

  row.appendChild(daysEl);
  container.appendChild(row);
}

function addHabit() {
  const input = document.getElementById('new-habit');
  const name = input.value.trim();
  if (!name) return;
  const habits = JSON.parse(localStorage.getItem('habits') || 'null') || defaultHabits;
  habits.push(name);
  localStorage.setItem('habits', JSON.stringify(habits));
  const container = document.getElementById('habit-tracker');
  renderHabitRow(name, container);
  input.value = '';
}

document.getElementById('new-habit').addEventListener('keydown', e => {
  if (e.key === 'Enter') addHabit();
});

function getWeekKey() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return monday.toISOString().slice(0, 10);
}

// --- メモ ---

function loadMemo() {
  const memo = localStorage.getItem('memo') || '';
  document.getElementById('memo').value = memo;
}

function saveMemo() {
  const memo = document.getElementById('memo').value;
  localStorage.setItem('memo', memo);
  const msg = document.getElementById('save-msg');
  msg.textContent = '保存しました！';
  setTimeout(() => { msg.textContent = ''; }, 2000);
}

init();
