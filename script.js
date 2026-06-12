const state = {
    currentQuestion: 0,
    score: 0,
    answers: [],
    timer: null,
    timeLeft: 15
};

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultsScreen = document.getElementById("results-screen");
const reviewScreen = document.getElementById("review-screen");

const startBtn = document.getElementById("start-btn");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");
const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");
const timerEl = document.getElementById("timer");
const scoreDisplay = document.getElementById("score-display");

const finalScore = document.getElementById("final-score");
const percentageEl = document.getElementById("percentage");
const gradeEl = document.getElementById("grade");
const messageEl = document.getElementById("message");

const reviewBtn = document.getElementById("review-btn");
const restartBtn = document.getElementById("restart-btn");
const backBtn = document.getElementById("back-btn");
const reviewContainer = document.getElementById("review-container");

startBtn.addEventListener("click", startQuiz);
reviewBtn.addEventListener("click", showReview);
restartBtn.addEventListener("click", restartQuiz);
backBtn.addEventListener("click", () => {
    reviewScreen.classList.add("hidden");
    resultsScreen.classList.remove("hidden");
});

loadLastScore();

function startQuiz() {
    startScreen.classList.add("hidden");
    quizScreen.classList.remove("hidden");
    loadQuestion();
}

function loadQuestion() {

    clearInterval(state.timer);

    const question = quizQuestions[state.currentQuestion];

    questionText.textContent = question.question;

    progressText.textContent =
        `Question ${state.currentQuestion + 1} of ${quizQuestions.length}`;

    progressBar.style.width =
        `${((state.currentQuestion + 1) / quizQuestions.length) * 100}%`;

    answersContainer.innerHTML = "";

    question.options.forEach((option, index) => {

        const btn = document.createElement("button");

        btn.classList.add("answer-btn");
        btn.textContent = option;

        btn.addEventListener("click", () => {
            checkAnswer(index);
        });

        answersContainer.appendChild(btn);
    });

    startTimer();
}

function startTimer() {

    state.timeLeft = 15;
    timerEl.textContent = state.timeLeft;

    state.timer = setInterval(() => {

        state.timeLeft--;
        timerEl.textContent = state.timeLeft;

        if (state.timeLeft === 0) {

            clearInterval(state.timer);

            const question =
                quizQuestions[state.currentQuestion];

            state.answers.push({
                question: question.question,
                selected: "No Answer",
                correct:
                question.options[question.correct]
            });

            showCorrectAnswer();

            setTimeout(nextQuestion, 1500);
        }

    }, 1000);
}

function checkAnswer(selectedIndex) {

    clearInterval(state.timer);

    const question =
        quizQuestions[state.currentQuestion];

    const buttons =
        document.querySelectorAll(".answer-btn");

    buttons.forEach(btn => btn.disabled = true);

    if (selectedIndex === question.correct) {

        state.score++;

        buttons[selectedIndex]
            .classList.add("correct");

    } else {

        buttons[selectedIndex]
            .classList.add("wrong");

        buttons[question.correct]
            .classList.add("correct");
    }

    state.answers.push({
        question: question.question,
        selected: question.options[selectedIndex],
        correct: question.options[question.correct]
    });

    scoreDisplay.textContent =
        `Score: ${state.score}`;

    setTimeout(nextQuestion, 1500);
}

function showCorrectAnswer() {

    const buttons =
        document.querySelectorAll(".answer-btn");

    const question =
        quizQuestions[state.currentQuestion];

    buttons.forEach(btn => btn.disabled = true);

    buttons[question.correct]
        .classList.add("correct");
}

function nextQuestion() {

    state.currentQuestion++;

    if (state.currentQuestion >= quizQuestions.length) {
        showResults();
        return;
    }

    loadQuestion();
}

function showResults() {

    quizScreen.classList.add("hidden");
    resultsScreen.classList.remove("hidden");

    const total = quizQuestions.length;
    const percentage =
        Math.round((state.score / total) * 100);

    let grade = "F";
    let message = "Keep Practicing!";

    if (percentage >= 90) {
        grade = "A";
        message = "Excellent Work!";
    } else if (percentage >= 80) {
        grade = "B";
        message = "Great Job!";
    } else if (percentage >= 70) {
        grade = "C";
        message = "Good Effort!";
    } else if (percentage >= 60) {
        grade = "D";
        message = "Almost There!";
    }

    finalScore.textContent =
        `You got ${state.score} out of ${total}`;

    percentageEl.textContent =
        `Percentage: ${percentage}%`;

    gradeEl.textContent =
        `Grade: ${grade}`;

    messageEl.textContent =
        message;

    localStorage.setItem(
        "lastQuizScore",
        JSON.stringify({
            score: state.score,
            total,
            date: new Date().toLocaleDateString()
        })
    );
}

function showReview() {

    resultsScreen.classList.add("hidden");
    reviewScreen.classList.remove("hidden");

    reviewContainer.innerHTML = "";

    state.answers.forEach(answer => {

        const card = document.createElement("div");

        card.classList.add("review-card");

        const correct =
            answer.selected === answer.correct;

        card.innerHTML = `
            <h3>${answer.question}</h3>
            <p class="${
                correct
                ? "correct-answer"
                : "wrong-answer"
            }">
            Your Answer:
            ${answer.selected}
            </p>

            <p class="correct-answer">
            Correct Answer:
            ${answer.correct}
            </p>
        `;

        reviewContainer.appendChild(card);
    });
}

function restartQuiz() {

    state.currentQuestion = 0;
    state.score = 0;
    state.answers = [];

    resultsScreen.classList.add("hidden");
    reviewScreen.classList.add("hidden");
    quizScreen.classList.remove("hidden");

    scoreDisplay.textContent = "Score: 0";

    loadQuestion();
}

function loadLastScore() {

    const data =
        JSON.parse(
            localStorage.getItem("lastQuizScore")
        );

    if (!data) return;

    document.getElementById("last-score")
        .innerHTML = `
        <p>
        Last Score:
        ${data.score}/${data.total}
        <br>
        ${data.date}
        </p>
    `;
}