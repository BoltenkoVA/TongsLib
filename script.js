// База данных книг
let books = JSON.parse(localStorage.getItem('libraryBooks')) || [];

// Элементы DOM
const bookForm = document.getElementById('book-form');
const booksContainer = document.getElementById('books-container');
const searchInput = document.getElementById('search-input');
const genreFilter = document.getElementById('genre-filter');
const statusFilter = document.getElementById('status-filter');
const sortYearBtn = document.getElementById('sort-year');

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    renderBooks();
    updateStatistics();
    
    // Обработчик формы добавления книги
    bookForm.addEventListener('submit', function(e) {
        e.preventDefault();
        addBook();
    });
    
    // Обработчики фильтров
    searchInput.addEventListener('input', renderBooks);
    genreFilter.addEventListener('change', renderBooks);
    statusFilter.addEventListener('change', renderBooks);
    sortYearBtn.addEventListener('click', sortByYear);
    
    // Обработчик рейтинга
    const ratingSlider = document.getElementById('book-rating');
    const ratingValue = document.getElementById('rating-value');
    ratingSlider.addEventListener('input', function() {
        ratingValue.textContent = this.value;
    });
});

// Добавление книги
function addBook() {
    const book = {
        id: Date.now(),
        title: document.getElementById('book-title').value,
        author: document.getElementById('book-author').value,
        genre: document.getElementById('book-genre').value,
        year: document.getElementById('book-year').value,
        location: document.getElementById('book-location').value,
        status: document.getElementById('book-status').value,
        rating: document.getElementById('book-rating').value,
        dateAdded: new Date().toISOString()
    };
    
    books.push(book);
    saveBooks();
    renderBooks();
    updateStatistics();
    bookForm.reset();
    document.getElementById('rating-value').textContent = '5';
}

// Сохранение в LocalStorage
function saveBooks() {
    localStorage.setItem('libraryBooks', JSON.stringify(books));
}

// Отображение книг
function renderBooks() {
    let filteredBooks = [...books];
    
    // Поиск
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filteredBooks = filteredBooks.filter(book => 
            book.title.toLowerCase().includes(searchTerm) || 
            book.author.toLowerCase().includes(searchTerm)
        );
    }
    
    // Фильтрация по жанру
    const genre = genreFilter.value;
    if (genre) {
        filteredBooks = filteredBooks.filter(book => book.genre === genre);
    }
    
    // Фильтрация по статусу
    const status = statusFilter.value;
    if (status) {
        filteredBooks = filteredBooks.filter(book => book.status === status);
    }
    
    // Отрисовка
    booksContainer.innerHTML = '';
    filteredBooks.forEach(book => {
        const bookCard = document.createElement('div');
        bookCard.className = 'book-card';
        bookCard.innerHTML = `
            <h3>${book.title}</h3>
            <p class="book-info"><strong>Автор:</strong> ${book.author}</p>
            <p class="book-info"><strong>Жанр:</strong> ${book.genre}</p>
            <p class="book-info"><strong>Год:</strong> ${book.year}</p>
            <p class="book-info"><strong>Место:</strong> ${book.location}</p>
            <p class="book-info"><strong>Статус:</strong> ${book.status}</p>
            <p class="book-info"><strong>Рейтинг:</strong> ${'★'.repeat(book.rating)}</p>
            <button onclick="changeStatus(${book.id})" class="btn-secondary">Изменить статус</button>
            <button onclick="deleteBook(${book.id})" class="btn-secondary" style="background-color: #ff6b6b; margin-left: 10px;">Удалить</button>
        `;
        booksContainer.appendChild(bookCard);
    });
}

// Сортировка по году
function sortByYear() {
    books.sort((a, b) => a.year - b.year);
    renderBooks();
}

// Изменение статуса
function changeStatus(bookId) {
    const book = books.find(b => b.id === bookId);
    if (book) {
        const statuses = ['Не прочитана', 'В процессе', 'Прочитана'];
        const currentIndex = statuses.indexOf(book.status);
        book.status = statuses[(currentIndex + 1) % statuses.length];
        saveBooks();
        renderBooks();
        updateStatistics();
    }
}

// Удаление книги
function deleteBook(bookId) {
    if (confirm('Вы уверены, что хотите удалить эту книгу?')) {
        books = books.filter(book => book.id !== bookId);
        saveBooks();
        renderBooks();
        updateStatistics();
    }
}

// Обновление статистики
function updateStatistics() {
    document.getElementById('total-books').textContent = books.length;
    document.getElementById('read-books').textContent = books.filter(book => book.status === 'Прочитана').length;
    document.getElementById('reading-books').textContent = books.filter(book => book.status === 'В процессе').length;
    
    // Статистика по жанрам
    const genreStats = {};
    books.forEach(book => {
        genreStats[book.genre] = (genreStats[book.genre] || 0) + 1;
    });
    
    const genreStatsElement = document.getElementById('genre-stats');
    genreStatsElement.innerHTML = '';
    for (const [genre, count] of Object.entries(genreStats)) {
        const genreElement = document.createElement('div');
        genreElement.textContent = `${genre}: ${count}`;
        genreStatsElement.appendChild(genreElement);
    }
    
    // Обновление круговой диаграммы
    updateGenreChart(genreStats);
}

// Круговая диаграмма жанров
function updateGenreChart(genreStats) {
    const ctx = document.getElementById('genre-chart').getContext('2d');
    
    // Удаляем предыдущую диаграмму если существует
    if (window.genreChart) {
        window.genreChart.destroy();
    }
    
    if (Object.keys(genreStats).length > 0) {
        window.genreChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(genreStats),
                datasets: [{
                    data: Object.values(genreStats),
                    backgroundColor: [
                        '#8B4513', '#A0522D', '#D2691E', '#CD853F', '#F4A460', '#DEB887'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

// Экспорт в CSV
document.getElementById('export-csv').addEventListener('click', function() {
    const headers = ['Название', 'Автор', 'Жанр', 'Год', 'Место', 'Статус', 'Рейтинг'];
    const csvContent = [
        headers.join(','),
        ...books.map(book => [
            `"${book.title}"`,
            `"${book.author}"`,
            `"${book.genre}"`,
            book.year,
            `"${book.location}"`,
            `"${book.status}"`,
            book.rating
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'library_export.csv';
    a.click();
    URL.revokeObjectURL(url);
});

// Экспорт в JSON
document.getElementById('export-json').addEventListener('click', function() {
    const dataStr = JSON.stringify(books, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'library_export.json';
    a.click();
    URL.revokeObjectURL(url);
});

// Импорт данных
document.getElementById('import-btn').addEventListener('click', function() {
    document.getElementById('import-file').click();
});

document.getElementById('import-file').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedBooks = JSON.parse(e.target.result);
                if (Array.isArray(importedBooks)) {
                    books = importedBooks;
                    saveBooks();
                    renderBooks();
                    updateStatistics();
                    alert('Данные успешно импортированы!');
                }
            } catch (error) {
                alert('Ошибка при импорте файла');
            }
        };
        reader.readAsText(file);
    }
});