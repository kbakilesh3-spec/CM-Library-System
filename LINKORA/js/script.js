/**
 * LINKORA – LinkedIn Personal Branding & Lead Management Platform
 * Main JavaScript File (Vanilla JS)
 * Connected to Google Apps Script Web App backend
 */

// Google Apps Script Web App Endpoint (Updated)
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzL6ASjcq5ESAji2548MyZR1PtI_2bnye-ZW2DO2J-q6bD1OCfvYcNvcCg-IDy5Lsn5zg/exec';

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMobileDrawer();
    initCounters();
    initScrollReveal();
    initModals();
    initForms();
    initBackToTop();
    initSmoothScroll();
    initFAQAccordion();
    initPricingToggle();
    initContactPageForm();
    initBookAuditPageForm();
});

/* ==========================================================================
   Google Apps Script Fetch Helper
   ========================================================================== */
async function sendLeadToAppsScript(payload) {
    try {
        const response = await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            try {
                const data = await response.json();
                return { success: true, data };
            } catch (e) {
                return { success: true };
            }
        }
        return { success: false, error: 'Server returned error status' };
    } catch (networkError) {
        // Fallback for CORS mode
        try {
            await fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8'
                },
                body: JSON.stringify(payload)
            });
            return { success: true, fallback: true };
        } catch (fallbackErr) {
            console.error('Google Apps Script submission error:', fallbackErr);
            return { success: false, error: fallbackErr.message || 'Submission failed' };
        }
    }
}

/* ==========================================================================
   1. Navbar & Scroll Spy
   ========================================================================== */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    function handleScroll() {
        if (!navbar) return;
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        if (sections.length > 0) {
            let currentSectionId = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 130;
                const sectionHeight = section.offsetHeight;
                if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                    currentSectionId = section.getAttribute('id');
                }
            });

            if (currentSectionId) {
                navLinks.forEach(link => {
                    const href = link.getAttribute('href');
                    if (href === `#${currentSectionId}` || href.endsWith(`#${currentSectionId}`)) {
                        navLinks.forEach(l => l.classList.remove('active'));
                        link.classList.add('active');
                    }
                });
            }
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
}

/* ==========================================================================
   2. Mobile Drawer Navigation
   ========================================================================== */
function initMobileDrawer() {
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const drawerClose = document.getElementById('drawerClose');
    const drawerOverlay = document.getElementById('drawerOverlay');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    if (!mobileToggle || !mobileDrawer) return;

    function openDrawer() {
        mobileDrawer.classList.add('open');
        if (drawerOverlay) drawerOverlay.classList.add('active');
        mobileToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        mobileDrawer.classList.remove('open');
        if (drawerOverlay) drawerOverlay.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    mobileToggle.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);

    drawerLinks.forEach(link => {
        link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
            closeDrawer();
        }
    });
}

/* ==========================================================================
   3. Statistics Counter Animation
   ========================================================================== */
function initCounters() {
    const counters = document.querySelectorAll('.stat-counter');
    let hasAnimated = false;

    if (counters.length === 0) return;

    function runAnimation() {
        if (hasAnimated) return;
        hasAnimated = true;
        counters.forEach(counter => {
            animateNumber(counter);
        });
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    runAnimation();
                }
            });
        }, { threshold: 0.2 });

        const statsSections = document.querySelectorAll('.stats-section, #stats, #results-stats, #trust-stats');
        statsSections.forEach(sec => observer.observe(sec));
    } else {
        runAnimation();
    }
}

function animateNumber(element) {
    const target = parseFloat(element.getAttribute('data-target'));
    if (isNaN(target)) return;
    const decimals = parseInt(element.getAttribute('data-decimals') || '0', 10);
    const duration = 2000;
    const startTime = performance.now();

    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeProgress = 1 - Math.pow(1 - progress, 4);
        const currentVal = easeProgress * target;

        element.textContent = decimals > 0 ? currentVal.toFixed(decimals) : Math.floor(currentVal);

        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = decimals > 0 ? target.toFixed(decimals) : target;
        }
    }

    requestAnimationFrame(updateCounter);
}

/* ==========================================================================
   4. Scroll Reveal Animations
   ========================================================================== */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('[data-reveal]');
    
    if (revealElements.length === 0) return;

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    const delay = parseInt(element.getAttribute('data-delay') || '0', 10);
                    
                    if (delay > 0) {
                        setTimeout(() => {
                            element.classList.add('revealed');
                        }, delay);
                    } else {
                        element.classList.add('revealed');
                    }

                    revealObserver.unobserve(element);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -20px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('revealed'));
    }
}

/* ==========================================================================
   5. Interactive Modals
   ========================================================================== */
function initModals() {
    const openModalButtons = document.querySelectorAll('.open-modal-btn');
    const modalOverlays = document.querySelectorAll('.modal-overlay');
    const closeButtons = document.querySelectorAll('.modal-close');

    openModalButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const modalId = btn.getAttribute('data-modal') || 'auditModal';
            const targetModal = document.getElementById(modalId);
            if (targetModal) {
                targetModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal-overlay');
            if (modal) closeModal(modal);
        });
    });

    modalOverlays.forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeModal(overlay);
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            modalOverlays.forEach(modal => {
                if (modal.classList.contains('active')) {
                    closeModal(modal);
                }
            });
        }
    });
}

/* ==========================================================================
   6. General Site Forms (Home Page & Modals)
   ========================================================================== */
function initForms() {
    // Quick Contact Form (Index Page)
    const homeContactForm = document.getElementById('contactForm');
    const homeContactSuccess = document.getElementById('contactSuccessMsg');

    if (homeContactForm) {
        homeContactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = homeContactForm.querySelector('button[type="submit"]');
            const originalBtnHtml = submitBtn ? submitBtn.innerHTML : 'Send Message';

            const payload = {
                type: "Contact",
                name: (document.getElementById('cName')?.value || '').trim(),
                email: (document.getElementById('cEmail')?.value || '').trim(),
                phone: (document.getElementById('cPhone')?.value || '').trim(),
                linkedin: '',
                service: document.getElementById('cService')?.value || 'General Inquiry',
                budget: '',
                goal: '',
                message: (document.getElementById('cMessage')?.value || '').trim()
            };

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
            }

            const result = await sendLeadToAppsScript(payload);

            if (result.success) {
                homeContactForm.style.display = 'none';
                if (homeContactSuccess) homeContactSuccess.style.display = 'block';
                homeContactForm.reset();
            } else {
                alert('Submission failed. Please try again.');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnHtml;
                }
            }
        });
    }

    // Modal Audit Form (Across All Pages)
    const modalAuditForm = document.getElementById('modalAuditForm');
    const modalSuccess = document.getElementById('modalSuccess');

    if (modalAuditForm) {
        modalAuditForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = modalAuditForm.querySelector('button[type="submit"]');
            const originalBtnHtml = submitBtn ? submitBtn.innerHTML : 'Confirm Booking';

            const payload = {
                type: "Audit",
                name: (document.getElementById('mName')?.value || '').trim(),
                email: (document.getElementById('mEmail')?.value || '').trim(),
                phone: '',
                linkedin: (document.getElementById('mProfile')?.value || '').trim(),
                service: '',
                budget: '',
                goal: document.getElementById('mGoal')?.value || 'Build Personal Brand',
                message: 'Submitted via 1:1 Growth Audit Modal'
            };

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
            }

            const result = await sendLeadToAppsScript(payload);

            if (result.success) {
                modalAuditForm.style.display = 'none';
                if (modalSuccess) modalSuccess.style.display = 'block';
                modalAuditForm.reset();
            } else {
                alert('Submission failed. Please check your connection and try again.');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnHtml;
                }
            }
        });
    }

    // Quick Audit Form (Index Page)
    const auditQuickForm = document.getElementById('auditQuickForm');
    const auditSuccessMsg = document.getElementById('auditSuccessMsg');

    if (auditQuickForm) {
        auditQuickForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = auditQuickForm.querySelector('button[type="submit"]');
            const originalBtnHtml = submitBtn ? submitBtn.innerHTML : 'Claim ₹1 Diagnostic Scorecard';

            const payload = {
                type: "Audit",
                name: (document.getElementById('quickName')?.value || '').trim(),
                email: (document.getElementById('quickEmail')?.value || '').trim(),
                phone: (document.getElementById('quickPhone')?.value || '').trim(),
                linkedin: (document.getElementById('quickLinkedin')?.value || '').trim(),
                service: '',
                budget: '',
                goal: document.getElementById('quickGoal')?.value || 'Build Personal Brand',
                message: 'Submitted via ₹1 Diagnostic Card on Home Page'
            };

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
            }

            const result = await sendLeadToAppsScript(payload);

            if (result.success) {
                auditQuickForm.style.display = 'none';
                if (auditSuccessMsg) auditSuccessMsg.style.display = 'block';
                auditQuickForm.reset();
            } else {
                alert('Submission failed. Please try again.');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnHtml;
                }
            }
        });
    }
}

/* ==========================================================================
   7. Back to Top Button
   ========================================================================== */
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }, { passive: true });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/* ==========================================================================
   8. Smooth Scroll with Nav Offset
   ========================================================================== */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || href === '#' || href === '#privacy' || href === '#terms' || href === '#cookies') return;
            
            try {
                const targetElement = document.querySelector(href);
                if (targetElement) {
                    e.preventDefault();
                    const navbar = document.getElementById('navbar');
                    const navHeight = navbar ? navbar.offsetHeight : 76;
                    const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            } catch (err) {
                // Ignore non-selector anchors
            }
        });
    });
}

/* ==========================================================================
   9. Expandable FAQ Accordion
   ========================================================================== */
function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length === 0) return;

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        if (questionBtn && answer) {
            questionBtn.addEventListener('click', () => {
                const isActive = item.classList.contains('active');

                // Close all other items
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        const otherAns = otherItem.querySelector('.faq-answer');
                        if (otherAns) otherAns.style.maxHeight = null;
                    }
                });

                if (isActive) {
                    item.classList.remove('active');
                    answer.style.maxHeight = null;
                } else {
                    item.classList.add('active');
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                }
            });
        }
    });
}

/* ==========================================================================
   10. Interactive Pricing Toggle (Monthly / Yearly)
   ========================================================================== */
function initPricingToggle() {
    const monthlyBtn = document.getElementById('pricingMonthlyBtn');
    const yearlyBtn = document.getElementById('pricingYearlyBtn');
    const priceElements = document.querySelectorAll('[data-monthly-price]');

    if (!monthlyBtn || !yearlyBtn) return;

    function setBillingCycle(isYearly) {
        if (isYearly) {
            yearlyBtn.classList.add('active');
            monthlyBtn.classList.remove('active');
        } else {
            monthlyBtn.classList.add('active');
            yearlyBtn.classList.remove('active');
        }

        priceElements.forEach(el => {
            const monthlyPrice = el.getAttribute('data-monthly-price');
            const yearlyPrice = el.getAttribute('data-yearly-price');
            const periodEl = el.closest('.plan-price') ? el.closest('.plan-price').querySelector('.period') : null;

            if (isYearly) {
                el.textContent = yearlyPrice;
                if (periodEl) periodEl.textContent = '/ month (billed yearly)';
            } else {
                el.textContent = monthlyPrice;
                if (periodEl) periodEl.textContent = '/ month';
            }
        });
    }

    monthlyBtn.addEventListener('click', () => setBillingCycle(false));
    yearlyBtn.addEventListener('click', () => setBillingCycle(true));
}

/* ==========================================================================
   11. Contact Page Form (Connected to Google Apps Script)
   ========================================================================== */
function initContactPageForm() {
    const contactPageForm = document.getElementById('contactPageForm');
    const contactPageSuccess = document.getElementById('contactPageSuccess');
    const contactPageError = document.getElementById('contactPageError');

    if (!contactPageForm) return;

    contactPageForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Perform client-side validation
        const nameInput = document.getElementById('cpFullName');
        const emailInput = document.getElementById('cpEmail');
        const phoneInput = document.getElementById('cpPhone');
        const linkedinInput = document.getElementById('cpLinkedin');
        const serviceInput = document.getElementById('cpService');
        const budgetInput = document.getElementById('cpBudget');
        const messageInput = document.getElementById('cpMessage');
        const consentCheckbox = document.getElementById('cpConsent');

        if (!nameInput || !emailInput || !phoneInput || !consentCheckbox) return;

        if (!nameInput.value.trim() || !emailInput.value.trim() || !phoneInput.value.trim()) {
            alert('Please fill in all required fields marked with *');
            return;
        }

        if (!consentCheckbox.checked) {
            alert('Please agree to be contacted by LINKORA regarding your enquiry.');
            return;
        }

        const submitBtn = contactPageForm.querySelector('button[type="submit"]');
        const originalBtnHtml = submitBtn ? submitBtn.innerHTML : 'Send Enquiry →';

        // Prepare exact Contact JSON payload
        const payload = {
            type: "Contact",
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            linkedin: linkedinInput ? linkedinInput.value.trim() : "",
            service: serviceInput ? serviceInput.value : "General Enquiry",
            budget: budgetInput ? budgetInput.value : "Under ₹2,000",
            goal: "",
            message: messageInput ? messageInput.value.trim() : ""
        };

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
        }

        if (contactPageError) contactPageError.style.display = 'none';

        const result = await sendLeadToAppsScript(payload);

        if (result.success) {
            contactPageForm.style.display = 'none';
            if (contactPageSuccess) {
                contactPageSuccess.style.display = 'block';
                contactPageSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            contactPageForm.reset();
        } else {
            if (contactPageError) {
                contactPageError.style.display = 'block';
                contactPageError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }
        }
    });
}

/* ==========================================================================
   12. Book Audit Page Form (Connected to Google Apps Script)
   ========================================================================== */
function initBookAuditPageForm() {
    const bookAuditForm = document.getElementById('bookAuditPageForm');
    const bookAuditSuccess = document.getElementById('bookAuditPageSuccess');
    const bookAuditError = document.getElementById('bookAuditPageError');

    if (!bookAuditForm) return;

    bookAuditForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Perform client-side validation
        const nameInput = document.getElementById('baFullName');
        const emailInput = document.getElementById('baEmail');
        const phoneInput = document.getElementById('baPhone');
        const linkedinInput = document.getElementById('baLinkedin');
        const roleInput = document.getElementById('baRole');
        const goalInput = document.getElementById('baGoal');
        const challengeInput = document.getElementById('baChallenge');
        const messageInput = document.getElementById('baMessage');
        const consentCheckbox = document.getElementById('baConsent');

        if (!nameInput || !emailInput || !phoneInput || !linkedinInput || !consentCheckbox) return;

        if (!nameInput.value.trim() || !emailInput.value.trim() || !phoneInput.value.trim() || !linkedinInput.value.trim()) {
            alert('Please fill in all required fields marked with *');
            return;
        }

        if (!consentCheckbox.checked) {
            alert('Please agree to be contacted regarding your profile audit.');
            return;
        }

        const submitBtn = bookAuditForm.querySelector('button[type="submit"]');
        const originalBtnHtml = submitBtn ? submitBtn.innerHTML : 'Book My ₹1 Audit →';

        // Prepare message details including challenge & role
        const role = roleInput ? roleInput.value.trim() : '';
        const challenge = challengeInput ? challengeInput.value : '';
        const userMsg = messageInput ? messageInput.value.trim() : '';
        const combinedMessage = [
            role ? `Role: ${role}` : '',
            challenge ? `Biggest Challenge: ${challenge}` : '',
            userMsg ? `Notes: ${userMsg}` : ''
        ].filter(Boolean).join(' | ');

        // Prepare exact Audit JSON payload
        const payload = {
            type: "Audit",
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            linkedin: linkedinInput.value.trim(),
            service: "",
            budget: "",
            goal: goalInput ? goalInput.value : "Build Personal Brand",
            message: combinedMessage || "Requested ₹1 Diagnostic Audit"
        };

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
        }

        if (bookAuditError) bookAuditError.style.display = 'none';

        const result = await sendLeadToAppsScript(payload);

        if (result.success) {
            bookAuditForm.style.display = 'none';
            if (bookAuditSuccess) {
                bookAuditSuccess.style.display = 'block';
                bookAuditSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            bookAuditForm.reset();
        } else {
            if (bookAuditError) {
                bookAuditError.style.display = 'block';
                bookAuditError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }
        }
    });
}
