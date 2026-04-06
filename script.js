const cardImages = {
    1: 'image_1.png', 2: 'image_2.png', 3: 'image_3.png', 4: 'image_4.png', 5: 'image_0.png'
};

let deck = [];
Object.keys(cardImages).forEach(id => {
    for (let i = 0; i < 3; i++) { deck.push(id); }
});

deck.sort(() => Math.random() - 0.5);
let scores = [0, 0, 0, 0, 0, 0]; // 6人分
let zIndexCounter = 10;

const deckBtn = document.getElementById('main-deck');
const newCardArea = document.getElementById('new-card-area');
const historyArea = document.getElementById('history-area');

deckBtn.onclick = () => {
    const currentCard = newCardArea.querySelector('.card-front');
    if (currentCard) {
        moveToHistory(currentCard);
    }

    if (deck.length === 0) {
        alert("Deck is empty!");
        return;
    }

    const cardId = deck.pop();
    const cardEl = document.createElement('div');
    cardEl.className = 'card-front';
    cardEl.draggable = true;
    cardEl.id = 'card-' + Date.now();
    cardEl.style.backgroundImage = `url('images/${cardImages[cardId]}')`;
    cardEl.style.zIndex = zIndexCounter++;

    cardEl.ondragstart = (e) => {
        // ドラッグされたのが「So far」内のカードかどうかを記録
        const isHistory = e.target.parentElement.id === "history-area";
        e.dataTransfer.setData("text/plain", e.target.id);
        e.dataTransfer.setData("isHistory", isHistory);
    };

    newCardArea.appendChild(cardEl);
};

function moveToHistory(card) {
    card.classList.add('history-card');
    const rotate = (Math.random() - 0.5) * 15;
    const translateX = (Math.random() - 0.5) * 15;
    const translateY = (Math.random() - 0.5) * 15;
    card.style.transform = `rotate(${rotate}deg) translate(${translateX}px, ${translateY}px)`;
    card.style.zIndex = zIndexCounter++;
    historyArea.appendChild(card);
}

// ドロップ処理
function drop(ev, playerIndex) {
    ev.preventDefault();
    ev.currentTarget.classList.remove('drag-over');
    
    const data = ev.dataTransfer.getData("text/plain");
    const isHistory = ev.dataTransfer.getData("isHistory") === "true";
    const draggedElement = document.getElementById(data);
    
    if (!draggedElement) return;

    if (isHistory) {
        // 【重要】So farからのドラッグなら、溜まっている全てのカードをポイント化
        const allHistoryCards = historyArea.querySelectorAll('.card-front');
        const count = allHistoryCards.length;
        
        allHistoryCards.forEach(card => card.remove());
        scores[playerIndex] += count;
    } else {
        // Now openからのドラッグなら、その1枚だけポイント化
        draggedElement.remove();
        scores[playerIndex] += 1;
    }
    
    document.getElementById(`score-${playerIndex}`).innerText = scores[playerIndex];
}

// プレイヤーボックスへのイベント登録（一括処理）
document.querySelectorAll('.player-box').forEach((box, index) => {
    box.addEventListener('dragover', (e) => {
        e.preventDefault();
        box.classList.add('drag-over');
    });
    box.addEventListener('dragleave', () => box.classList.remove('drag-over'));
    box.addEventListener('drop', (e) => drop(e, index));
});