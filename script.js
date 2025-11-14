// Declare global variables
let differences = []; // This will hold the fetched differences

// Get the correct image elements using their IDs
const originalImage = document.getElementById('original-image');
const differenceImage = document.getElementById('difference-image');
const statusMessage = document.getElementById('status-message'); // Feedback for the user

// Dynamically set the session from a data attribute
const container = document.getElementById('game-container');
const session = container.dataset.session || 'default_session';
console.log(`Current session: ${session}`);

// Fetch differences data
fetch('../../coords_differences.json')
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    differences = data[session]; // Assign the fetched differences to the global variable

    if (!differences) {
      console.error(`No data found for session: ${session}`);
      return;
    }

    console.log('Fetched differences:', differences); // Debugging log
    initGame(differences); // Initialize the game with the fetched data
  })
  .catch(error => console.error('Error loading differences:', error));

// Game initialization logic
function initGame(differences) {
  console.log('Game started with differences:', differences);

  // Add event listeners to both images
  [originalImage, differenceImage].forEach(image => {
    image.addEventListener('click', event => {
      // Ensure differences are available
      if (!differences || differences.length === 0) {
        console.error('No differences available or already found all.');
        return;
      }

      // Calculate the click coordinates relative to the image
      const rect = image.getBoundingClientRect();
      const clickX = ((event.clientX - rect.left) / rect.width) * image.naturalWidth;
      const clickY = ((event.clientY - rect.top) / rect.height) * image.naturalHeight;

      console.log(`Clicked coordinates: x=${clickX}, y=${clickY}`); // Debugging log

      // Check if the click is near a known difference
      const tolerance = 10;
      const found = differences.find(diff => {
        const distance = Math.sqrt((diff.x - clickX) ** 2 + (diff.y - clickY) ** 2);
        console.log(`Checking difference at x=${diff.x}, y=${diff.y}, distance=${distance}`);
        return distance < (diff.radius + tolerance);
      });

      if (found) {
        markDifference(image, found.x, found.y);
        const index = differences.findIndex(diff => diff.x === found.x && diff.y === found.y);
        if (index !== -1) differences.splice(index, 1); // Remove found difference
        statusMessage.textContent = `Good job! ${differences.length} differences left.`;

        if (differences.length === 0) {
          statusMessage.textContent = 'Congratulations! You found all the differences!';
        }
      } else {
        statusMessage.textContent = 'Try again!';
      }
    });
  });
}

// Function to mark a found difference on the image
function markDifference(image, x, y) {
  const rect = image.getBoundingClientRect(); // Get rendered dimensions of the image
  const scaleX = rect.width / image.naturalWidth; // Horizontal scaling factor
  const scaleY = rect.height / image.naturalHeight; // Vertical scaling factor

  // Adjust coordinates based on scaling
  const adjustedX = x * scaleX;
  const adjustedY = y * scaleY;

  const mark = document.createElement('div');
  mark.className = 'mark';
  mark.style.width = '30px'; // Marker size
  mark.style.height = '30px';
  mark.style.position = 'absolute';
  mark.style.border = '2px solid red';
  mark.style.borderRadius = '50%';
  mark.style.pointerEvents = 'none'; // Allow clicks to pass through the marker

  // Place marker relative to the left image (Original)
  const originalImage = document.getElementById('original-image'); // Reference the left image
  const originalRect = originalImage.getBoundingClientRect(); // Get its dimensions

  mark.style.left = `${originalRect.left + adjustedX - 15}px`; // Position on the left image
  mark.style.top = `${originalRect.top + adjustedY - 15}px`;

  document.body.appendChild(mark); // Append marker to the body
}