// Vercel Speed Insights initialization
(function() {
  // Initialize the queue for Speed Insights
  window.si = window.si || function () { 
    (window.siq = window.siq || []).push(arguments); 
  };

  // Create and inject the Speed Insights script
  var script = document.createElement('script');
  script.src = '/_vercel/speed-insights/script.js';
  script.defer = true;
  
  // Append to head
  if (document.head) {
    document.head.appendChild(script);
  } else {
    // Fallback: wait for DOMContentLoaded
    document.addEventListener('DOMContentLoaded', function() {
      document.head.appendChild(script);
    });
  }
})();
