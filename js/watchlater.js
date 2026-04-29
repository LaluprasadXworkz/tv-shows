// Watch Later Page - Complete Working Code

let watchlaterShows = [];

// Load watch later when page opens
document.addEventListener('DOMContentLoaded', function() {
    loadWatchLater();
});

async function loadWatchLater() {
    // Get watch later from localStorage
    const watchlater = JSON.parse(localStorage.getItem('watchlater') || '[]');
    
    console.log('Watch Later IDs:', watchlater); // Debug: Check what's saved
    
    if (watchlater.length === 0) {
        document.getElementById('watchlaterContainer').innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-clock" style="font-size: 60px; color: #feca57;"></i>
                <h3 class="mt-3">Nothing to watch later!</h3>
                <p class="text-muted">Click the ⏰ icon on any show to add to your queue.</p>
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
        
        // Filter only watch later shows
        watchlaterShows = allShows.filter(show => watchlater.includes(show.id));
        
        console.log('Watch Later Shows:', watchlaterShows); // Debug: Check filtered shows
        
        if (watchlaterShows.length === 0) {
            document.getElementById('watchlaterContainer').innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="fas fa-clock" style="font-size: 60px; color: #feca57;"></i>
                    <h3 class="mt-3">No shows in watch later!</h3>
                    <p class="text-muted">The shows you saved might have been removed from the API.</p>
                    <a href="shows.html" class="btn btn-primary mt-3">
                        <i class="fas fa-tv"></i> Browse Shows
                    </a>
                </div>
            `;
            return;
        }
        
        displayWatchLater();
    } catch (error) {
        console.error('Error loading watch later:', error);
        document.getElementById('watchlaterContainer').innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-exclamation-triangle" style="font-size: 60px; color: #ff6b6b;"></i>
                <h3 class="mt-3">Error loading watch later!</h3>
                <p class="text-muted">Please check your internet connection.</p>
                <button onclick="location.reload()" class="btn btn-primary mt-3">
                    <i class="fas fa-sync"></i> Try Again
                </button>
            </div>
        `;
    }
}

function displayWatchLater() {
    const container = document.getElementById('watchlaterContainer');
    let html = '<div class="row">';
    
    watchlaterShows.forEach(show => {
        const rating = show.rating.average || 'N/A';
        const stars = rating !== 'N/A' ? '⭐'.repeat(Math.floor(rating/2)) : '';
        
        html += `
            <div class="col-lg-3 col-md-4 col-sm-6 mb-4">
                <div class="show-card" style="cursor: pointer;">
                    <img src="${show.image?.medium || 'https://via.placeholder.com/300x450?text=No+Image'}" alt="${show.name}">
                    <div class="action-buttons">
                        <button class="action-btn watchlater active" onclick="event.stopPropagation(); removeFromWatchLater(${show.id})" style="background: #feca57; color: #2d3436; border: none;">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                        <button class="action-btn favorite" onclick="event.stopPropagation(); addToFavorites(${show.id})" style="background: #ff6b6b; color: white; border: none;">
                            <i class="fas fa-heart"></i> Save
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

// Global function to remove from watch later
window.removeFromWatchLater = function(id) {
    let watchlater = JSON.parse(localStorage.getItem('watchlater') || '[]');
    watchlater = watchlater.filter(wl => wl !== id);
    localStorage.setItem('watchlater', JSON.stringify(watchlater));
    
    showToast('❌ Removed from watch later');
    
    setTimeout(() => {
        location.reload();
    }, 500);
}

// Global function to add to favorites from watch later page
window.addToFavorites = function(id) {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (!favorites.includes(id)) {
        favorites.push(id);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        showToast('✅ Added to favorites! ❤️');
    } else {
        showToast('Already in favorites ❤️');
    }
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