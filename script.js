document.addEventListener('DOMContentLoaded', function() {
    'use strict';

    // Mobile Menu
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : 'auto';
        });

        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
        });
    }

    // Active Page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-menu a').forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });

    // Certificate Modal
    window.openCertificate = function(imagePath, caption) {
        event.preventDefault();
        const modal = document.getElementById('certModal');
        const img = document.getElementById('modalImage');
        const cap = document.getElementById('modalCaption');
        
        if (modal && img && cap) {
            img.src = imagePath;
            cap.innerHTML = caption || '';
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    };

    window.closeCertificateModal = function() {
        const modal = document.getElementById('certModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    };

    // ===== CONTACT FORM HANDLER WITH NETLIFY FUNCTIONS =====
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = {
                name: document.getElementById('name')?.value || '',
                email: document.getElementById('email')?.value || '',
                phone: document.getElementById('phone')?.value || '',
                company: document.getElementById('company')?.value || '',
                subject: document.getElementById('subject')?.value || 'General Inquiry',
                message: document.getElementById('message')?.value || ''
            };

            // Validate required fields
            if (!formData.name || !formData.email || !formData.phone || !formData.message) {
                showFormStatus('Please fill in all required fields', 'error');
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                showFormStatus('Please enter a valid email address', 'error');
                return;
            }

            // Phone validation (basic)
            const phoneRegex = /^[\d\+\-\s]{10,}$/;
            if (!phoneRegex.test(formData.phone)) {
                showFormStatus('Please enter a valid phone number', 'error');
                return;
            }

            // Show loading state
            const submitBtn = document.getElementById('submitBtn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            try {
                // Send to Netlify Function
                const response = await fetch('/.netlify/functions/send-email', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (response.ok) {
                    // Show success modal
                    const successModal = document.getElementById('successModal');
                    if (successModal) {
                        successModal.style.display = 'flex';
                    }
                    contactForm.reset();
                    showFormStatus('', 'hidden'); // Clear any status
                } else {
                    showFormStatus(result.error || 'Failed to send message. Please try again.', 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                showFormStatus('Network error. Please check your connection.', 'error');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Helper function to show form status
    function showFormStatus(message, type) {
        const statusDiv = document.getElementById('formStatus');
        if (!statusDiv) return;

        if (type === 'hidden') {
            statusDiv.style.display = 'none';
            return;
        }

        statusDiv.style.display = 'block';
        statusDiv.textContent = message;
        statusDiv.style.backgroundColor = type === 'error' ? '#ffebee' : '#e8f5e9';
        statusDiv.style.color = type === 'error' ? '#c62828' : '#2e7d32';
        statusDiv.style.border = `1px solid ${type === 'error' ? '#ef9a9a' : '#a5d6a7'}`;
    }

    // Modal Functions
    window.closeModal = function() {
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.style.display = 'none';
        }
    };

    // Close on outside click
    window.onclick = function(event) {
        const successModal = document.getElementById('successModal');
        if (event.target === successModal) {
            successModal.style.display = 'none';
        }
        
        const certModal = document.getElementById('certModal');
        if (event.target === certModal) {
            certModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    };

    // Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const certModal = document.getElementById('certModal');
            const successModal = document.getElementById('successModal');
            
            if (certModal && certModal.style.display === 'flex') {
                certModal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
            
            if (successModal && successModal.style.display === 'flex') {
                successModal.style.display = 'none';
            }
        }
    });

    // Product Pills
    const pills = document.querySelectorAll('.product-pill');
    if (pills.length) {
        pills.forEach(pill => {
            pill.addEventListener('click', function() {
                pills.forEach(p => p.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }

    // Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Phone Validation
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9+]/g, '');
        });
    });
});