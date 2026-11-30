"use strict";

(() => {
  const categories = [
    { name: "Algorithmique et logique", count: 7 },
    { name: "Programmation Go", count: 6 },
    { name: "HTML et CSS", count: 3 },
    { name: "JavaScript", count: 4 }
  ];
  const questions = window.QUIZ_QUESTIONS;
  const supabaseConfig = window.SUPABASE_CONFIG;
  const totalQuestions = 20;
  const elements = {
    home: document.querySelector("#home-screen"),
    quiz: document.querySelector("#quiz-screen"),
    results: document.querySelector("#results-screen"),
    start: document.querySelector("#start-button"),
    brand: document.querySelector(".brand"),
    exit: document.querySelector("#exit-button"),
    restart: document.querySelector("#restart-button"),
    homeButton: document.querySelector("#home-button"),
    count: document.querySelector("#question-count"),
    progress: document.querySelector("#quiz-progress"),
    progressFill: document.querySelector("#progress-fill"),
    progressPercent: document.querySelector("#progress-percent"),
    category: document.querySelector("#question-category"),
    difficulty: document.querySelector("#question-difficulty"),
    title: document.querySelector("#question-title"),
    code: document.querySelector("#question-code"),
    answers: document.querySelector("#answers"),
    validate: document.querySelector("#validate-button"),
    next: document.querySelector("#next-button"),
    feedback: document.querySelector("#feedback"),
    feedbackTitle: document.querySelector("#feedback-title"),
    feedbackExplanation: document.querySelector("#feedback-explanation"),
    timer: document.querySelector("#timer-display"),
    record: document.querySelector("#record-display"),
    categoryList: document.querySelector("#home-categories"),
    authControls: document.querySelector("#auth-controls"),
    authMessage: document.querySelector("#account-message"),
    authForm: document.querySelector("#auth-form"),
    nickname: document.querySelector("#nickname-input"),
    authSubmit: document.querySelector("#auth-submit"),
    logout: document.querySelector("#logout-button"),
    leaderboardMessage: document.querySelector("#leaderboard-message"),
    leaderboard: document.querySelector("#leaderboard-list"),
    onlineResultStatus: document.querySelector("#online-result-status"),
    duelMessage: document.querySelector("#duel-message"),
    duelControls: document.querySelector("#duel-controls"),
    duelCreate: document.querySelector("#duel-create-button"),
    duelJoinForm: document.querySelector("#duel-join-form"),
    duelCode: document.querySelector("#duel-code-input"),
    duelJoin: document.querySelector("#duel-join-button"),
    duelRoom: document.querySelector("#duel-room"),
    duelRoomCode: document.querySelector("#duel-room-code"),
    duelCancel: document.querySelector("#duel-cancel-button"),
    duelFinalRanking: document.querySelector("#duel-final-ranking")
  };
  const state = {
    questions: [],
    currentIndex: 0,
    selectedIndex: null,
    answers: [],
    startedAt: 0,
    timerId: null,
    session: null,
    multiplayer: null,
    duelPollId: null,
    duelBusy: false,
    duelPolling: false
  };
  const storageKey = "code-quest-best-score";
  const authStorageKey = "code-quest-auth-session";

  function isSupabaseConfigured() {
    return Boolean(supabaseConfig && supabaseConfig.url && supabaseConfig.anonKey);
  }

  function saveAuthSession(session) {
    state.session = {
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      expiresAt: Date.now() + (session.expires_in || 3600) * 1000,
      user: session.user
    };
    window.sessionStorage.setItem(authStorageKey, JSON.stringify(state.session));
  }

  function clearAuthSession() {
    state.session = null;
    window.sessionStorage.removeItem(authStorageKey);
  }

  async function authRequest(path, body) {
    const response = await fetch(`${supabaseConfig.url.replace(/\/$/, "")}${path}`, {
      method: "POST",
      headers: {
        apikey: supabaseConfig.anonKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.msg || payload.message || payload.error_description || "La demande de connexion a échoué.");
    }
    return payload;
  }

  async function getValidSession() {
    if (!state.session) return null;
    if (state.session.expiresAt > Date.now() + 30000) return state.session;
    if (!state.session.refreshToken) {
      clearAuthSession();
      return null;
    }

    const refreshed = await authRequest("/auth/v1/token?grant_type=refresh_token", {
      refresh_token: state.session.refreshToken
    });
    saveAuthSession(refreshed);
    return state.session;
  }

  async function supabaseRequest(path, options) {
    const session = await getValidSession();
    if (!session) throw new Error("Choisis un pseudo pour effectuer cette action.");
    const response = await fetch(`${supabaseConfig.url.replace(/\/$/, "")}${path}`, {
      method: options.method || "GET",
      headers: {
        apikey: supabaseConfig.anonKey,
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    if (response.status === 204) return null;
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.message || payload.msg || payload.hint || "Le service Supabase a refusé la demande.");
    }
    return payload;
  }

  function setAccountMessage(message, isError) {
    elements.authMessage.textContent = message;
    elements.authMessage.classList.toggle("is-error", Boolean(isError));
  }

  function updateAuthView() {
    const signedIn = Boolean(state.session);
    elements.authForm.hidden = signedIn || !isSupabaseConfigured();
    elements.logout.hidden = !signedIn;

    if (signedIn) {
      const nickname = state.session.user.user_metadata.display_name || "Codeur";
      setAccountMessage(`Tu joues sous le pseudo ${nickname}.`, false);
    }
    if (!isSupabaseConfigured()) {
      elements.authControls.hidden = true;
      setAccountMessage("Pour activer les comptes, configure l’URL et la clé publique Supabase dans supabase-config.js.", true);
    } else {
      elements.authControls.hidden = false;
    }
    updateDuelView();
  }

  function setDuelMessage(message, isError) {
    elements.duelMessage.textContent = message;
    elements.duelMessage.classList.toggle("is-error", Boolean(isError));
  }

  function updateDuelView() {
    const activeRoom = Boolean(state.multiplayer);
    elements.duelControls.hidden = !state.session || activeRoom;
    elements.duelRoom.hidden = !activeRoom;
    elements.duelCreate.disabled = state.duelBusy;
    elements.duelJoin.disabled = state.duelBusy;
    elements.duelRoomCode.textContent = activeRoom ? state.multiplayer.code : "";
    if (!isSupabaseConfigured()) {
      setDuelMessage("Configure Supabase pour activer les salles de jeu.", true);
    } else if (activeRoom && state.multiplayer.waiting) {
      setDuelMessage("En attente d’un ami… Envoie-lui le code de la salle.", false);
    } else if (!state.session) {
      setDuelMessage("Choisis un pseudo pour créer ou rejoindre une salle.", false);
    } else if (!activeRoom) {
      setDuelMessage("Répondez aux mêmes 20 questions et comparez vos scores.", false);
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    if (!isSupabaseConfigured()) return;

    const nickname = elements.nickname.value.trim();
    if (nickname.length < 2 || nickname.length > 24) {
      setAccountMessage("Choisis un pseudo de 2 à 24 caractères.", true);
      return;
    }

    elements.authSubmit.disabled = true;
    setAccountMessage("Création de ta session de jeu…", false);
    try {
      const response = await authRequest("/auth/v1/signup", {
        data: { display_name: nickname }
      });
      if (!response.access_token) throw new Error("Supabase n’a pas créé la session anonyme.");
      saveAuthSession(response);
      updateAuthView();
      await loadLeaderboard();
    } catch (error) {
      setAccountMessage(error.message, true);
    } finally {
      elements.authSubmit.disabled = false;
    }
  }

  async function signOut() {
    try {
      await leaveMultiplayerRoom();
      if (state.session) {
        await supabaseRequest("/auth/v1/logout", { method: "POST" });
      }
    } catch (error) {
      setAccountMessage(`Déconnexion locale effectuée. ${error.message}`, true);
    } finally {
      clearAuthSession();
      elements.leaderboard.replaceChildren();
      elements.leaderboard.hidden = true;
      elements.leaderboardMessage.hidden = false;
      elements.leaderboardMessage.textContent = "Choisis un pseudo pour consulter le classement.";
      updateAuthView();
      if (!elements.authMessage.classList.contains("is-error")) {
        setAccountMessage("Choisis un nouveau pseudo pour rejouer en ligne.", false);
      }
    }
  }

  async function loadLeaderboard() {
    if (!state.session || !isSupabaseConfigured()) return;
    elements.leaderboard.hidden = true;
    elements.leaderboardMessage.hidden = false;
    elements.leaderboardMessage.textContent = "Chargement du classement…";
    try {
      const rows = await supabaseRequest(
        "/rest/v1/leaderboard?select=display_name,score,duration_seconds&order=score.desc,duration_seconds.asc&limit=10",
        {}
      );
      elements.leaderboard.replaceChildren();
      if (rows.length === 0) {
        elements.leaderboardMessage.textContent = "Pas encore de résultats. Lance le quiz pour ouvrir le classement !";
        return;
      }
      rows.forEach((row, index) => {
        const item = document.createElement("li");
        const position = document.createElement("span");
        position.className = "leaderboard-position";
        position.textContent = `${index + 1}.`;
        const name = document.createElement("span");
        name.className = "leaderboard-name";
        name.textContent = row.display_name;
        const score = document.createElement("strong");
        score.textContent = `${row.score}/20`;
        item.append(position, name, score);
        elements.leaderboard.append(item);
      });
      elements.leaderboardMessage.hidden = true;
      elements.leaderboard.hidden = false;
    } catch (error) {
      elements.leaderboardMessage.textContent = `Impossible de charger le classement : ${error.message}`;
    }
  }

  async function initializeAuth() {
    if (!isSupabaseConfigured()) {
      updateAuthView();
      return;
    }
    try {
      const storedSession = window.sessionStorage.getItem(authStorageKey);
      if (storedSession) state.session = JSON.parse(storedSession);
      if (state.session) {
        const session = await getValidSession();
        if (session) {
          updateAuthView();
          await loadLeaderboard();
          return;
        }
      }
    } catch (error) {
      clearAuthSession();
      setAccountMessage(`Session expirée : ${error.message}`, true);
    }
    updateAuthView();
  }

  async function submitOnlineResult(result) {
    if (!state.session) {
      elements.onlineResultStatus.textContent = "Choisis un pseudo pour enregistrer ce score dans le classement partagé.";
      return;
    }
    elements.onlineResultStatus.textContent = "Enregistrement dans le classement…";
    try {
      await supabaseRequest("/rest/v1/quiz_results", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: {
          user_id: state.session.user.id,
          score: result.correct,
          duration_seconds: result.elapsedSeconds
        }
      });
      elements.onlineResultStatus.textContent = "Ton résultat a été ajouté au classement partagé.";
      await loadLeaderboard();
    } catch (error) {
      elements.onlineResultStatus.textContent = `Résultat non envoyé : ${error.message}`;
    }
  }

  function validateQuestionData() {
    if (!Array.isArray(questions) || questions.length !== totalQuestions) {
      throw new Error("Le quiz doit contenir exactement 20 questions.");
    }

    const ids = new Set();
    const counts = new Map(categories.map((category) => [category.name, 0]));
    for (const question of questions) {
      if (!question.id || ids.has(question.id)) {
        throw new Error("Chaque question doit avoir un identifiant unique.");
      }
      ids.add(question.id);
      if (!counts.has(question.category)) {
        throw new Error(`Catégorie inconnue pour la question ${question.id}.`);
      }
      counts.set(question.category, counts.get(question.category) + 1);
      if (!Array.isArray(question.answers) || question.answers.length !== 4
        || !Number.isInteger(question.correctIndex)
        || question.correctIndex < 0 || question.correctIndex > 3
        || !question.explanation) {
        throw new Error(`Données incomplètes ou invalides pour la question ${question.id}.`);
      }
    }

    for (const category of categories) {
      if (counts.get(category.name) !== category.count) {
        throw new Error(`La catégorie « ${category.name} » doit contenir ${category.count} questions.`);
      }
    }
  }

  function renderHomeCategories() {
    for (const category of categories) {
      const item = document.createElement("div");
      item.className = "category-item";
      const name = document.createElement("span");
      name.className = "category-name";
      const icon = document.createElement("i");
      icon.className = "category-icon";
      icon.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = category.name;
      name.append(icon, label);
      const count = document.createElement("span");
      count.className = "category-count";
      count.textContent = `${category.count} questions`;
      item.append(name, count);
      elements.categoryList.append(item);
    }
  }

  // Mélange une copie des questions avec Fisher-Yates, sans modifier les données source.
  function shuffleQuestions(source) {
    const shuffled = [...source];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
    }
    return shuffled;
  }

  function showScreen(screen) {
    elements.home.hidden = screen !== "home";
    elements.quiz.hidden = screen !== "quiz";
    elements.results.hidden = screen !== "results";
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.scrollTo({ top: 0, behavior });
  }

  function startQuiz() {
    if (state.multiplayer) {
      setDuelMessage("Quitte d’abord la salle avant de lancer une partie solo.", true);
      return;
    }
    window.clearInterval(state.timerId);
    state.questions = shuffleQuestions(questions);
    state.currentIndex = 0;
    state.selectedIndex = null;
    state.answers = [];
    state.startedAt = Date.now();
    elements.timer.textContent = "00:00";
    updateProgress();
    showScreen("quiz");
    displayQuestion();
    state.timerId = window.setInterval(updateTimer, 1000);
  }

  function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const remainingSeconds = (seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
  }

  function updateTimer() {
    const elapsedSeconds = Math.floor((Date.now() - state.startedAt) / 1000);
    elements.timer.textContent = formatDuration(elapsedSeconds);
  }

  function displayQuestion() {
    const question = state.questions[state.currentIndex];
    state.selectedIndex = null;
    elements.count.textContent = `Question ${state.currentIndex + 1} sur ${totalQuestions}`;
    elements.category.textContent = question.category;
    elements.difficulty.textContent = question.difficulty;
    elements.difficulty.dataset.level = question.difficulty;
    elements.title.textContent = question.prompt;
    const code = elements.code.querySelector("code");
    code.textContent = question.code || "";
    elements.code.hidden = !question.code;
    elements.answers.replaceChildren();
    elements.feedback.hidden = true;
    elements.feedback.classList.remove("is-wrong");
    elements.validate.hidden = false;
    elements.validate.disabled = true;
    elements.next.hidden = true;

    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-button";
      button.dataset.index = String(index);
      const key = document.createElement("span");
      key.className = "answer-key";
      key.setAttribute("aria-hidden", "true");
      key.textContent = String.fromCharCode(65 + index);
      const text = document.createElement("span");
      text.textContent = answer;
      button.append(key, text);
      button.addEventListener("click", () => selectAnswer(index));
      elements.answers.append(button);
    });

    if (state.multiplayer && !state.multiplayer.waiting) {
      updateMultiplayerProgress();
      renderMultiplayerAnswer();
    }

    elements.title.focus({ preventScroll: true });
    elements.quiz.classList.remove("screen");
    void elements.quiz.offsetWidth;
    elements.quiz.classList.add("screen");
  }

  function selectAnswer(index) {
    if (state.answers.length > state.currentIndex) return;
    state.selectedIndex = index;
    for (const button of elements.answers.querySelectorAll(".answer-button")) {
      const selected = Number(button.dataset.index) === index;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
    elements.validate.disabled = false;
  }

  function validateAnswer() {
    if (state.multiplayer && !state.multiplayer.waiting) {
      void submitMultiplayerAnswer();
      return;
    }
    if (state.selectedIndex === null || state.answers.length > state.currentIndex) return;

    const question = state.questions[state.currentIndex];
    const isCorrect = state.selectedIndex === question.correctIndex;
    state.answers.push({
      questionId: question.id,
      selectedIndex: state.selectedIndex,
      isCorrect
    });

    for (const button of elements.answers.querySelectorAll(".answer-button")) {
      const index = Number(button.dataset.index);
      button.disabled = true;
      if (index === question.correctIndex) button.classList.add("is-correct");
      if (index === state.selectedIndex && !isCorrect) button.classList.add("is-incorrect");
    }

    elements.feedbackTitle.textContent = isCorrect ? "Bonne réponse !" : "Pas tout à fait.";
    elements.feedbackExplanation.textContent = question.explanation;
    elements.feedback.classList.toggle("is-wrong", !isCorrect);
    elements.feedback.hidden = false;
    elements.validate.hidden = true;
    elements.next.hidden = false;
    elements.next.textContent = state.currentIndex === totalQuestions - 1
      ? "Voir mes résultats"
      : "Question suivante";
    updateProgress();
    elements.next.focus();
  }

  function updateProgress() {
    const validated = state.answers.length;
    const percentage = Math.round((validated / totalQuestions) * 100);
    elements.progress.setAttribute("aria-valuenow", String(validated));
    elements.progressFill.style.width = `${percentage}%`;
    elements.progressPercent.textContent = `${percentage} %`;
  }

  function nextQuestion() {
    if (state.multiplayer && !state.multiplayer.waiting) {
      const { myAnswers, opponentAnswers } = state.multiplayer;
      if (!myAnswers[state.currentIndex] || !opponentAnswers[state.currentIndex]) return;
      if (state.currentIndex < totalQuestions - 1) {
        state.currentIndex += 1;
        state.selectedIndex = null;
        updateProgress();
        displayQuestion();
      } else {
        displayResults();
      }
      return;
    }
    if (state.answers.length !== state.currentIndex + 1) return;
    if (state.currentIndex < totalQuestions - 1) {
      state.currentIndex += 1;
      displayQuestion();
      return;
    }
    displayResults();
  }

  function calculateResults() {
    const correct = state.answers.filter((answer) => answer.isCorrect).length;
    const byCategory = new Map(categories.map((category) => [
      category.name,
      { correct: 0, total: 0 }
    ]));
    state.questions.forEach((question, index) => {
      const result = byCategory.get(question.category);
      result.total += 1;
      if (state.answers[index].isCorrect) result.correct += 1;
    });
    return {
      correct,
      percentage: Math.round((correct / totalQuestions) * 100),
      elapsedSeconds: Math.floor((Date.now() - state.startedAt) / 1000),
      byCategory
    };
  }

  function saveBestScore(score) {
    try {
      const previous = JSON.parse(window.localStorage.getItem(storageKey));
      if (!previous || score > previous.score) {
        const record = { score, date: new Date().toISOString() };
        window.localStorage.setItem(storageKey, JSON.stringify(record));
        return record;
      }
      return previous;
    } catch (error) {
      elements.record.textContent = "Le record local n’est pas disponible dans ce navigateur.";
      return null;
    }
  }

  function displayResults() {
    window.clearInterval(state.timerId);
    const result = calculateResults();
    elements.duelFinalRanking.replaceChildren();
    elements.duelFinalRanking.hidden = true;
    elements.timer.textContent = formatDuration(result.elapsedSeconds);
    document.querySelector("#final-score").textContent = String(result.correct);
    document.querySelector("#final-percent").textContent = `${result.percentage} % de réussite`;
    document.querySelector("#correct-count").textContent = String(result.correct);
    document.querySelector("#wrong-count").textContent = String(totalQuestions - result.correct);
    document.querySelector("#elapsed-result").textContent = formatDuration(result.elapsedSeconds);
    let resultMessage = getResultMessage(result.percentage);
    if (state.multiplayer && state.multiplayer.opponentAnswers.every(Boolean)) {
      const opponentScore = state.multiplayer.opponentAnswers.filter((answer, index) =>
        answer.selectedIndex === state.questions[index].correctIndex).length;
      const myName = state.session.user.user_metadata.display_name || "Toi";
      const opponentName = state.multiplayer.opponentName;
      const outcome = result.correct > opponentScore
        ? `${myName} remporte le duel !`
        : result.correct < opponentScore
          ? `${opponentName} remporte le duel.`
          : "Égalité parfaite !";
      resultMessage = `${outcome} ${myName} ${result.correct} — ${opponentName} ${opponentScore}.`;
      const ranking = [
        { name: myName, score: result.correct },
        { name: opponentName, score: opponentScore }
      ].sort((first, second) => second.score - first.score);
      ranking.forEach((player, index) => {
        const item = document.createElement("li");
        const position = document.createElement("span");
        position.textContent = `${index + 1}.`;
        const name = document.createElement("span");
        name.textContent = player.name;
        const score = document.createElement("strong");
        score.textContent = `${player.score}/20`;
        item.append(position, name, score);
        elements.duelFinalRanking.append(item);
      });
      elements.duelFinalRanking.hidden = false;
      window.clearInterval(state.duelPollId);
      state.duelPollId = null;
    }
    document.querySelector("#results-message").textContent = resultMessage;

    const categoryResults = document.querySelector("#category-results");
    categoryResults.replaceChildren();
    for (const [name, scores] of result.byCategory) {
      const row = document.createElement("div");
      row.className = "category-result";
      const label = document.createElement("div");
      label.className = "category-result-label";
      const categoryName = document.createElement("span");
      categoryName.textContent = name;
      const score = document.createElement("span");
      score.textContent = `${scores.correct} / ${scores.total}`;
      label.append(categoryName, score);
      const track = document.createElement("div");
      track.className = "category-result-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", `${name} : ${scores.correct} sur ${scores.total}`);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", String(scores.total));
      track.setAttribute("aria-valuenow", String(scores.correct));
      const fill = document.createElement("span");
      fill.className = "category-result-fill";
      fill.style.width = `${scores.total ? (scores.correct / scores.total) * 100 : 0}%`;
      track.append(fill);
      row.append(label, track);
      categoryResults.append(row);
    }

    renderReview();
    const record = saveBestScore(result.correct);
    if (record) updateBestScoreDisplay(record);
    elements.onlineResultStatus.textContent = "";
    void submitOnlineResult(result);
    showScreen("results");
    document.querySelector("#results-title").focus({ preventScroll: true });
  }

  function getResultMessage(percentage) {
    if (percentage === 100) return "Impeccable ! Tu maîtrises toutes les notions de ce parcours.";
    if (percentage >= 80) return "Excellent travail ! Tes bases en programmation sont solides.";
    if (percentage >= 50) return "Belle progression ! Quelques notions méritent encore une petite révision.";
    return "Chaque question est une occasion d’apprendre. Revois le corrigé et retente le défi !";
  }

  function renderReview() {
    const list = document.querySelector("#review-list");
    list.replaceChildren();
    state.questions.forEach((question, index) => {
      const answer = state.answers[index];
      const details = document.createElement("details");
      details.className = "review-item";
      const summary = document.createElement("summary");
      const status = document.createElement("span");
      status.className = `review-status${answer.isCorrect ? "" : " is-wrong"}`;
      status.setAttribute("aria-label", answer.isCorrect ? "Bonne réponse" : "Réponse incorrecte");
      status.textContent = answer.isCorrect ? "✓" : "×";
      const prompt = document.createElement("span");
      prompt.textContent = `${index + 1}. ${question.prompt}`;
      summary.append(status, prompt);
      const content = document.createElement("div");
      content.className = "review-content";
      const category = document.createElement("p");
      category.textContent = question.category;
      content.append(category);
      if (question.code) {
        const code = document.createElement("pre");
        code.className = "review-code";
        code.textContent = question.code;
        content.append(code);
      }
      const selected = document.createElement("p");
      selected.append(document.createTextNode("Ta réponse : "));
      const selectedText = document.createElement("strong");
      selectedText.textContent = question.answers[answer.selectedIndex];
      selected.append(selectedText);
      const correct = document.createElement("p");
      correct.append(document.createTextNode("Bonne réponse : "));
      const correctText = document.createElement("strong");
      correctText.textContent = question.answers[question.correctIndex];
      correct.append(correctText);
      const explanation = document.createElement("p");
      explanation.className = "review-explanation";
      explanation.textContent = question.explanation;
      content.append(selected, correct, explanation);
      details.append(summary, content);
      list.append(details);
    });
  }

  function updateBestScoreDisplay(record) {
    if (!record || !Number.isInteger(record.score)) {
      elements.record.textContent = "";
      return;
    }
    const date = new Date(record.date);
    const dateText = Number.isNaN(date.getTime())
      ? ""
      : ` · ${date.toLocaleDateString("fr-FR")}`;
    elements.record.textContent = `Ton record : ${record.score}/20${dateText}`;
  }

  function loadBestScore() {
    try {
      updateBestScoreDisplay(JSON.parse(window.localStorage.getItem(storageKey)));
    } catch (error) {
      elements.record.textContent = "Le record local n’est pas disponible dans ce navigateur.";
    }
  }

  function goHome() {
    window.clearInterval(state.timerId);
    if (state.multiplayer) void leaveMultiplayerRoom();
    showScreen("home");
    elements.start.focus({ preventScroll: true });
  }

  function generateRoomCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const randomValues = new Uint8Array(6);
    window.crypto.getRandomValues(randomValues);
    return Array.from(randomValues, (value) => alphabet[value % alphabet.length]).join("");
  }

  async function createMultiplayerRoom() {
    if (!state.session || state.duelBusy) return;
    state.duelBusy = true;
    elements.duelCreate.disabled = true;
    elements.duelJoin.disabled = true;
    setDuelMessage("Création de la salle…", false);
    let actionError = "";
    try {
      const room = await supabaseRequest("/rest/v1/quiz_rooms", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          code: generateRoomCode(),
          host_id: state.session.user.id,
          question_order: shuffleQuestions(questions).map((question) => question.id)
        }
      });
      startDuelRoom(room[0], true);
      setDuelMessage("En attente d’un ami… Envoie-lui le code de la salle.", false);
    } catch (error) {
      actionError = `Impossible de créer la salle : ${error.message}`;
    } finally {
      state.duelBusy = false;
      updateDuelView();
      if (actionError) setDuelMessage(actionError, true);
    }
  }

  async function joinMultiplayerRoom(event) {
    event.preventDefault();
    if (!state.session || state.duelBusy) return;
    const code = elements.duelCode.value.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      setDuelMessage("Saisis un code de salle valide à 6 caractères.", true);
      return;
    }
    state.duelBusy = true;
    elements.duelCreate.disabled = true;
    elements.duelJoin.disabled = true;
    setDuelMessage("Recherche de la salle…", false);
    let actionError = "";
    try {
      const joined = await supabaseRequest("/rest/v1/rpc/join_quiz_room", {
        method: "POST",
        body: { p_room_code: code }
      });
      if (!joined.length) throw new Error("Un autre joueur vient de rejoindre cette salle.");
      elements.duelCode.value = "";
      startDuelRoom(joined[0], false);
    } catch (error) {
      actionError = `Impossible de rejoindre la salle : ${error.message}`;
    } finally {
      state.duelBusy = false;
      updateDuelView();
      if (actionError) setDuelMessage(actionError, true);
    }
  }

  function startDuelRoom(room, isHost) {
    state.multiplayer = {
      id: room.id,
      code: room.code,
      isHost,
      waiting: room.status === "waiting",
      questionOrder: room.question_order,
      myAnswers: [],
      opponentAnswers: [],
      opponentName: "Adversaire",
      opponentProfileLoaded: false
    };
    updateDuelView();
    if (!state.multiplayer.waiting) beginMultiplayerQuiz();
    window.clearInterval(state.duelPollId);
    state.duelPollId = window.setInterval(() => void pollMultiplayerRoom(), 1000);
    void pollMultiplayerRoom();
  }

  function beginMultiplayerQuiz() {
    const room = state.multiplayer;
    if (!room || room.waiting) return;
    const questionById = new Map(questions.map((question) => [question.id, question]));
    const orderedQuestions = room.questionOrder.map((id) => questionById.get(id));
    if (orderedQuestions.some((question) => !question) || orderedQuestions.length !== totalQuestions) {
      setDuelMessage("La salle contient un ordre de questions invalide.", true);
      void leaveMultiplayerRoom();
      return;
    }
    state.questions = orderedQuestions;
    state.currentIndex = 0;
    state.selectedIndex = null;
    state.answers = [];
    state.startedAt = Date.now();
    elements.timer.textContent = "00:00";
    updateProgress();
    showScreen("quiz");
    displayQuestion();
    state.timerId = window.setInterval(updateTimer, 1000);
    updateDuelView();
  }

  async function pollMultiplayerRoom() {
    const room = state.multiplayer;
    if (!room || state.duelBusy || state.duelPolling) return;
    state.duelPolling = true;
    try {
      const rows = await supabaseRequest(
        `/rest/v1/quiz_rooms?select=id,code,host_id,guest_id,question_order,status&id=eq.${room.id}&limit=1`,
        {}
      );
      if (!rows.length) throw new Error("La salle a été fermée.");
      const currentRoom = rows[0];
      if (currentRoom.status === "finished") {
        window.clearInterval(state.duelPollId);
        state.duelPollId = null;
      }
      if (currentRoom.status === "playing" && room.waiting) {
        room.waiting = false;
        room.questionOrder = currentRoom.question_order;
        beginMultiplayerQuiz();
      }
      const answerRows = await supabaseRequest(
        `/rest/v1/quiz_room_answers?select=player_id,question_index,selected_index&room_id=eq.${room.id}`,
        {}
      );
      const opponentId = room.isHost ? currentRoom.guest_id : currentRoom.host_id;
      if (opponentId && !room.opponentProfileLoaded) {
        const profiles = await supabaseRequest(
          `/rest/v1/profiles?select=display_name&user_id=eq.${opponentId}&limit=1`,
          {}
        );
        if (profiles.length) room.opponentName = profiles[0].display_name;
        room.opponentProfileLoaded = true;
      }
      room.myAnswers = Array(totalQuestions).fill(null);
      room.opponentAnswers = Array(totalQuestions).fill(null);
      answerRows.forEach((answer) => {
        const target = answer.player_id === state.session.user.id ? room.myAnswers
          : answer.player_id === opponentId ? room.opponentAnswers : null;
        if (target && Number.isInteger(answer.question_index)) {
          target[answer.question_index] = { selectedIndex: answer.selected_index };
        }
      });
      state.answers = room.myAnswers.slice(0, state.currentIndex).filter(Boolean).map((answer, index) => ({
        questionId: state.questions[index].id,
        selectedIndex: answer.selectedIndex,
        isCorrect: answer.selectedIndex === state.questions[index].correctIndex
      }));
      updateMultiplayerProgress();
      if (elements.quiz.hidden || room.waiting) return;
      if (room.myAnswers[state.currentIndex]) {
        renderMultiplayerAnswer();
      }
      if (room.myAnswers.every(Boolean) && room.opponentAnswers.every(Boolean) && currentRoom.status !== "finished") {
        await supabaseRequest("/rest/v1/rpc/finish_quiz_room", {
          method: "POST",
          body: { p_room_id: room.id }
        });
      }
    } catch (error) {
      if (state.multiplayer === room) {
        setDuelMessage(`Connexion à la salle interrompue : ${error.message}`, true);
      }
      window.clearInterval(state.duelPollId);
      state.duelPollId = null;
    } finally {
      state.duelPolling = false;
    }
  }

  function updateMultiplayerProgress() {
    const room = state.multiplayer;
    if (!room) return;
    const mine = room.myAnswers.filter(Boolean).length;
    const theirs = room.opponentAnswers.filter(Boolean).length;
    elements.count.textContent = `Question ${state.currentIndex + 1} sur ${totalQuestions} · Toi ${mine} — ${room.opponentName} ${theirs}`;
  }

  async function submitMultiplayerAnswer() {
    const room = state.multiplayer;
    if (!room || state.selectedIndex === null || room.myAnswers[state.currentIndex]) return;
    elements.validate.disabled = true;
    try {
      await supabaseRequest("/rest/v1/quiz_room_answers", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: {
          room_id: room.id,
          player_id: state.session.user.id,
          question_index: state.currentIndex,
          selected_index: state.selectedIndex
        }
      });
      room.myAnswers[state.currentIndex] = { selectedIndex: state.selectedIndex };
      renderMultiplayerAnswer();
      updateMultiplayerProgress();
      void pollMultiplayerRoom();
    } catch (error) {
      elements.validate.disabled = false;
      setDuelMessage(`Ta réponse n’a pas été envoyée : ${error.message}`, true);
    }
  }

  function renderMultiplayerAnswer() {
    const room = state.multiplayer;
    if (!room || !room.myAnswers[state.currentIndex]) return;
    const ownAnswer = room.myAnswers[state.currentIndex];
    const opponentAnswer = room.opponentAnswers[state.currentIndex];
    const question = state.questions[state.currentIndex];
    for (const button of elements.answers.querySelectorAll(".answer-button")) {
      const index = Number(button.dataset.index);
      button.disabled = true;
      button.classList.remove("is-selected", "is-correct", "is-incorrect");
      if (index === ownAnswer.selectedIndex) button.classList.add("is-selected");
      if (opponentAnswer && index === question.correctIndex) button.classList.add("is-correct");
      if (opponentAnswer && index === ownAnswer.selectedIndex && index !== question.correctIndex) {
        button.classList.add("is-incorrect");
      }
    }
    elements.validate.hidden = true;
    if (!opponentAnswer) {
      elements.feedbackTitle.textContent = "Réponse envoyée";
      elements.feedbackExplanation.textContent = "En attente de la réponse de ton ami…";
      elements.feedback.classList.remove("is-wrong");
      elements.feedback.hidden = false;
      elements.next.hidden = true;
      return;
    }
    const isCorrect = ownAnswer.selectedIndex === question.correctIndex;
    state.answers[state.currentIndex] = {
      questionId: question.id,
      selectedIndex: ownAnswer.selectedIndex,
      isCorrect
    };
    elements.feedbackTitle.textContent = isCorrect ? "Bonne réponse !" : "Pas tout à fait.";
    elements.feedbackExplanation.textContent = question.explanation;
    elements.feedback.classList.toggle("is-wrong", !isCorrect);
    elements.feedback.hidden = false;
    elements.next.hidden = false;
    elements.next.textContent = state.currentIndex === totalQuestions - 1
      ? "Voir les résultats"
      : "Question suivante";
    updateProgress();
  }

  async function leaveMultiplayerRoom() {
    const room = state.multiplayer;
    if (!room) return;
    window.clearInterval(state.duelPollId);
    state.duelPollId = null;
    state.multiplayer = null;
    if (state.session) {
      try {
        await supabaseRequest(`/rest/v1/quiz_rooms?id=eq.${room.id}`, { method: "DELETE" });
      } catch (error) {
        setDuelMessage(`La salle n’a pas pu être fermée : ${error.message}`, true);
      }
    }
    updateDuelView();
  }

  validateQuestionData();
  renderHomeCategories();
  loadBestScore();
  elements.start.addEventListener("click", startQuiz);
  elements.authForm.addEventListener("submit", handleAuthSubmit);
  elements.logout.addEventListener("click", signOut);
  elements.duelCreate.addEventListener("click", () => void createMultiplayerRoom());
  elements.duelJoinForm.addEventListener("submit", joinMultiplayerRoom);
  elements.duelCancel.addEventListener("click", () => void leaveMultiplayerRoom());
  elements.brand.addEventListener("click", (event) => {
    event.preventDefault();
    goHome();
  });
  elements.exit.addEventListener("click", goHome);
  elements.validate.addEventListener("click", validateAnswer);
  elements.next.addEventListener("click", nextQuestion);
  elements.restart.addEventListener("click", () => {
    if (state.multiplayer) {
      void leaveMultiplayerRoom();
      goHome();
      return;
    }
    startQuiz();
  });
  elements.homeButton.addEventListener("click", goHome);
  void initializeAuth();
})();
