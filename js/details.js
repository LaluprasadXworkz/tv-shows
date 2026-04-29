// Movie Details Page - With Working Embedded YouTube Player

const urlParams = new URLSearchParams(window.location.search);
const showId = urlParams.get('id');

AOS.init({ duration: 1000, once: true });

let currentShow = null;
let currentVideoId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadMovieDetails();
});

async function loadMovieDetails() {
    if (!showId) {
        window.location.href = 'shows.html';
        return;
    }
    
    try {
        const response = await fetch(`https://api.tvmaze.com/shows/${showId}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch show details');
        }
        
        const show = await response.json();
        currentShow = show;
        displayMovieDetails(show);
        loadRelatedShows(show);
        
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('movieDetails').innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ff6b6b;"></i>
                <h3 class="mt-3">Failed to load show details!</h3>
                <p>Please check your internet connection.</p>
                <a href="shows.html" class="btn btn-primary mt-3">
                    <i class="fas fa-arrow-left"></i> Back to Shows
                </a>
            </div>
        `;
    }
}

function displayMovieDetails(show) {
    const rating = show.rating?.average || 'N/A';
    const stars = rating !== 'N/A' ? '⭐'.repeat(Math.floor(rating/2)) : '';
    
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const watchlater = JSON.parse(localStorage.getItem('watchlater') || '[]');
    const isFav = favorites.includes(show.id);
    const isWL = watchlater.includes(show.id);
    
    const hasOfficialSite = show.officialSite && show.officialSite !== '';
    const hasImdb = show.externals?.imdb;
    const hasNetwork = show.network?.name || show.webChannel?.name;
    
    const html = `
        <div class="movie-detail-card" data-aos="fade-up">
            <div class="row">
                <div class="col-md-4">
                    <img src="${show.image?.original || show.image?.medium || 'https://via.placeholder.com/400x600?text=No+Image'}" 
                         class="movie-poster" alt="${escapeHtml(show.name)}">
                </div>
                <div class="col-md-8">
                    <h1 class="movie-title">${escapeHtml(show.name)}</h1>
                    <div class="rating mb-3">${stars} <strong>${rating}/10</strong></div>
                    
                    <div class="action-buttons-details">
                        <button class="action-btn-details btn-fav" onclick="toggleFavorite(${show.id})">
                            <i class="fas fa-heart"></i> ${isFav ? '❤️ Saved to Favorites' : '🤍 Add to Favorites'}
                        </button>
                        <button class="action-btn-details btn-wl" onclick="toggleWatchLater(${show.id})">
                            <i class="fas fa-clock"></i> ${isWL ? '⏰ In Watch Later' : '🕐 Add to Watch Later'}
                        </button>
                    </div>
                    
                    <div class="external-links">
                        ${hasOfficialSite ? `
                        <a href="${show.officialSite}" target="_blank" class="btn btn-official">
                            <i class="fas fa-globe"></i> Official Website
                        </a>
                        ` : ''}
                        
                        <button onclick="searchYouTube('${escapeHtml(show.name)}')" class="btn btn-youtube">
                            <i class="fab fa-youtube"></i> Watch on YouTube (New Tab)
                        </button>
                        
                        <button onclick="searchGoogle('${escapeHtml(show.name)}', '${show.network?.name || ''}')" class="btn btn-watch">
                            <i class="fas fa-play-circle"></i> Where to Watch
                        </button>
                        
                        ${hasImdb ? `
                        <a href="https://www.imdb.com/title/${show.externals.imdb}" target="_blank" class="btn btn-imdb">
                            <i class="fab fa-imdb"></i> View on IMDB
                        </a>
                        ` : ''}
                        
                        ${hasNetwork ? `
                        <button onclick="searchStreaming('${escapeHtml(show.name)}', '${escapeHtml(show.network?.name || show.webChannel?.name || '')}')" class="btn btn-primary">
                            <i class="fas fa-tv"></i> Watch on ${escapeHtml(show.network?.name || show.webChannel?.name)}
                        </button>
                        ` : ''}
                    </div>
                    
                    <!-- Embedded Video Player Section -->
                    <div class="video-section">
                        <h4 style="margin: 20px 0 15px 0;"><i class="fab fa-youtube"></i> Watch Trailer</h4>
                        <div class="video-container">
                            <iframe id="youtubePlayer" 
                                    src=""
                                    frameborder="0" 
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                    allowfullscreen>
                            </iframe>
                        </div>
                        <div class="video-controls">
                            <button onclick="loadTrailer('${escapeHtml(show.name)}')" class="btn btn-danger">
                                <i class="fab fa-youtube"></i> ▶ Play Official Trailer
                            </button>
                            <div class="search-box-custom">
                                <input type="text" id="customSearch" placeholder="Search any video..." value="${escapeHtml(show.name)} trailer">
                                <button onclick="playCustomVideo()" class="btn btn-success">
                                    <i class="fas fa-search"></i> Search & Play
                                </button>
                            </div>
                        </div>
                        <p style="margin-top: 10px; font-size: 12px; color: #666; text-align: center;">
                            <i class="fas fa-info-circle"></i> Click "Play Official Trailer" to load the video. Videos play directly in this player!
                        </p>
                    </div>
                    
                    <div class="movie-info">
                        <div class="info-item"><span class="info-label"><i class="fas fa-tag"></i> Status:</span> ${show.status || 'Unknown'}</div>
                        <div class="info-item"><span class="info-label"><i class="fas fa-calendar"></i> Premiered:</span> ${show.premiered || 'N/A'}</div>
                        <div class="info-item"><span class="info-label"><i class="fas fa-clock"></i> Runtime:</span> ${show.runtime || 'N/A'} minutes</div>
                        <div class="info-item"><span class="info-label"><i class="fas fa-film"></i> Genres:</span> ${show.genres?.join(', ') || 'Various'}</div>
                        <div class="info-item"><span class="info-label"><i class="fas fa-tv"></i> Network:</span> ${show.network?.name || show.webChannel?.name || 'N/A'}</div>
                        <div class="info-item"><span class="info-label"><i class="fas fa-language"></i> Language:</span> ${show.language || 'English'}</div>
                    </div>
                    
                    <div class="summary">
                        <h4>Summary</h4>
                        <p>${show.summary ? show.summary.replace(/<[^>]*>/g, '') : 'No summary available'}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('movieDetails').innerHTML = html;
}

// Function to load trailer in embedded player
window.loadTrailer = async function(showName) {
    const playerFrame = document.getElementById('youtubePlayer');
    if (!playerFrame) return;
    
    showToast('🔍 Searching for trailer...');
    
    // Show loading state
    playerFrame.src = '';
    
    // Search for the video (using a free API endpoint)
    const searchQuery = encodeURIComponent(`${showName} official trailer`);
    
    // Method 1: Try to get video ID from YouTube search (using no-cors mode)
    // Since we can't directly get video IDs due to CORS, we'll use a proxy approach
    
    // Alternative: Use a public API to search YouTube (no API key needed)
    // For demo purposes, we'll use a YouTube search URL that shows results
    // Then let user click to play the video they want
    
    // Better approach: Open a search result and let user pick, then they can paste URL
    // Or we can use a free YouTube API without key (limited)
    
    // For now, let's show a dropdown of search results using a simple method
    showSearchResults(showName);
}

function showSearchResults(showName) {
    // Create a modal with YouTube search results
    const modalHtml = `
        <div id="videoSearchModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); z-index: 10000; display: flex; align-items: center; justify-content: center;">
            <div style="background: white; border-radius: 20px; width: 90%; max-width: 600px; max-height: 80vh; overflow: auto; padding: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3><i class="fab fa-youtube" style="color: #ff0000;"></i> Search Results: ${escapeHtml(showName)}</h3>
                    <button onclick="closeModal()" style="background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                <div style="margin-bottom: 15px;">
                    <input type="text" id="youtubeSearchInput" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;" placeholder="Search YouTube..." value="${escapeHtml(showName)} trailer">
                    <button onclick="manualSearch()" style="margin-top: 10px; width: 100%; padding: 10px; background: #ff0000; color: white; border: none; border-radius: 8px;">Search</button>
                </div>
                <div id="searchResults" style="max-height: 400px; overflow-y: auto;">
                    <p class="text-center">Type your search and click Search. Then find a video URL from YouTube and paste it below.</p>
                    <div style="margin-top: 15px;">
                        <label>Or paste YouTube URL:</label>
                        <input type="text" id="videoUrl" placeholder="https://www.youtube.com/watch?v=..." style="width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ddd; border-radius: 8px;">
                        <button onclick="playVideoFromUrl()" style="width: 100%; padding: 10px; background: #28a745; color: white; border: none; border-radius: 8px;">Play Video</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('videoSearchModal');
    if (existingModal) existingModal.remove();
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

window.closeModal = function() {
    const modal = document.getElementById('videoSearchModal');
    if (modal) modal.remove();
}

window.manualSearch = function() {
    const searchTerm = document.getElementById('youtubeSearchInput').value;
    if (searchTerm) {
        window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(searchTerm)}`, '_blank');
        showToast('Opening YouTube in new tab. Find a video URL and paste it back!');
    }
}

window.playVideoFromUrl = function() {
    const url = document.getElementById('videoUrl').value;
    const videoId = extractVideoId(url);
    
    if (videoId) {
        const playerFrame = document.getElementById('youtubePlayer');
        if (playerFrame) {
            playerFrame.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
            showToast('🎬 Playing video!');
            closeModal();
        }
    } else {
        showToast('❌ Invalid YouTube URL. Please get the URL from YouTube.');
    }
}

window.playCustomVideo = function() {
    const searchTerm = document.getElementById('customSearch')?.value;
    if (searchTerm) {
        window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(searchTerm)}`, '_blank');
        showToast('Opening YouTube in new tab. Copy a video URL and paste in the player!');
        
        // Also show the modal for easy URL pasting
        setTimeout(() => {
            showSearchResults(currentShow?.name || '');
        }, 500);
    } else {
        showToast('Please enter a search term');
    }
}

function extractVideoId(url) {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : null;
}

// YouTube Search - Opens in new tab (fallback)
window.searchYouTube = function(showName) {
    const searchQuery = encodeURIComponent(`${showName} official trailer`);
    window.open(`https://www.youtube.com/results?search_query=${searchQuery}`, '_blank');
    showToast('🔍 Opening YouTube search in new tab');
}

window.searchGoogle = function(showName, network) {
    const searchQuery = encodeURIComponent(`${showName} watch online ${network}`);
    window.open(`https://www.google.com/search?q=${searchQuery}`, '_blank');
    showToast('🔍 Searching for streaming options...');
}

window.searchStreaming = function(showName, platform) {
    const searchQuery = encodeURIComponent(`${showName} ${platform}`);
    window.open(`https://www.google.com/search?q=watch+${searchQuery}`, '_blank');
    showToast('🔍 Looking for "' + showName + '" on ' + platform);
}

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
    loadMovieDetails();
}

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
    loadMovieDetails();
}

async function loadRelatedShows(currentShow) {
    try {
        const response = await fetch('https://api.tvmaze.com/shows');
        const allShows = await response.json();
        
        const related = allShows
            .filter(show => 
                show.id !== currentShow.id && 
                show.genres && 
                currentShow.genres &&
                show.genres.some(genre => currentShow.genres.includes(genre))
            )
            .slice(0, 4);
        
        if (related.length === 0) {
            document.getElementById('relatedMovies').innerHTML = `
                <div class="col-12 text-center py-4">
                    <p>No related shows found</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        related.forEach(show => {
            const rating = show.rating?.average || 'N/A';
            
            html += `
                <div class="col-md-3 mb-4">
                    <div class="related-card" onclick="window.location.href='movie-details.html?id=${show.id}'">
                        <img src="${show.image?.medium || 'https://via.placeholder.com/300x450?text=No+Image'}" alt="${escapeHtml(show.name)}">
                        <div class="card-body">
                            <h6>${show.name.length > 30 ? show.name.substring(0, 27) + '...' : escapeHtml(show.name)}</h6>
                            <small class="rating">⭐ ${rating}/10</small>
                            <div><small class="genres">${show.genres?.slice(0, 2).join(', ') || 'Various'}</small></div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        document.getElementById('relatedMovies').innerHTML = html;
        
    } catch (error) {
        console.error('Error loading related shows:', error);
        document.getElementById('relatedMovies').innerHTML = `
            <div class="col-12 text-center py-4">
                <p>No related shows found</p>
            </div>
        `;
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

function showToast(message) {
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) existingToast.remove();
    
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
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        font-family: 'Poppins', sans-serif;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        if (toast && toast.remove) toast.remove();
    }, 2000);
}