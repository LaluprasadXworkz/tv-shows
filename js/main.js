// Initialize AOS
AOS.init({ duration: 1000, once: true });

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
});

// Load trending shows
async function loadTrendingShows() {
    try {
        const response = await fetch('https://api.tvmaze.com/shows');
        const shows = await response.json();
        const trending = shows.filter(s => s.rating.average).sort((a, b) => b.rating.average - a.rating.average).slice(0, 8);
        displayShows(trending, 'trendingShows');
    } catch (error) {
        document.getElementById('trendingShows').innerHTML = '<div class="col-12 text-center"><p>Failed to load shows</p></div>';
    }
}

function displayShows(shows, containerId) {
    const container = document.getElementById(containerId);
    let html = '';
    
    shows.forEach(show => {
        const rating = show.rating.average || 'N/A';
        const stars = rating !== 'N/A' ? '⭐'.repeat(Math.floor(rating/2)) : '';
        
        html += `
            <div class="col-lg-3 col-md-4 col-sm-6 mb-4" data-aos="fade-up">
                <div class="show-card" onclick="window.location.href='movie-details.html?id=${show.id}'">
                    <img src="${show.image?.medium || 'https://via.placeholder.com/300x450?text=No+Image'}" alt="${show.name}">
                    <div class="card-body">
                        <h6 class="card-title">${show.name}</h6>
                        <div class="rating">${stars} ${rating}/10</div>
                        <div class="genres">${show.genres.slice(0, 2).join(', ') || 'Various'}</div>
                        <span class="status ${show.status === 'Running' ? 'status-running' : 'status-ended'}">${show.status}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

loadTrendingShows();