// Инициализация 3D модели
let scene, camera, renderer, faceModel;
let isListening = false;
const speechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new speechRecognition();
recognition.lang = 'ru-RU';
recognition.interimResults = false;

// Словарь бота
const botDictionary = {
    greetings: ["Привет!", "Здравствуй!", "Приветствую!", "Рад тебя видеть!"],
    jokes: [
        "Почему программисты путают Хэллоуин и Рождество? Потому что Oct 31 == Dec 25!",
        "Как называется обезьяна, которая знает два языка? Банана-банана!",
        "Что сказал один байт другому? До встречи на следующем такте!"
    ],
    farewells: ["Пока!", "До свидания!", "Увидимся!", "Хорошего дня!"],
    compliments: [
        "Ты отлично выглядишь сегодня!",
        "У тебя замечательное чувство юмора!",
        "С тобой так приятно общаться!"
    ]
};

// Инициализация сцены Three.js
function init3DScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);
    
    camera = new THREE.PerspectiveCamera(75, 400 / 500, 0.1, 1000);
    camera.position.z = 5;
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(400, 500);
    document.getElementById('face-container').appendChild(renderer.domElement);
    
    // Загрузка модели лица
    const loader = new THREE.GLTFLoader();
    loader.load(
        'assets/face.glb',
        function (gltf) {
            faceModel = gltf.scene;
            scene.add(faceModel);
            animateFace();
        },
        undefined,
        function (error) {
            console.error('Ошибка загрузки модели:', error);
        }
    );
    
    // Освещение
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(0, 1, 1);
    scene.add(directionalLight);
}

// Анимация лица
function animateFace() {
    requestAnimationFrame(animateFace);
    
    if (faceModel) {
        // Простая анимация - можно заменить на более сложную
        faceModel.rotation.y += 0.005;
        
        if (isListening) {
            // Анимация рта при прослушивании
            const mouth = faceModel.getObjectByName('Mouth');
            if (mouth) {
                mouth.scale.y = 1 + Math.sin(Date.now() * 0.01) * 0.2;
            }
        }
    }
    
    renderer.render(scene, camera);
}

// Инициализация голосового ввода
function initVoiceInput() {
    const voiceBtn = document.getElementById('voice-input');
    
    voiceBtn.addEventListener('click', () => {
        if (isListening) {
            recognition.stop();
            voiceBtn.classList.remove('listening');
            isListening = false;
        } else {
            recognition.start();
            voiceBtn.classList.add('listening');
            isListening = true;
        }
    });
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        addMessage(transcript, 'user');
        processInput(transcript);
        voiceBtn.classList.remove('listening');
        isListening = false;
    };
    
    recognition.onerror = (event) => {
        console.error('Ошибка распознавания:', event.error);
        voiceBtn.classList.remove('listening');
        isListening = false;
    };
}

// Добавление сообщения в чат
function addMessage(text, sender) {
    const chatLog = document.getElementById('chat-log');
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', `${sender}-message`);
    messageDiv.textContent = text;
    chatLog.appendChild(messageDiv);
    chatLog.scrollTop = chatLog.scrollHeight;
}

// Обработка текстового ввода
function initTextInput() {
    const textInput = document.getElementById('text-input');
    const sendBtn = document.getElementById('send-text');
    
    sendBtn.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (text) {
            addMessage(text, 'user');
            processInput(text);
            textInput.value = '';
        }
    });
    
    textInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendBtn.click();
        }
    });
}

// Синтез речи
function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ru-RU';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
}

// Обработка ввода пользователя
function processInput(input) {
    // Простые ответы из словаря
    input = input.toLowerCase();
    
    if (input.includes('привет') || input.includes('здравствуй')) {
        const response = botDictionary.greetings[Math.floor(Math.random() * botDictionary.greetings.length)];
        addMessage(response, 'bot');
        speak(response);
        return;
    }
    
    if (input.includes('анекдот') || input.includes('шутка') || input.includes('пошути')) {
        const joke = botDictionary.jokes[Math.floor(Math.random() * botDictionary.jokes.length)];
        addMessage(joke, 'bot');
        speak(joke);
        return;
    }
    
    if (input.includes('пока') || input.includes('до свидания')) {
        const farewell = botDictionary.farewells[Math.floor(Math.random() * botDictionary.farewells.length)];
        addMessage(farewell, 'bot');
        speak(farewell);
        return;
    }
    
    if (input.includes('комплимент') || input.includes('похвали')) {
        const compliment = botDictionary.compliments[Math.floor(Math.random() * botDictionary.compliments.length)];
        addMessage(compliment, 'bot');
        speak(compliment);
        return;
    }
    
    // Для сложных запросов можно использовать API (например, OpenAI)
    fetchWebInfo(input);
}

// Получение информации из интернета (заглушка - нужно подключить реальный API)
function fetchWebInfo(query) {
    // В реальном приложении здесь будет запрос к API
    // Например, к OpenAI или другому сервису
    
    // Заглушка для демонстрации
    setTimeout(() => {
        const responses = [
            `Я нашел информацию по запросу "${query}". В интернете говорится, что это интересная тема.`,
            `По вашему запросу "${query}" я обнаружил несколько интересных фактов.`,
            `Вот что мне удалось найти: "${query}" - это популярная тема для обсуждения.`
        ];
        
        const response = responses[Math.floor(Math.random() * responses.length)];
        addMessage(response, 'bot');
        speak(response);
    }, 1000);
}

// Инициализация при загрузке страницы
window.onload = function() {
    init3DScene();
    initVoiceInput();
    initTextInput();
    
    // Приветственное сообщение
    setTimeout(() => {
        const greeting = botDictionary.greetings[Math.floor(Math.random() * botDictionary.greetings.length)];
        addMessage(greeting, 'bot');
        speak(greeting);
    }, 1000);
};