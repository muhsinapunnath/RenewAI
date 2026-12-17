# RenewAI

**An AI-based subscription renewal decision support system**

RenewAI helps you decide whether to **Renew, Cancel or Pause** a subscription. Most trackers stop at reminders and spending charts. RenewAI looks at cost, usage and renewal timing, then gives a recommendation with reasons.

> **Project status:** working prototype. It has only had informal manual testing, so no accuracy, usability or savings figures are claimed.

## Features

- User registration, login and profile
- Add, edit, delete, pause and resume subscriptions
- Monthly-equivalent and yearly cost calculation
- Rule-based renewal-priority analysis
- Gemini-powered chat and Renew / Cancel / Pause recommendations with reasons
- Saved decision history

Pausing or cancelling inside RenewAI only updates your records. It does not change the subscription with the provider.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Front end | React.js |
| Back end | Node.js, Express-style API |
| Database | MongoDB with Mongoose |
| AI | Google Gemini API (Google Gen AI SDK) |

## Renewal-Priority Score

```
score = 0.35 × urgency + 0.30 × financial impact
      + 0.20 × category concentration + 0.15 × auto-renewal risk
```

The weights are fixed by design and have not been calibrated.

## Getting Started

### Prerequisites

- Node.js and npm
- A MongoDB instance (local or Atlas)
- A Google Gemini API key

### Installation

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

cd backend
npm install

cd ../frontend
npm install
```

### Environment Variables

Create a `.env` file in the back-end folder:

```env
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

Do not commit this file.

### Run

```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

