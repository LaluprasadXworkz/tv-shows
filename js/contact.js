AOS.init({ duration: 1000, once: true });

document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;
    
    if (name && email && message) {
        const messageDiv = document.getElementById('formMessage');
        messageDiv.innerHTML = '<i class="fas fa-check-circle"></i> Thank you for your message! We\'ll get back to you soon.';
        messageDiv.className = 'form-message success';
        
        // Clear form
        document.getElementById('contactForm').reset();
        
        // Remove message after 5 seconds
        setTimeout(() => {
            messageDiv.innerHTML = '';
            messageDiv.className = 'form-message';
        }, 5000);
    }
});