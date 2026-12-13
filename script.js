const exerciseForm = document.querySelector('#exercise-form');
const exerciseTitleInput = document.querySelector('#exercise-title');
const exerciseList = document.querySelector('#exercise-list');
const suggestExerciseButton = document.querySelector('#suggest-exercise');
const suggestionStatus = document.querySelector('#suggestion-status');

const state = {
  exercises: [],
};

const STORAGE_KEY = 'training-exercises';

const saveExercises = () => {
  const exercisesJson = JSON.stringify(state.exercises);
  localStorage.setItem(STORAGE_KEY, exercisesJson);
};

const loadExercises = () => {
  const savedExercises = localStorage.getItem(STORAGE_KEY);

  if (savedExercises === null) {
    return;
  }

  state.exercises = JSON.parse(savedExercises);
};

const renderExercises = () => {
  exerciseList.textContent = '';

  for (const exercise of state.exercises) {
    const exerciseItem = document.createElement('li');
    exerciseItem.classList.add('training__item');
    exerciseItem.classList.toggle('training__item--completed', exercise.completed);
    exerciseItem.dataset.exerciseId = exercise.id;

    const exerciseTitle = document.createElement('span');
    exerciseTitle.textContent = exercise.title;

    const completeButton = document.createElement('button');
    completeButton.type = 'button';
    completeButton.dataset.action = 'toggle';
    completeButton.textContent = exercise.completed ? 'Отменить отметку' : 'Готово';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.dataset.action = 'delete';
    deleteButton.textContent = 'Удалить';

    exerciseItem.append(exerciseTitle, completeButton, deleteButton);
    exerciseList.append(exerciseItem);
  }
};

exerciseList.addEventListener('click', (event) => {
  const clickedButton = event.target.closest('button[data-action]');

  if (clickedButton === null) {
    return;
  }

  const exerciseItem = clickedButton.closest('li');
  const exerciseId = exerciseItem.dataset.exerciseId;

  if (clickedButton.dataset.action === 'toggle') {
    const exercise = state.exercises.find((item) => item.id === exerciseId);
    exercise.completed = !exercise.completed;
  }

  if (clickedButton.dataset.action === 'delete') {
    state.exercises = state.exercises.filter((item) => item.id !== exerciseId);
  }


  saveExercises();
  renderExercises();
});

exerciseForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const exerciseTitle = exerciseTitleInput.value.trim();

  if (exerciseTitle === '') {
    return;
  }

  state.exercises.push({
    id: crypto.randomUUID(),
    title: exerciseTitle,
    completed: false,
  });

  exerciseTitleInput.value = '';
  saveExercises();
  renderExercises();
});

suggestExerciseButton.addEventListener('click', () => {
  suggestExerciseButton.disabled = true;
  suggestionStatus.textContent = 'Загружаем упражнение…';

  fetch('./exercises.json')
    .then((response) => {
      if (!response.ok) {
        throw new Error('Не удалось получить файл с упражнениями');
      }

      return response.json();
    })
    .then((suggestions) => {
      const randomIndex = Math.floor(Math.random() * suggestions.length);
      exerciseTitleInput.value = suggestions[randomIndex];
      suggestionStatus.textContent = '';
    })
    .catch(() => {
      suggestionStatus.textContent = 'Не удалось загрузить пример. Попробуй ещё раз.';
    })
    .finally(() => {
      suggestExerciseButton.disabled = false;
    });
});


const showFootballFactButton = document.querySelector('#show-football-fact');
const footballFact = document.querySelector('#football-fact');

let footballFacts = [];
let factIndex = 0;

const showNextFootballFact = () => {
  footballFact.textContent = footballFacts[factIndex];
  factIndex = (factIndex + 1) % footballFacts.length;
};

showFootballFactButton.addEventListener('click', () => {
  if (footballFacts.length > 0) {
    showNextFootballFact();
    return;
  }

  showFootballFactButton.disabled = true;
  footballFact.textContent = 'Загружаем факты…';

  fetch('./football-facts.json')
    .then((response) => {
      if (!response.ok) {
        throw new Error('Не удалось получить файл с фактами');
      }

      return response.json();
    })
    .then((loadedFacts) => {
      if (!Array.isArray(loadedFacts) || loadedFacts.length === 0) {
        throw new Error('В файле нет списка фактов');
      }

      footballFacts = loadedFacts;
      showNextFootballFact();
    })
    .catch(() => {
      footballFact.textContent = 'Не удалось загрузить факты. Попробуй ещё раз.';
    })
    .finally(() => {
      showFootballFactButton.disabled = false;
    });
});


loadExercises();
renderExercises();