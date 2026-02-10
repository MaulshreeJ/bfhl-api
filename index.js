require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Helper functions
function fibonacci(n) {
  if (n <= 0) return [];
  if (n === 1) return [0];
  const fib = [0, 1];
  for (let i = 2; i < n; i++) {
    fib.push(fib[i - 1] + fib[i - 2]);
  }
  return fib;
}

function isPrime(num) {
  if (num < 2) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  for (let i = 3; i <= Math.sqrt(num); i += 2) {
    if (num % i === 0) return false;
  }
  return true;
}

function filterPrimes(arr) {
  return arr.filter(num => isPrime(num));
}

function gcd(a, b) {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function calculateHCF(arr) {
  if (arr.length === 0) return null;
  return arr.reduce((acc, num) => gcd(acc, num));
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function calculateLCM(arr) {
  if (arr.length === 0) return null;
  return arr.reduce((acc, num) => lcm(acc, num));
}

async function callGeminiAPI(question) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  
  const response = await axios.post(url, {
    contents: [{
      parts: [{
        text: `Answer this question with ONLY ONE WORD: ${question}`
      }]
    }]
  }, {
    headers: {
      'Content-Type': 'application/json'
    }
  });

  const text = response.data.candidates[0].content.parts[0].text.trim();
  return text.split(/\s+/)[0];
}

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    message: "BFHL API is running",
    endpoints: {
      health: "GET /health",
      bfhl: "POST /bfhl"
    }
  });
});

// GET /health
app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: process.env.OFFICIAL_EMAIL || "student@chitkara.edu.in"
  });
});

// POST /bfhl
app.post('/bfhl', async (req, res) => {
  try {
    const body = req.body;
    
    if (!body || Object.keys(body).length === 0) {
      return res.status(400).json({
        is_success: false,
        error: "Request body is empty"
      });
    }

    if (Object.keys(body).length > 1) {
      return res.status(400).json({
        is_success: false,
        error: "Request must contain exactly one key"
      });
    }

    const key = Object.keys(body)[0];
    const value = body[key];

    let data;

    switch (key) {
      case 'fibonacci':
        if (!Number.isInteger(value) || value < 0) {
          return res.status(400).json({
            is_success: false,
            error: "fibonacci must be a non-negative integer"
          });
        }
        data = fibonacci(value);
        break;

      case 'prime':
        if (!Array.isArray(value)) {
          return res.status(400).json({
            is_success: false,
            error: "prime must be an array of integers"
          });
        }
        if (!value.every(num => Number.isInteger(num))) {
          return res.status(400).json({
            is_success: false,
            error: "prime array must contain only integers"
          });
        }
        data = filterPrimes(value);
        break;

      case 'lcm':
        if (!Array.isArray(value)) {
          return res.status(400).json({
            is_success: false,
            error: "lcm must be an array of integers"
          });
        }
        if (value.length === 0) {
          return res.status(400).json({
            is_success: false,
            error: "lcm array cannot be empty"
          });
        }
        if (!value.every(num => Number.isInteger(num) && num !== 0)) {
          return res.status(400).json({
            is_success: false,
            error: "lcm array must contain only non-zero integers"
          });
        }
        data = calculateLCM(value);
        break;

      case 'hcf':
        if (!Array.isArray(value)) {
          return res.status(400).json({
            is_success: false,
            error: "hcf must be an array of integers"
          });
        }
        if (value.length === 0) {
          return res.status(400).json({
            is_success: false,
            error: "hcf array cannot be empty"
          });
        }
        if (!value.every(num => Number.isInteger(num))) {
          return res.status(400).json({
            is_success: false,
            error: "hcf array must contain only integers"
          });
        }
        data = calculateHCF(value);
        break;

      case 'AI':
        if (typeof value !== 'string' || value.trim() === '') {
          return res.status(400).json({
            is_success: false,
            official_email: process.env.OFFICIAL_EMAIL,
            error: "AI must be a non-empty string"
          });
        }
        try {
          data = await callGeminiAPI(value);
        } catch (error) {
          console.error('AI API Error:', error.response?.data || error.message);
          return res.status(500).json({
            is_success: false,
            error: "AI API call failed"
          });
        }
        break;

      default:
        return res.status(400).json({
          is_success: false,
          error: "Invalid key. Must be one of: fibonacci, prime, lcm, hcf, AI"
        });
    }

    res.status(200).json({
      is_success: true,
      official_email: process.env.OFFICIAL_EMAIL || "student@chitkara.edu.in",
      data: data
    });

  } catch (error) {
    res.status(500).json({
      is_success: false,
      error: "Internal server error"
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
