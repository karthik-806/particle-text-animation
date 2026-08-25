const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const myName = "ALEX"; 
// A bright, fun color palette
const colorPalette = ['#00f3ff', '#ff007f' , '#ffbf00', '#00ff40', '#ff00bf', '#00ffff', '#ff8000'];
const particlesArray = []; 
let numberOfParticles = 1200; 
const faceCoordinates = []; 

// --- NEW MOUSE TRACKER ---
const mouse = {
  x: null,
  y: null,
  radius: 80 // This is the size of the "force field" around your cursor
};

// Update the mouse coordinates every time it moves
window.addEventListener('mousemove', function(event) {
  mouse.x = event.x;
  mouse.y = event.y;
});

// Remove the force field when the mouse leaves the browser window
window.addEventListener('mouseout', function() {
  mouse.x = null;
  mouse.y = null;
});

class Particle {
  // NEW: Accept the index number we passed from init()
  constructor(index) { 
    
    // 1. Grab the letter in exact order (Loops back if index is higher than the name length)
    this.character = myName.charAt(index % myName.length);
    
    // 2. Random starting spot (Keep this so they still fly in from nowhere!)
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    
    this.color = colorPalette[Math.floor(Math.random() * colorPalette.length)];

    // 3. Grab the destination coordinate in exact order!
    const orderedCoordinate = faceCoordinates[index % faceCoordinates.length];
    this.targetX = orderedCoordinate.x;
    this.targetY = orderedCoordinate.y;
  }

  update() {
    let dx = mouse.x - this.x;
    let dy = mouse.y - this.y;
    let distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < mouse.radius) {
      let force = (mouse.radius - distance) / mouse.radius;
      let pushDirectionX = (dx / distance) * force * 30; 
      let pushDirectionY = (dy / distance) * force * 30;

      this.x -= pushDirectionX;
      this.y -= pushDirectionY;
    }

    this.x += (this.targetX - this.x) * 0.05;
    this.y += (this.targetY - this.y) * 0.05;
    
    this.draw();
  }

  draw() {
    // 1. Tell the paintbrush to use this particle's specific color
    ctx.fillStyle = this.color;
    
    // --- NEW: GLOW EFFECT ---
    ctx.shadowColor = this.color; // The glow is the same color as the letter
    ctx.shadowBlur = 8;          // How far the glow spreads (10-15 is usually best)
    ctx.shadowOffsetX = 0;        // Keep the glow perfectly centered
    ctx.shadowOffsetY = 0;
    // ------------------------

    ctx.font = '6px Arial'; 
    ctx.fillText(this.character, this.x, this.y);
    
    // --- NEW: RESET SHADOW ---
    // We must reset the shadow after drawing, otherwise the browser 
    // will try to apply it to everything, which causes massive lag!
    ctx.shadowBlur = 0; 
  }
}
// --- Image Loading and Scanning ---

const myImage = new Image();
myImage.src = 'face.jpg'; // Must match your image filename

myImage.onload = function() {
  
  
  // 1. Calculate a scale to make the image fit nicely (80% of screen height)
  const scale = (canvas.height * 0.8) / myImage.height;
  const scaledWidth = myImage.width * scale;
  const scaledHeight = myImage.height * scale;

  // 2. Center the newly scaled image on the screen
  const imageX = (canvas.width / 2) - (scaledWidth / 2);
  const imageY = (canvas.height / 2) - (scaledHeight / 2);

  // 3. Draw the image using the new scaled sizes!
  ctx.drawImage(myImage, imageX, imageY, scaledWidth, scaledHeight);

  // 4. Take the "photo" to get the pixel data
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data; 

 // 4. Scan the canvas for DARK pixels (Increased gap to 12 for performance)
  for (let y = 0; y < canvas.height; y += 5) {
    for (let x = 0; x < canvas.width; x += 5) {
      const index = (y * canvas.width + x) * 4;
      
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      const alpha = data[index + 3];
      
      const brightness = (r + g + b) / 3;

      if (brightness < 100 && alpha > 128) {
         faceCoordinates.push({ x: x, y: y }); 
      }
    }
  }

  // 5. Erase the real image from the screen
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // --- NEW: MATCH THE PARTICLE COUNT TO THE COORDINATE COUNT ---
  numberOfParticles = faceCoordinates.length;

  // 6. NOW we can create the particles and start the animation!
  init();
  animate();
};

// ---------------------------------------------

// --- NEW: CLICK EXPLOSION ---
window.addEventListener('click', function(event) {
  
  // When clicked, loop through every single particle
  for (let i = 0; i < particlesArray.length; i++) {
    let p = particlesArray[i];

    // 1. Calculate the distance and direction from the click to the letter
    let dx = p.x - event.x;
    let dy = p.y - event.y;
    let distance = Math.sqrt(dx * dx + dy * dy);

    // Prevent a math error if distance happens to be exactly 0
    if (distance === 0) distance = 0.1; 

    // 2. Calculate a random explosion force 
    // (A number between 200 and 1000 pixels)
    let force = (Math.random() * 800) + 200; 

    // 3. Blast the particle outward based on the angle of the click!
    // (dx / distance) gives us the pure direction, which we multiply by our massive force.
    p.x += (dx / distance) * force;
    p.y += (dy / distance) * force;
  }
});

function init() {
  for (let i = 0; i < numberOfParticles; i++) {
    // NEW: Pass 'i' (0, 1, 2, 3...) into the Particle!
    particlesArray.push(new Particle(i)); 
  }
}

function animate() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; 
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  for (let i = 0; i < particlesArray.length; i++) {
    particlesArray[i].update(); 
  }
  
  requestAnimationFrame(animate); 
}