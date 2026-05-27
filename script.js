// ADITYA OSINT - Main JavaScript Module
// Matrix effects, particles, lookup & export functions

(function() {
  "use strict";

  // ------------------------------
  // 1. ADVANCED MATRIX BACKGROUND GENERATION
  // ------------------------------
  function createMatrixColumns() {
    const matrixBg = document.getElementById('matrixBg');
    if (!matrixBg) return;
    
    const chars = "01010101010101010101010101ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";
    const columnCount = Math.floor(window.innerWidth / 20);
    
    // Clear existing columns to avoid duplicates if re-run (safe)
    matrixBg.innerHTML = '';
    
    for (let i = 0; i < columnCount; i++) {
      const column = document.createElement('div');
      column.classList.add('matrix-column');
      
      column.style.left = `${(i / columnCount) * 100}%`;
      const duration = 15 + Math.random() * 20;
      const delay = Math.random() * 5;
      column.style.animationDuration = `${duration}s`;
      column.style.animationDelay = `${delay}s`;
      
      const charCount = 20 + Math.floor(Math.random() * 20);
      for (let j = 0; j < charCount; j++) {
        const char = document.createElement('div');
        char.classList.add('matrix-char');
        char.textContent = chars[Math.floor(Math.random() * chars.length)];
        char.style.animationDelay = `${Math.random() * 2}s`;
        column.appendChild(char);
      }
      matrixBg.appendChild(column);
    }
  }

  // Create floating particles (energy dots)
  function createParticles() {
    for (let i = 0; i < 60; i++) {
      let p = document.createElement("div");
      p.classList.add("particle");
      let size = Math.random() * 6 + 3;
      p.style.width = size + "px";
      p.style.height = size + "px";
      p.style.left = Math.random() * 100 + "vw";
      p.style.animationDuration = Math.random() * 5 + 4 + "s";
      p.style.animationDelay = Math.random() * 5 + "s";
      document.body.appendChild(p);
    }
  }

  // Create falling matrix lines (light beams)
  function createMatrixLines() {
    for (let i = 0; i < 30; i++) {
      let line = document.createElement("div");
      line.classList.add("matrix-line");
      line.style.left = Math.random() * 100 + "vw";
      line.style.height = Math.random() * 80 + 40 + "px";
      line.style.animationDuration = Math.random() * 3 + 3 + "s";
      line.style.animationDelay = Math.random() * 3 + "s";
      document.body.appendChild(line);
    }
  }

  // Initialize all background effects
  function initBackgroundEffects() {
    createMatrixColumns();
    createParticles();
    createMatrixLines();
    
    // Regenerate matrix columns on window resize to maintain density
    window.addEventListener('resize', function() {
      createMatrixColumns();
    });
  }

  // ------------------------------
  // 2. OSINT LOOKUP FUNCTIONALITY
  // ------------------------------
  async function lookupNumber() {
    const inputElement = document.getElementById("mobile");
    const term = inputElement.value.trim();
    
    // Validate 10-digit number
    if (!term || !/^\d{10}$/.test(term)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    const resultDiv = document.getElementById("result");
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `
      <div class="loading">
        <div class="loading-spinner"></div>
        <p>Scanning intelligence databases ...</p>
      </div>
    `;

    // API endpoint (as provided)
    const url = `http://69.62.84.105:9879/api/search?num=${term}`;

    try {
      const res = await fetch(url);
      // Check if response is ok, but even if not, we attempt to parse JSON
      let data;
      if (res.ok) {
        data = await res.json();
      } else {
        // If server returns error status, build error structure
        data = { error: `HTTP ${res.status}`, message: "Server returned an error response." };
      }
      
      // Render successful result
      resultDiv.innerHTML = `
        <div class="result-header">
          <h3 class="result-title">
            <span>📱</span> Lookup Results for ${escapeHtml(term)}
          </h3>
          <div class="result-actions">
            <button onclick="window.exportData()">📥 Export</button>
            <button onclick="window.clearResults()">🗑️ Clear</button>
          </div>
        </div>
        <div class="result-content">
          <pre>${escapeHtml(JSON.stringify(data, null, 2))}</pre>
        </div>
      `;
    } catch (error) {
      console.error("OSINT fetch error:", error);
      resultDiv.innerHTML = `
        <div class="result-header">
          <h3 class="result-title">⚠️ Error</h3>
          <div class="result-actions">
            <button onclick="window.clearResults()">🗑️ Clear</button>
          </div>
        </div>
        <div class="result-content">
          <p style="color: var(--error);">Failed to fetch data. Network issue or API unavailable. Please try again later.</p>
        </div>
      `;
    }
  }

  // Export current JSON result as downloadable file
  function exportData() {
    const resultDiv = document.getElementById("result");
    if (!resultDiv || resultDiv.style.display === 'none') {
      alert("No data to export. Please perform a lookup first.");
      return;
    }
    
    const pre = resultDiv.querySelector('pre');
    if (!pre) {
      alert("No JSON data available to export.");
      return;
    }
    
    const rawData = pre.textContent;
    const mobileInput = document.getElementById("mobile").value.trim() || "unknown";
    
    const blob = new Blob([rawData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `osint_lookup_${mobileInput}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Clear results and reset input field
  function clearResults() {
    const resultDiv = document.getElementById("result");
    resultDiv.style.display = 'none';
    resultDiv.innerHTML = '';
    const mobileInput = document.getElementById("mobile");
    if (mobileInput) mobileInput.value = '';
  }

  // Helper to escape HTML special characters (prevent XSS)
  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
    }).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function(c) {
      return c;
    });
  }

  // ------------------------------
  // 3. EVENT LISTENERS & GLOBAL EXPOSURE
  // ------------------------------
  function setupEventListeners() {
    const mobileInput = document.getElementById("mobile");
    if (mobileInput) {
      mobileInput.addEventListener("keypress", function(event) {
        if (event.key === "Enter") {
          event.preventDefault();
          lookupNumber();
        }
      });
    }
    
    // Optional: attach button click via cleaner method (already inline onclick but safe)
    const searchBtn = document.querySelector(".search-card button");
    if (searchBtn && !searchBtn.hasAttribute("data-listener")) {
      // Avoid duplicate listeners, but inline works fine.
      searchBtn.setAttribute("data-listener", "true");
    }
  }

  // Expose functions globally so inline onclick handlers work
  window.lookupNumber = lookupNumber;
  window.exportData = exportData;
  window.clearResults = clearResults;

  // Initialize everything when DOM is ready
  document.addEventListener("DOMContentLoaded", function() {
    initBackgroundEffects();
    setupEventListeners();
  });
})();
