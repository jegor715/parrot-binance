// Определяем "акции" попугаев, добавляя путь к аудиофайлу
const parrotStocks = [
    { 
        name: 'Волнистый Попугай', 
        symbol: 'WAVY', 
        price: 15.50, 
        color: '#4BC0C0', 
        history: [],
        audioFile: 'wavy_scream.mp3' // ТЕБЕ НУЖНО ДОБАВИТЬ ЭТОТ ФАЙЛ
    },
    { 
        name: 'Корелла', 
        symbol: 'CORE', 
        price: 45.20, 
        color: '#FF9900', 
        history: [],
        audioFile: 'core_scream.mp3' // ТЕБЕ НУЖНО ДОБАВИТЬ ЭТОТ ФАЙЛ
    },
    { 
        name: 'Ара Сине-Желтый', 
        symbol: 'BLUEJ', 
        price: 180.00, 
        color: '#36A2EB', 
        history: [],
        audioFile: 'bluej_scream.mp3' // ТЕБЕ НУЖНО ДОБАВИТЬ ЭТОТ ФАЙЛ
    }
];

const MAX_HISTORY_POINTS = 20; 
const SCREAM_THRESHOLD = 0.5; // Минимальный рост цены, чтобы вызвать "крик" (в у.д.)

// Инициализация объекта графика
let screamingChart;

// --- ФУНКЦИИ АУДИО ---

/**
 * Воспроизводит звук крика для конкретной акции.
 * @param {string} audioFile - Путь к аудиофайлу.
 */
function playScream(audioFile) {
    // Мы используем объект Audio для воспроизведения звука в браузере
    const audio = new Audio(audioFile);
    audio.play().catch(error => {
        // Многие браузеры блокируют автоматическое воспроизведение звука до первого клика пользователя.
        console.warn("Не удалось воспроизвести звук. Пожалуйста, кликните на страницу, чтобы разрешить аудио.", error);
    });
}


// --- ФУНКЦИИ ГЕНЕРАЦИИ И ОБНОВЛЕНИЯ ДАННЫХ ---

/**
 * Генерирует новую случайную "цену" для акции.
 * @param {number} currentPrice - Текущая цена.
 * @returns {number} Новая сгенерированная цена.
 */
function generateNewPrice(currentPrice) {
    const changePercentage = (Math.random() * 0.04) - 0.02; 
    let newPrice = currentPrice * (1 + changePercentage);
    return Math.max(0.01, newPrice).toFixed(2);
}

/**
 * Обновляет данные для всех "акций" и обновляет график.
 */
function updateParrotData() {
    const now = new Date();
    const timeLabel = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;

    // 1. Обновляем данные в массиве и проверяем условия для крика
    parrotStocks.forEach(stock => {
        const oldPrice = stock.price;
        const newPrice = parseFloat(generateNewPrice(oldPrice));
        const changeValue = newPrice - oldPrice;
        
        // Обновляем текущую цену
        stock.price = newPrice;
        
        // Добавляем новую точку в историю
        stock.history.push({ 
            time: timeLabel, 
            price: newPrice,
            change: changeValue
        });

        // ПРОВЕРКА НА КРИК (значительный рост цены)
        if (changeValue >= SCREAM_THRESHOLD) {
            playScream(stock.audioFile);
            console.log(`${stock.name} кричит! Рост: ${changeValue.toFixed(2)}`);
        }

        // Убираем старые точки, если история слишком длинная
        if (stock.history.length > MAX_HISTORY_POINTS) {
            stock.history.shift();
        }
    });

    // 2. Обновляем DOM (карточки с ценами)
    updateMarketSummary();

    // 3. Обновляем данные в объекте Chart.js
    if (screamingChart) {
        screamingChart.data.labels = parrotStocks[0].history.map(item => item.time);
        
        parrotStocks.forEach((stock, index) => {
            screamingChart.data.datasets[index].data = stock.history.map(item => item.price);
        });
        
        screamingChart.update();
    }
}

/**
 * Обновляет текущие цены в HTML-блоке "market-summary".
 */
function updateMarketSummary() {
    const summaryDiv = document.getElementById('market-summary');
    summaryDiv.innerHTML = ''; 
    
    parrotStocks.forEach(stock => {
        const lastChange = stock.history.length > 0 ? stock.history[stock.history.length - 1].change : 0;
        const isUp = lastChange > 0;
        const changeClass = isUp ? 'change-up' : lastChange < 0 ? 'change-down' : '';
        const changeSymbol = isUp ? '▲' : lastChange < 0 ? '▼' : '▬';
        
        const cardHtml = `
            <div class="stock-card">
                <div class="stock-name">${stock.name} (${stock.symbol})</div>
                <div class="stock-price ${changeClass}">
                    ${stock.price} 
                    <span style="font-size: 0.5em; margin-left: 5px;">
                        ${changeSymbol} ${Math.abs(lastChange).toFixed(2)}
                    </span>
                </div>
                <p>Крик: ${(stock.price * 1.5).toFixed(0)} дБ</p>
            </div>
        `;
        summaryDiv.innerHTML += cardHtml;
    });
}


// --- ФУНКЦИИ ИНИЦИАЛИЗАЦИИ ---

/**
 * Инициализирует и создает объект Chart.js.
 */
function initializeChart() {
    const ctx = document.getElementById('screamingChart').getContext('2d');
    
    const datasets = parrotStocks.map(stock => ({
        label: `${stock.name} - Цена/Крик`,
        data: stock.history.map(item => item.price), 
        borderColor: stock.color,
        backgroundColor: stock.color + '40', 
        borderWidth: 2,
        fill: false,
        tension: 0.1 
    }));

    screamingChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [], 
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false, 
            scales: {
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: 'Цена акции / Громкость крика (у.д.)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Время'
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Изменение "цены" (громкости крика) попугаев со временем'
                }
            }
        }
    });
}

/**
 * Запуск приложения.
 */
function init() {
    // Генерируем начальные данные
    for(let i = 0; i < MAX_HISTORY_POINTS; i++) {
        updateParrotData();
    }

    // Инициализируем график
    initializeChart();
    
    // Устанавливаем таймер для автоматического обновления данных (каждые 5 секунд)
    setInterval(updateParrotData, 5000); 
}

// Запускаем приложение после загрузки DOM
document.addEventListener('DOMContentLoaded', init);


