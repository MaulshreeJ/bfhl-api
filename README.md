# BFHL API - University Qualifier Exam

Production-ready REST API for online university qualifier exam.

## Setup Instructions

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
copy .env.example .env
```

4. Update `.env` with your credentials:
   - `OFFICIAL_EMAIL`: Your Chitkara email
   - `GEMINI_API_KEY`: Get from https://makersuite.google.com/app/apikey

## Local Run

```bash
npm start
```

Server runs on `http://localhost:3000`

## API Endpoints

### GET /health
Returns server health status.

**Response:**
```json
{
  "is_success": true,
  "official_email": "your_email@chitkara.edu.in"
}
```

### POST /bfhl
Processes mathematical operations or AI queries.

**Request must contain EXACTLY ONE key:**

- `fibonacci` (integer): Returns Fibonacci series
- `prime` (array): Returns prime numbers from array
- `lcm` (array): Returns LCM of numbers
- `hcf` (array): Returns HCF/GCD of numbers
- `AI` (string): Returns single-word AI response

**Examples:**

```json
{"fibonacci": 5}
```
Response: `{"is_success": true, "official_email": "...", "data": [0,1,1,2,3]}`

```json
{"prime": [2,3,4,5,6,7]}
```
Response: `{"is_success": true, "official_email": "...", "data": [2,3,5,7]}`

```json
{"lcm": [4,6,8]}
```
Response: `{"is_success": true, "official_email": "...", "data": 24}`

```json
{"hcf": [12,18,24]}
```
Response: `{"is_success": true, "official_email": "...", "data": 6}`

```json
{"AI": "What is the capital of France?"}
```
Response: `{"is_success": true, "official_email": "...", "data": "Paris"}`

## Deployment

Deploy to Render, Railway, or Vercel:

1. Push code to GitHub
2. Connect repository to platform
3. Set environment variables in platform dashboard
4. Deploy

Platform will automatically detect `npm start` command.
