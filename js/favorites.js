// Favorites Page - Complete Working Code

let favoriteShows = [];

// Load favorites when page opens
document.addEventListener('DOMContentLoaded', function() {
    loadFavorites();
});

async function loadFavorites() {
    // Get favorites from localStorage
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    console.log('Favorites IDs:', favorites); // Debug: Check what's saved
    
    if (favorites.length === 0) {
        document.getElementById('favoritesContainer').innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-heart" style="font-size: 60px; color: #ff6b6b;"></i>
                <h3 class="mt-3">No favorites yet!</h3>
                <p class="text-muted">Click the ❤️ icon on any show to add to favorites.</p>
                <a href="shows.html" class="btn btn-primary mt-3">
                    <i class="fas fa-tv"></i> Browse Shows
                </a>
            </div>
        `;
        return;
    }
    
    try {
        // Fetch all shows from API
        const response = await fetch('https://api.tvmaze.com/shows');
        const allShows = await response.json();
        
        // Filter only favorite shows
        favoriteShows = allShows.filter(show => favorites.includes(show.id));
        
        console.log('Favorite Shows:', favoriteShows); // Debug: Check filtered shows
        
        if (favoriteShows.length === 0) {
            document.getElementById('favoritesContainer').innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="fas fa-heart" style="font-size: 60px; color: #ff6b6b;"></i>
                    <h3 class="mt-3">No favorites found!</h3>
                    <p class="text-muted">The shows you saved might have been removed from the API.</p>
                    <a href="shows.html" class="btn btn-primary mt-3">
                        <i class="fas fa-tv"></i> Browse Shows
                    </a>
                </div>
            `;
            return;
        }
        
        displayFavorites();
    } catch (error) {
        console.error('Error loading favorites:', error);
        document.getElementById('favoritesContainer').innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-exclamation-triangle" style="font-size: 60px; color: #ff6b6b;"></i>
                <h3 class="mt-3">Error loading favorites!</h3>
                <p class="text-muted">Please check your internet connection.</p>
                <button onclick="location.reload()" class="btn btn-primary mt-3">
                    <i class="fas fa-sync"></i> Try Again
                </button>
            </div>
        `;
    }
}

function displayFavorites() {
    const container = document.getElementById('favoritesContainer');
    let html = '<div class="row">';
    
    favoriteShows.forEach(show => {
        const rating = show.rating.average || 'N/A';
        const stars = rating !== 'N/A' ? '⭐'.repeat(Math.floor(rating/2)) : '';
        
        html += `
            <div class="col-lg-3 col-md-4 col-sm-6 mb-4">
                <div class="show-card" style="cursor: pointer;">
                    <img src="${show.image?.medium || 'https://via.placeholder.com/300x450?text=No+Image'}" alt="${show.name}">
                    <div class="action-buttons">
                        <button class="action-btn favorite active" onclick="event.stopPropagation(); removeFromFavorites(${show.id})" style="background: #ff6b6b; color: white; border: none;">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                    </div>
                    <div class="card-body" onclick="window.location.href='movie-details.html?id=${show.id}'">
                        <h6 class="card-title">${show.name.length > 30 ? show.name.substring(0, 27) + '...' : show.name}</h6>
                        <div class="rating">${stars} ${rating}/10</div>
                        <div class="genres">${show.genres.slice(0, 2).join(', ') || 'Various'}</div>
                        <span class="status ${show.status === 'Running' ? 'status-running' : 'status-ended'}">${show.status}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Global function to remove from favorites
window.removeFromFavorites = function(id) {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    favorites = favorites.filter(fav => fav !== id);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    
    // Show toast notification
    showToast('❌ Removed from favorites');
    
    // Reload the page to update the list
    setTimeout(() => {
        location.reload();
    }, 500);
}

function showToast(message) {
    const toast = document.createElement('div');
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
    setTimeout(() => toast.remove(), 2000);
}

// Add animation CSS if not already present
if (!document.querySelector('#toast-style')) {
    const style = document.createElement('style');
    style.id = 'toast-style';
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
        }
        .action-btn:hover {
            transform: scale(1.05);
        }
    `;
    document.head.appendChild(style);
}