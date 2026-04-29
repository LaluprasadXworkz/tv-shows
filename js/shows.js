let allShows = [];
let currentDisplayShows = [];

AOS.init({ duration: 1000, once: true });

const urlParams = new URLSearchParams(window.location.search);
const isTrending = urlParams.get('trending') === 'true';

document.addEventListener('DOMContentLoaded', function() {
    loadShows();
});

async function loadShows() {
    try {
        // Show loading state
        document.getElementById('showsContainer').innerHTML = `
            <div class="col-12 text-center">
                <div class="loader"></div>
                <p class="mt-3">Loading ${isTrending ? 'trending' : 'all'} shows...</p>
            </div>
        `;
        
        // Fetch from API
        const response = await fetch('https://api.tvmaze.com/shows');
        
        if (!response.ok) {
            throw new Error('Failed to fetch shows');
        }
        
        allShows = await response.json();
        
        // If trending, filter by rating
        if (isTrending) {
            allShows = allShows.filter(show => show.rating && show.rating.average > 7);
            allShows.sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0));
        }
        
        console.log(`Loaded ${allShows.length} shows`); // Debug
        
        // Display first 24 shows
        currentDisplayShows = allShows.slice(0, 24);
        displayShows(currentDisplayShows);
        
        // Setup filters
        setupFilters();
        
    } catch (error) {
        console.error('Error loading shows:', error);
        document.getElementById('showsContainer').innerHTML = `
            <div class="col-12">
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ff6b6b;"></i>
                    <h3 class="mt-3">Failed to load shows!</h3>
                    <p>Please check your internet connection and try again.</p>
                    <button onclick="location.reload()" class="btn btn-primary mt-3">
                        <i class="fas fa-sync"></i> Try Again
                    </button>
                </div>
            </div>
        `;
    }
}

function displayShows(shows) {
    const container = document.getElementById('showsContainer');
    
    if (!shows || shows.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="error-message">
                    <i class="fas fa-tv" style="font-size: 48px; color: #ff6b6b;"></i>
                    <h3 class="mt-3">No shows found!</h3>
                    <p>Try changing your search or filter criteria.</p>
                </div>
            </div>
        `;
        return;
    }
    
    // Get saved favorites and watch later
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const watchlater = JSON.parse(localStorage.getItem('watchlater') || '[]');
    
    let html = '';
    
    shows.forEach(show => {
        const rating = show.rating?.average || 'N/A';
        const stars = rating !== 'N/A' ? '⭐'.repeat(Math.floor(rating/2)) : '';
        const isFav = favorites.includes(show.id);
        const isWL = watchlater.includes(show.id);
        
        html += `
            <div class="col-lg-3 col-md-4 col-sm-6 mb-4" data-aos="fade-up">
                <div class="show-card">
                    <img src="${show.image?.medium || 'https://via.placeholder.com/300x450?text=No+Image'}" alt="${show.name}">
                    <div class="action-buttons">
                        <button class="action-btn favorite" onclick="event.stopPropagation(); toggleFavorite(${show.id})" 
                            style="background: ${isFav ? '#ff6b6b' : 'white'}; color: ${isFav ? 'white' : '#ff6b6b'};">
                            <i class="fas fa-heart"></i> ${isFav ? '❤️' : '🤍'}
                        </button>
                        <button class="action-btn watchlater" onclick="event.stopPropagation(); toggleWatchLater(${show.id})"
                            style="background: ${isWL ? '#feca57' : 'white'}; color: ${isWL ? '#2d3436' : '#feca57'};">
                            <i class="fas fa-clock"></i> ${isWL ? '⏰' : '🕐'}
                        </button>
                    </div>
                    <div class="card-body" onclick="window.location.href='movie-details.html?id=${show.id}'">
                        <h6 class="card-title">${show.name.length > 35 ? show.name.substring(0, 32) + '...' : show.name}</h6>
                        <div class="rating">${stars} ${rating}/10</div>
                        <div class="genres">${show.genres?.slice(0, 2).join(', ') || 'Various'}</div>
                        <span class="status ${show.status === 'Running' ? 'status-running' : 'status-ended'}">
                            ${show.status || 'Unknown'}
                        </span>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    
    // Re-initialize AOS for new elements
    AOS.refresh();
}

// Toggle Favorite
window.toggleFavorite = function(id) {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    if (favorites.includes(id)) {
        favorites = favorites.filter(fav => fav !== id);
        showToast('❌ Removed from favorites');
    } else {
        favorites.push(id);
        showToast('✅ Added to favorites! ❤️');
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
    
    // Refresh display to update button states
    applyFiltersAndDisplay();
}

// Toggle Watch Later
window.toggleWatchLater = function(id) {
    let watchlater = JSON.parse(localStorage.getItem('watchlater') || '[]');
    
    if (watchlater.includes(id)) {
        watchlater = watchlater.filter(wl => wl !== id);
        showToast('❌ Removed from watch later');
    } else {
        watchlater.push(id);
        showToast('✅ Added to watch later! ⏰');
    }
    localStorage.setItem('watchlater', JSON.stringify(watchlater));
    
    // Refresh display to update button states
    applyFiltersAndDisplay();
}

// Apply filters and display
function applyFiltersAndDisplay() {
    let filtered = [...allShows];
    
    // Get filter values
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase().trim();
    const genre = document.getElementById('genreFilter')?.value;
    const status = document.getElementById('statusFilter')?.value;
    const sort = document.getElementById('sortFilter')?.value;
    
    // Apply search filter
    if (searchTerm) {
        filtered = filtered.filter(show => 
            show.name.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply genre filter
    if (genre && genre !== 'all') {
        filtered = filtered.filter(show => 
            show.genres && show.genres.includes(genre)
        );
    }
    
    // Apply status filter
    if (status && status !== 'all') {
        filtered = filtered.filter(show => 
            show.status === status
        );
    }
    
    // Apply sorting
    if (sort === 'high') {
        filtered.sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0));
    } else if (sort === 'low') {
        filtered.sort((a, b) => (a.rating?.average || 0) - (b.rating?.average || 0));
    }
    
    // Display filtered shows (first 24)
    currentDisplayShows = filtered.slice(0, 24);
    displayShows(currentDisplayShows);
}

// Setup event listeners for filters
function setupFilters() {
    const searchInput = document.getElementById('searchInput');
    const genreFilter = document.getElementById('genreFilter');
    const statusFilter = document.getElementById('statusFilter');
    const sortFilter = document.getElementById('sortFilter');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            applyFiltersAndDisplay();
        });
    }
    
    if (genreFilter) {
        genreFilter.addEventListener('change', function() {
            applyFiltersAndDisplay();
        });
    }
    
    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            applyFiltersAndDisplay();
        });
    }
    
    if (sortFilter) {
        sortFilter.addEventListener('change', function() {
            applyFiltersAndDisplay();
        });
    }
}

// Show toast notification
function showToast(message) {
    // Remove existing toast
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ff6b6b, #ee5a24);
        color: white;
        padding: 12px 24px;
        border-radius: 50px;
        font-weight: 600;
        z-index: 9999;
        animation: slideInOut 2s ease;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        font-family: 'Poppins', sans-serif;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        if (toast && toast.remove) {
            toast.remove();
        }
    }, 2000);
}

// Add animation CSS if not present
if (!document.querySelector('#toast-animation-style')) {
    const style = document.createElement('style');
    style.id = 'toast-animation-style';
    style.textContent = `
        @keyframes slideInOut {
            0% { opacity: 0; transform: translateX(100px); }
            15% { opacity: 1; transform: translateX(0); }
            85% { opacity: 1; transform: translateX(0); }
            100% { opacity: 0; transform: translateX(100px); }
        }
        .action-btn {
            cursor: pointer;
            transition: all 0.3s;
            padding: 5px 10px;
            border-radius: 20px;
            font-size: 12px;
            border: none;
            width: auto !important;
            height: auto !important;
        }
        .action-btn:hover {
            transform: scale(1.05);
        }
        .action-buttons {
            display: flex;
            gap: 8px;
            position: absolute;
            top: 10px;
            right: 10px;
            opacity: 0;
            transition: opacity 0.3s;
            z-index: 10;
        }
        .show-card {
            position: relative;
        }
        .show-card:hover .action-buttons {
            opacity: 1;
        }
        .error-message {
            text-align: center;
            padding: 50px;
            background: white;
            border-radius: 15px;
            margin: 20px 0;
        }
        .shows-grid {
            min-height: 400px;
        }
        .loader {
            width: 50px;
            height: 50px;
            border: 3px solid #f3f3f3;
            border-top: 3px solid #ff6b6b;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
}