/**
 * Generate a simple extension icon
 * Creates a 128x128 PNG with a stylized activity/fitness theme
 */

const { PNG } = require('pngjs');
const fs = require('fs');
const path = require('path');

const SIZE = 128;
const png = new PNG({ width: SIZE, height: SIZE });

// Colors
const COLORS = {
  // Dark blue background
  bg: { r: 30, g: 58, b: 95 },
  // Gradient blues for the "wave" pattern
  wave1: { r: 59, g: 130, b: 246 },  // Blue-500
  wave2: { r: 96, g: 165, b: 250 },  // Blue-400
  wave3: { r: 147, g: 197, b: 253 }, // Blue-300
  // Accent for activity indicator
  accent: { r: 34, g: 197, b: 94 },  // Green-500
  // White for highlights
  white: { r: 255, g: 255, b: 255 },
};

// Helper to set pixel color
function setPixel(x, y, color, alpha = 255) {
  if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return;
  const idx = (SIZE * y + x) << 2;
  png.data[idx] = color.r;
  png.data[idx + 1] = color.g;
  png.data[idx + 2] = color.b;
  png.data[idx + 3] = alpha;
}

// Draw filled circle
function fillCircle(cx, cy, radius, color) {
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      if (x * x + y * y <= radius * radius) {
        setPixel(cx + x, cy + y, color);
      }
    }
  }
}

// Draw rounded rectangle
function fillRoundedRect(x, y, w, h, radius, color) {
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      // Check corners
      let draw = true;

      // Top-left corner
      if (px < x + radius && py < y + radius) {
        const dx = px - (x + radius);
        const dy = py - (y + radius);
        draw = dx * dx + dy * dy <= radius * radius;
      }
      // Top-right corner
      else if (px >= x + w - radius && py < y + radius) {
        const dx = px - (x + w - radius - 1);
        const dy = py - (y + radius);
        draw = dx * dx + dy * dy <= radius * radius;
      }
      // Bottom-left corner
      else if (px < x + radius && py >= y + h - radius) {
        const dx = px - (x + radius);
        const dy = py - (y + h - radius - 1);
        draw = dx * dx + dy * dy <= radius * radius;
      }
      // Bottom-right corner
      else if (px >= x + w - radius && py >= y + h - radius) {
        const dx = px - (x + w - radius - 1);
        const dy = py - (y + h - radius - 1);
        draw = dx * dx + dy * dy <= radius * radius;
      }

      if (draw) {
        setPixel(px, py, color);
      }
    }
  }
}

// Draw a thick line (activity chart style)
function drawThickLine(x1, y1, x2, y2, thickness, color) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.ceil(length);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x1 + dx * t);
    const y = Math.round(y1 + dy * t);
    fillCircle(x, y, thickness, color);
  }
}

// Fill background with rounded corners
fillRoundedRect(0, 0, SIZE, SIZE, 20, COLORS.bg);

// Draw stylized heart rate / activity chart
const chartY = 64; // Center line
const amplitude = 25;
const points = [];

// Generate wave pattern (like a heart rate or activity graph)
for (let x = 20; x < SIZE - 20; x++) {
  const t = (x - 20) / (SIZE - 40);
  let y;

  if (t < 0.2) {
    // Flat start
    y = chartY;
  } else if (t < 0.35) {
    // First small bump
    const localT = (t - 0.2) / 0.15;
    y = chartY - Math.sin(localT * Math.PI) * amplitude * 0.4;
  } else if (t < 0.5) {
    // Dip down
    const localT = (t - 0.35) / 0.15;
    y = chartY + Math.sin(localT * Math.PI) * amplitude * 0.3;
  } else if (t < 0.7) {
    // Main peak (like heart rate spike)
    const localT = (t - 0.5) / 0.2;
    y = chartY - Math.sin(localT * Math.PI) * amplitude;
  } else if (t < 0.85) {
    // Recovery dip
    const localT = (t - 0.7) / 0.15;
    y = chartY + Math.sin(localT * Math.PI) * amplitude * 0.5;
  } else {
    // Flat end
    y = chartY;
  }

  points.push({ x, y: Math.round(y) });
}

// Draw the chart line with gradient effect
for (let i = 0; i < points.length - 1; i++) {
  const p1 = points[i];
  const p2 = points[i + 1];

  // Choose color based on position (gradient effect)
  let color;
  if (p1.y < chartY - amplitude * 0.5) {
    color = COLORS.wave3; // Peak - lightest
  } else if (p1.y < chartY) {
    color = COLORS.wave2; // Above center
  } else {
    color = COLORS.wave1; // Below center
  }

  drawThickLine(p1.x, p1.y, p2.x, p2.y, 3, color);
}

// Add a small "play" or activity indicator dot
fillCircle(SIZE - 28, 28, 8, COLORS.accent);
fillCircle(SIZE - 28, 28, 4, COLORS.white);

// Add "FIT" text indicator in bottom left
// Simple pixel art style letters
const letterY = SIZE - 25;
const letterColor = COLORS.wave2;

// F
for (let y = 0; y < 12; y++) setPixel(20, letterY + y, letterColor);
for (let x = 0; x < 8; x++) setPixel(20 + x, letterY, letterColor);
for (let x = 0; x < 6; x++) setPixel(20 + x, letterY + 5, letterColor);

// I
for (let y = 0; y < 12; y++) setPixel(32, letterY + y, letterColor);
for (let x = -2; x <= 2; x++) setPixel(32 + x, letterY, letterColor);
for (let x = -2; x <= 2; x++) setPixel(32 + x, letterY + 11, letterColor);

// T
for (let x = 0; x < 10; x++) setPixel(40 + x, letterY, letterColor);
for (let y = 0; y < 12; y++) setPixel(45, letterY + y, letterColor);

// Save the PNG
const outputPath = path.join(__dirname, '..', 'media', 'icon.png');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

png.pack().pipe(fs.createWriteStream(outputPath))
  .on('finish', () => {
    console.log(`Icon saved to ${outputPath}`);
  });
