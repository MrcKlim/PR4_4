'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const btnOpenModal = document.querySelector('#btnOpenModal');
    const modalBlock = document.querySelector('#modalBlock');
    const closeModal = document.querySelector('#closeModal');
    const questionTitle = document.querySelector('#question');
    const formAnswers = document.querySelector('#formAnswers');
    const prevButton = document.querySelector('#prev');
    const nextButton = document.querySelector('#next');
    const sendButton = document.querySelector('#send');

    const firebaseConfig = {
        apiKey: "AIzaSyBg2mhEiECoXReZvHILNMttrzi107WXuAA",
        authDomain: "burger-54009.firebaseapp.com",
        databaseURL: "https://burger-54009-default-rtdb.europe-west1.firebasedatabase.app",
        projectId: "burger-54009",
        storageBucket: "burger-54009.firebasestorage.app",
        messagingSenderId: "1037213025764",
        appId: "1:1037213025764:web:20276bd48884879771f3f1",
        measurementId: "G-S5GKZF9M3T"
    };

    firebase.initializeApp(firebaseConfig);
    const db = firebase.database();

    const getData = () => {
        formAnswers.textContent = 'LOAD';
        nextButton.classList.add('d-none');
        prevButton.classList.add('d-none');
        sendButton.classList.add('d-none');

        setTimeout(() => {
            db.ref().child('questions').once('value')
                .then((snapshot) => {
                    playTest(snapshot.val());
                })
                .catch((error) => {
                    console.error(error);
                    formAnswers.textContent = 'Помилка завантаження даних';
                });
        }, 500);
    };

    btnOpenModal.addEventListener('click', () => {
        modalBlock.classList.add('d-block');
        getData();
    });

    closeModal.addEventListener('click', () => {
        modalBlock.classList.remove('d-block');
    });

    const playTest = (questions) => {
        const finalAnswers = [];
        let numberQuestion = 0;

        const renderAnswers = (index) => {
            questions[index].answers.forEach((answer) => {
                const answerItem = document.createElement('div');
                answerItem.classList.add('answers-item', 'd-flex', 'justify-content-center');

                answerItem.innerHTML = `
                    <input type="${questions[index].type}" id="${answer.title}" name="answer" class="d-none" value="${answer.title}">
                    <label for="${answer.title}" class="d-flex flex-column justify-content-between">
                        <img class="answerImg" src="${answer.url}" alt="burger">
                        <span>${answer.title}</span>
                    </label>
                `;
                formAnswers.appendChild(answerItem);
            });
        };

        const renderQuestions = (indexQuestion) => {
            formAnswers.innerHTML = '';

            switch (true) {
                case numberQuestion >= 0 && numberQuestion <= questions.length - 1:
                    questionTitle.textContent = `${questions[indexQuestion].question}`;
                    renderAnswers(indexQuestion);
                    nextButton.classList.remove('d-none');
                    prevButton.classList.remove('d-none');
                    sendButton.classList.add('d-none');

                    if (numberQuestion === 0) {
                        prevButton.classList.add('d-none');
                    }
                    break;

                case numberQuestion === questions.length:
                    questionTitle.textContent = '';
                    nextButton.classList.add('d-none');
                    prevButton.classList.add('d-none');
                    sendButton.classList.remove('d-none');
                    formAnswers.innerHTML = `
                        <div class="input-group-prepend">
                            <span class="input-group-text" id="NumberPhon1">Введіть ваш номер телефону</span>
                        </div>
                        <input type="text" id="NumberPhon" class="form-control" placeholder="+380...">
                    `;
                    break;

                case numberQuestion === questions.length + 1:
                    questionTitle.textContent = '';
                    formAnswers.innerHTML = 'Дякуємо за вибір! Наш менеджер Вам зателефонує!';
                    sendButton.classList.add('d-none');
                    setTimeout(() => {
                        modalBlock.classList.remove('d-block');
                    }, 2000);
                    break;
            }
        };

        renderQuestions(numberQuestion);

        const checkAnswer = () => {
            const obj = {};
            const inputs = [...formAnswers.elements].filter((input) => input.checked || input.id === 'NumberPhon');

            inputs.forEach((input, index) => {
                if (numberQuestion >= 0 && numberQuestion <= questions.length - 1) {
                    obj[`${index}_${questions[numberQuestion].question}`] = input.value;
                }
                if (numberQuestion === questions.length) {
                    obj['Номер телефону'] = input.value;
                }
            });

            finalAnswers.push(obj);
        };

        nextButton.onclick = () => {
            checkAnswer();
            numberQuestion++;
            renderQuestions(numberQuestion);
        };

        prevButton.onclick = () => {
            numberQuestion--;
            renderQuestions(numberQuestion);
        };

        sendButton.onclick = () => {
            checkAnswer();
            numberQuestion++;
            renderQuestions(numberQuestion);

            db.ref('contacts').push(finalAnswers);
        };
    };
});