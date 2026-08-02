// Wait for DOM to load
document.addEventListener("DOMContentLoaded", () => {
  // 1. Inject Styles for Profile Dropdown and Icon
  const style = document.createElement("style");
  style.textContent = `
    /* Style for profile container */
    .profile-container {
      position: relative;
      display: inline-block;
      margin-left: 10px;
    }

    /* Style for profile button */
    .profile-btn {
      background: transparent;
      border: none;
      color: white;
      font-size: 1.8rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s ease, color 0.2s ease;
      outline: none;
      padding: 0;
    }

    .profile-btn:hover {
      transform: scale(1.08);
      color: #a0e7a0;
    }

    /* Style for profile dropdown */
    .profile-dropdown {
      position: absolute;
      right: 0;
      top: 45px;
      background: rgba(0, 0, 0, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(21, 142, 59, 0.6);
      border-radius: 12px;
      min-width: 220px;
      padding: 15px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
      display: none;
      z-index: 1001;
      text-align: left;
      flex-direction: column;
      gap: 10px;
      color: white;
    }

    /* Show class for dropdown */
    .profile-dropdown.show {
      display: flex;
    }

    /* Dropdown text styles */
    .profile-dropdown p {
      margin: 0;
      font-size: 0.9rem;
      color: #d0f0c0;
      word-break: break-all;
      font-family: inherit;
    }

    .profile-dropdown p.user-name {
      font-weight: 700;
      font-size: 1.1rem;
      color: white;
    }

    /* Separator line */
    .profile-dropdown hr {
      border: 0;
      height: 1px;
      background: rgba(255, 255, 255, 0.2);
      margin: 5px 0;
    }

    /* Logout button */
    .logout-btn {
      background: #d9534f;
      color: white;
      border: none;
      padding: 8px 12px;
      border-radius: 20px;
      font-weight: 600;
      cursor: pointer;
      text-align: center;
      transition: background-color 0.2s ease;
      font-size: 0.9rem;
      font-family: inherit;
      width: 100%;
    }

    .logout-btn:hover {
      background: #c9302c;
    }
  `;
  document.head.appendChild(style);

  // Helper to determine the current page filename
  const path = window.location.pathname.toLowerCase();

  // 2. Handle Login Page logic
  if (path.includes("login-page.html")) {
    const loginForm = document.querySelector("form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailInput = loginForm.querySelector('input[type="email"]').value.trim();
        const passwordInput = loginForm.querySelector('input[type="password"]').value;

        // Try to fetch registered user
        const registeredUser = JSON.parse(localStorage.getItem("registeredUser"));

        let userName = "Green Rider";
        let userEmail = emailInput;

        if (registeredUser && registeredUser.email.toLowerCase() === emailInput.toLowerCase()) {
          if (registeredUser.password !== passwordInput) {
            alert("Incorrect password. Please try again.");
            return;
          }
          userName = registeredUser.name;
        } else {
          // Fallback user if no registration exists (creates a smooth experience)
          userName = emailInput.split("@")[0];
        }

        // Save session state
        localStorage.setItem("currentUser", JSON.stringify({ name: userName, email: userEmail }));
        localStorage.setItem("isLoggedIn", "true");

        window.location.href = "./index.html";
      });
    }
  }

  // 3. Handle SignUp Page logic
  if (path.includes("signup.html")) {
    const signupForm = document.querySelector("form");
    if (signupForm) {
      signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameInput = signupForm.querySelector('input[type="text"]').value.trim();
        const emailInput = signupForm.querySelector('input[type="email"]').value.trim();
        const passwordInputs = signupForm.querySelectorAll('input[type="password"]');
        const password = passwordInputs[0].value;
        const confirmPassword = passwordInputs[1].value;

        if (password !== confirmPassword) {
          alert("Passwords do not match!");
          return;
        }

        // Store credentials
        localStorage.setItem("registeredUser", JSON.stringify({
          name: nameInput,
          email: emailInput,
          password: password
        }));

        alert("Registration successful! Redirecting to Login page...");
        window.location.href = "./Login-Page.html";
      });
    }
  }

  // 4. Handle Navbar Profile display and nav link visibility
  const authButtonsContainer = document.querySelector(".auth-buttons");
  const navLinksContainer = document.querySelector(".nav-links");
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  // Toggle navigation links based on login state
  if (navLinksContainer) {
    const navLinks = navLinksContainer.querySelectorAll("a:not(.btn)");
    if (!isLoggedIn) {
      // Hide other nav links (Home, About Us, Categories, Companies, Contact Us)
      navLinks.forEach(link => {
        link.style.display = "none";
      });

      // Prevent unauthorized access to pages other than index, login, and signup
      const filename = path.split("/").pop();
      const publicFiles = ["index.html", "login-page.html", "signup.html", ""];
      if (filename && !publicFiles.includes(filename)) {
        window.location.href = "./index.html";
      }
    } else {
      // Show other nav links if logged in
      navLinks.forEach(link => {
        link.style.display = "";
      });
    }
  }

  // Display user profile if logged in
  if (authButtonsContainer && isLoggedIn && currentUser) {
    // Create profile DOM elements
    const profileContainer = document.createElement("div");
    profileContainer.className = "profile-container";

    profileContainer.innerHTML = `
      <button class="profile-btn" id="profileBtn" type="button" title="View Profile">
        <i class="fas fa-user-circle"></i>
      </button>
      <div class="profile-dropdown" id="profileDropdown">
        <p class="user-name">${currentUser.name}</p>
        <p class="user-email">${currentUser.email}</p>
        <hr>
        <button class="logout-btn" id="logoutBtn" type="button">Logout</button>
      </div>
    `;

    // Replace auth buttons with profile container
    authButtonsContainer.parentNode.replaceChild(profileContainer, authButtonsContainer);

    const profileBtn = document.getElementById("profileBtn");
    const profileDropdown = document.getElementById("profileDropdown");
    const logoutBtn = document.getElementById("logoutBtn");

    // Toggle dropdown
    profileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      profileDropdown.classList.toggle("show");
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", (e) => {
      if (!profileContainer.contains(e.target)) {
        profileDropdown.classList.remove("show");
      }
    });

    // Handle logout button click
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("currentUser");
      // Redirect to index page to reset state
      window.location.href = "./index.html";
    });
  }
});
