document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // INITIALIZE ICONS
  // ==========================================================================
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // ==========================================================================
  // THEME SWITCHER (LIGHT/DARK MODE)
  // ==========================================================================
  const themeToggle = document.getElementById('theme-toggle');
  
  // Get preferred theme from localStorage or system settings
  const getPreferredTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      return savedTheme;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  };

  // Set initial theme
  const currentTheme = getPreferredTheme();
  setTheme(currentTheme);

  // Toggle theme on click
  themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  });

  // ==========================================================================
  // MOBILE MENU DRAWERTOGGLE
  // ==========================================================================
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const menuOpenIcon = mobileMenuToggle.querySelector('.menu-open-icon');
  const menuCloseIcon = mobileMenuToggle.querySelector('.menu-close-icon');

  const toggleMenu = () => {
    const isOpen = navMenu.classList.toggle('open');
    mobileMenuToggle.setAttribute('aria-expanded', isOpen);
    
    // Toggle between menu and close icons
    if (isOpen) {
      menuOpenIcon.style.display = 'none';
      menuCloseIcon.style.display = 'block';
    } else {
      menuOpenIcon.style.display = 'block';
      menuCloseIcon.style.display = 'none';
    }
  };

  mobileMenuToggle.addEventListener('click', toggleMenu);

  // Close menu when clicking a nav link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('open')) {
        toggleMenu();
      }
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('open') && 
        !navMenu.contains(e.target) && 
        !mobileMenuToggle.contains(e.target)) {
      toggleMenu();
    }
  });

  // ==========================================================================
  // AUTO-HIDE & BLUR HEADER ON SCROLL
  // ==========================================================================
  const header = document.getElementById('main-header');
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    
    // Add header shadow/blur when scrolled past 10px
    if (currentScrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Hide header when scrolling down, show when scrolling up (only past hero threshold)
    if (currentScrollY > 120) {
      if (currentScrollY > lastScrollY && !navMenu.classList.contains('open')) {
        header.classList.add('hide');
      } else {
        header.classList.remove('hide');
      }
    } else {
      header.classList.remove('hide');
    }

    lastScrollY = currentScrollY;
    
    // Update active nav link based on scroll position
    updateActiveNavLink();
  });

  // Highlight navigation link corresponding to active section
  const sections = document.querySelectorAll('section');
  const updateActiveNavLink = () => {
    let scrollPosition = window.scrollY + 120; // offset for sticky header

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  // ==========================================================================
  // SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
  // ==========================================================================
  const revealElements = document.querySelectorAll('.scroll-reveal');
  
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target); // Trigger only once
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach(el => el.classList.add('active'));
  }

  // ==========================================================================
  // INTERACTIVE SUPPORT PLEDGE WALL
  // ==========================================================================
  const pledgeForm = document.getElementById('pledge-form');
  const pledgeNameInput = document.getElementById('pledge-name');
  const pledgeMessageInput = document.getElementById('pledge-message');
  const pledgeWall = document.getElementById('pledge-wall');
  const wallCount = document.getElementById('wall-count');
  const clearWallBtn = document.getElementById('clear-wall');

  const defaultPledges = [
    {
      id: 1,
      name: "Sophia Martinez",
      message: "You are stronger than you think, capable of more than you dream, and loved more than you can imagine. Keep raising your voice!",
      date: "Jun 04, 2026"
    },
    {
      id: 2,
      name: "Dr. Alisha Chen",
      message: "Education is the ultimate key to freedom. To all the young scholars: never stop learning, questioning, and growing.",
      date: "May 28, 2026"
    },
    {
      id: 3,
      name: "Liam O'Connor",
      message: "Empowering women empowers the whole community. Standing in solidarity and cheering on all the incredible future leaders!",
      date: "May 25, 2026"
    }
  ];

  // Fetch pledges from localStorage or return defaults
  const getPledges = () => {
    const stored = localStorage.getItem('pledges');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Error parsing local pledges", e);
        return defaultPledges;
      }
    }
    // Seed with defaults initially
    localStorage.setItem('pledges', JSON.stringify(defaultPledges));
    return defaultPledges;
  };

  // HTML escaping helper to prevent XSS
  const escapeHTML = (str) => {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  };

  // Render pledges onto the wall grid
  const renderPledges = () => {
    const pledges = getPledges();
    
    // Update count display
    wallCount.textContent = `${pledges.length} Support Card${pledges.length === 1 ? '' : 's'} Pinned`;
    
    if (pledges.length === 0) {
      pledgeWall.innerHTML = `
        <div class="empty-wall">
          <i data-lucide="message-square-dashed" class="empty-wall-icon"></i>
          <p>No messages pinned yet. Be the first to write a supportive pledge!</p>
        </div>
      `;
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
      return;
    }

    pledgeWall.innerHTML = pledges.map(pledge => `
      <div class="pledge-card" data-id="${pledge.id}">
        <p>${escapeHTML(pledge.message)}</p>
        <div class="pledge-card-footer">
          <span class="pledge-author">
            <i data-lucide="user-check"></i> ${escapeHTML(pledge.name)}
          </span>
          <span class="pledge-date">${pledge.date}</span>
        </div>
      </div>
    `).join('');

    // Reinitialize icons inside the dynamically created items
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  };

  // Handle form validation
  const validateForm = () => {
    let isValid = true;
    const nameVal = pledgeNameInput.value.trim();
    const msgVal = pledgeMessageInput.value.trim();

    // Reset error classes
    document.querySelectorAll('.form-group').forEach(grp => {
      grp.classList.remove('error', 'shake');
    });

    if (!nameVal) {
      const parent = pledgeNameInput.closest('.form-group');
      parent.classList.add('error', 'shake');
      setTimeout(() => parent.classList.remove('shake'), 400);
      isValid = false;
    }

    if (!msgVal) {
      const parent = pledgeMessageInput.closest('.form-group');
      parent.classList.add('error', 'shake');
      setTimeout(() => parent.classList.remove('shake'), 400);
      isValid = false;
    }

    return isValid;
  };

  // Submit Pledge Event Handler
  pledgeForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const name = pledgeNameInput.value.trim();
    const message = pledgeMessageInput.value.trim();
    const pledges = getPledges();

    // Create new pledge object
    const newPledge = {
      id: Date.now(),
      name,
      message,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    };

    // Prepend to display latest first
    pledges.unshift(newPledge);
    localStorage.setItem('pledges', JSON.stringify(pledges));
    
    // Render and reset form
    renderPledges();
    pledgeForm.reset();

    // Scroll to top of wall on mobile/tablet to see the newly added card
    pledgeWall.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // Clear / Reset Wall Event Handler
  clearWallBtn.addEventListener('click', () => {
    if (confirm("Are you sure you want to reset the Support Wall? This will remove custom cards and reload defaults.")) {
      localStorage.setItem('pledges', JSON.stringify(defaultPledges));
      renderPledges();
    }
  });

  // Initial render of pledges
  renderPledges();

  // ==========================================================================
  // NEWSLETTER SIMULATION
  // ==========================================================================
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterFeedback = document.getElementById('newsletter-feedback');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      if (emailInput.value.trim()) {
        // Clear input
        emailInput.value = '';
        
        // Show feedback with transition animation
        newsletterFeedback.classList.add('show');
        
        // Hide feedback after 4 seconds
        setTimeout(() => {
          newsletterFeedback.classList.remove('show');
        }, 4000);
      }
    });
  }
});
