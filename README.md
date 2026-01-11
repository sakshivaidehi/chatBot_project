# STAN Chatbot Backend

A modular Node.js/Express architecture for a human-like, empathetic chatbot with Long-Term Memory (LTM) and Context-Aware Tone Adaptation.

## Table of Contents

- [Features](#features)
- [Requirement Compliance Matrix](#requirement-compliance-matrix)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the Server](#running-the-server)
- [Testing](#testing)
- [API Endpoints](#api-endpoints)
- [License](#license)

## Features

- **Long-Term Memory**: Extracts and stores user facts (likes, location, name) in MongoDB for permanent recall.
- **Context-Aware Tone**: Dynamically adapts response style based on user sentiment.
- **Identity Consistency**: Maintains a stable persona and never reveals its AI nature.
- **Hybrid Context**: Uses both recent message history (Short-term) and stored facts (Long-term) to personalize responses.
- **Cost Efficient**: Facts are extracted in the background, reducing token usage in future prompts.

## Requirement Compliance Matrix

| User Requirement | Implementation |
| :--- | :--- |
| **Human-Like Interaction** | Custom "Companion" persona in `gemini.js` with instructions to use fluid tone, emojis, and active listening. |
| **Context-Aware Tone** | System prompt explicitly instructs to mirror user energy (serious vs. playful). |
| **Personalized Memory** | `Memory` model stores extracted facts. `memoryMgr.js` categorizes them (Identity, Preference, History). |
| **Google-free/Efficient Gemini** | Uses `gemini-2.0-flash` (High speed, low cost). Background extraction minimizes context window usage. |
| **Modularity** | Codebase split into `services`, `controllers`, `routes`, and `models`. Pluggable into any Node.js backend. |

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **AI Engine**: Gemini 2.0 Flash (`gemini-2.0-flash`)

## Project Structure

```text
/stan-chatbot
├── .env                  # API Keys & MongoDB URI
├── server.js             # Entry point
├── test_scenarios.js     # Validation script
├── src/
│   ├── config/
│   │   └── db.js         # MongoDB connection
│   ├── models/
│   │   ├── Chat.js       # Stores raw message history (Short-term)
│   │   └── Memory.js     # Stores extracted user facts (Long-term)
│   ├── services/
│   │   ├── gemini.js     # Gemini API logic
│   │   └── memoryMgr.js  # Fact extraction & retrieval logic
│   ├── controllers/
│   │   └── chat.controller.js
│   └── routes/
│       └── chat.routes.js
└── package.json
```

## Getting Started

### Prerequisites

- **Node.js** (v14 or higher recommended)
- **MongoDB**: A running instance (local) or Atlas connection string.
- **Gemini API Key**: Get one from [Google AI Studio](https://aistudio.google.com/).

### Installation

1.  **Clone the repository**:
    ```bash
    git clone <repository_url>
    cd stan-chatbot
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

### Environment Variables

Create a `.env` file in the root directory and configure the following:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stan_db  # or your Atlas URI
GEMINI_API_KEY=your_actual_api_key_here
```

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Port for the server to listen on | `5000` |
| `MONGODB_URI` | Connection string for MongoDB | - |
| `GEMINI_API_KEY` | API Key for Google Gemini AI | - |

### Running the Server

Start the application:

```bash
npm start
```

The server will start on `http://localhost:5000`.

## Testing

A validation script `test_scenarios.js` is included to verify the chatbot's core features (Memory Recall, Tone Adaptation, Identity Consistency, etc.).

**To run the tests:**

1.  Ensure the server is running (`npm start`).
2.  Open a new terminal window.
3.  Run the test script:

```bash
node test_scenarios.js
```

You should see output indicating pass/fail for each scenario.

## API Endpoints

### POST `/api/chat`

Handles user messages and returns empathetic, contextual responses.

**Endpoint**: `http://localhost:5000/api/chat`

**Request Headers**:
- `Content-Type`: `application/json`

**Request Body:**

```json
{
  "userId": "user123",
  "message": "Hi, I'm from Delhi and I love spicy food!",
  "history": [] 
}
```

*   `userId` (Required): Unique identifier for the user.
*   `message` (Required): The text message from the user.
*   `history` (Optional): Array of previous message objects.

**Success Response (200 OK):**

```json
{
  "reply": "Hey there! That's awesome, Delhi has some of the best street food. Do you have a favorite spicy dish?"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "error": "Failed to generate response"
}
```

## License

This project is licensed under the ISC License.
