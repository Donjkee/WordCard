let words = [];
let currentIndex = 0;

const card = document.getElementById("card");
const frontText = document.getElementById("frontText");
const backText = document.getElementById("backText");
const currentEl = document.getElementById("current");
const totalEl = document.getElementById("total");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const topicList = document.getElementById("topicList");
const topicTitle = document.getElementById("topicTitle");
const showAllBtn = document.getElementById("showAllBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalOverlay = document.getElementById("modalOverlay");
const modalTitle = document.getElementById("modalTitle");
const wordList = document.getElementById("wordList");

let currentTopicName = "";

let backTextTimer = null;

function showCard(index) {
  const word = words[index];

  clearTimeout(backTextTimer);

  card.classList.remove("flipped");
  frontText.textContent = word.front;
  backText.textContent = ""; // ховаємо текст, поки триває анімація повороту
  currentEl.textContent = words.length ? index + 1 : 0;

  // повертаємо англ. текст назад, коли анімація повороту (0.5s у CSS) завершиться
  backTextTimer = setTimeout(() => {
    backText.textContent = word.back;
  }, 500);
}

function nextCard() {
  if (!words.length) return;
  currentIndex = (currentIndex + 1) % words.length;
  showCard(currentIndex);
}

function prevCard() {
  if (!words.length) return;
  currentIndex = (currentIndex - 1 + words.length) % words.length;
  showCard(currentIndex);
}

function shuffleWords() {
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
  currentIndex = 0;
  showCard(currentIndex);
}

function loadTopic(topic, btn) {
  fetch(topic.file)
    .then((res) => res.json())
    .then((data) => {
      words = data;
      currentIndex = 0;
      currentTopicName = topic.name;
      totalEl.textContent = words.length;
      topicTitle.textContent = topic.name;
      showCard(currentIndex);

      document
        .querySelectorAll(".topic-btn")
        .forEach((el) => el.classList.remove("active"));
      btn.classList.add("active");
    })
    .catch((err) => {
      frontText.textContent = "Помилка завантаження " + topic.file;
      console.error(err);
    });
}

function flipOrNext() {
  if (card.classList.contains("flipped")) {
    nextCard();
  } else {
    card.classList.add("flipped");
  }
}

function openWordList() {
  modalTitle.textContent = currentTopicName || "Усі слова";
  wordList.innerHTML = "";

  words.forEach((word) => {
    const li = document.createElement("li");
    const front = document.createElement("span");
    front.className = "w-front";
    front.textContent = word.front;
    const back = document.createElement("span");
    back.className = "w-back";
    back.textContent = word.back;
    li.appendChild(front);
    li.appendChild(back);
    wordList.appendChild(li);
  });

  modalOverlay.classList.add("open");
}

function closeWordList() {
  modalOverlay.classList.remove("open");
}

card.addEventListener("click", flipOrNext);

nextBtn.addEventListener("click", nextCard);
prevBtn.addEventListener("click", prevCard);
shuffleBtn.addEventListener("click", shuffleWords);
showAllBtn.addEventListener("click", openWordList);
closeModalBtn.addEventListener("click", closeWordList);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeWordList();
});

document.addEventListener("keydown", (e) => {
  if (e.code === "Escape") {
    closeWordList();
    return;
  }

  if (modalOverlay.classList.contains("open")) return;

  if (e.code === "Space") {
    e.preventDefault(); // щоб пробіл не скролив сторінку
    flipOrNext();
  } else if (e.code === "ArrowRight") {
    nextCard();
  } else if (e.code === "ArrowLeft") {
    prevCard();
  }
});

fetch("data/topics.json")
  .then((res) => res.json())
  .then((topics) => {
    topics.forEach((topic, i) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "topic-btn";
      btn.textContent = topic.name;
      btn.addEventListener("click", () => loadTopic(topic, btn));
      li.appendChild(btn);
      topicList.appendChild(li);

      if (i === 0) {
        loadTopic(topic, btn);
      }
    });
  })
  .catch((err) => {
    topicTitle.textContent = "Помилка завантаження тем";
    console.error(err);
  });
