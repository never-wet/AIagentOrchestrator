# 🚀 Quick Start Guide - Multi-Agent Orchestrator (Ollama)

Get up and running locally in 5 minutes!

## Step 1: Install & Start Ollama (2 min)

1. Download Ollama from: https://ollama.com
2. Install it for your OS (Windows, macOS, or Linux).
3. Start Ollama:
   * Keep it running in the background. (Or run `ollama serve` in a terminal).

## Step 2: Download the Model (2 min)

Open your terminal and run:
```bash
ollama pull mistral
```
*(Mistral is the recommended model. You can also pull others like `llama3` or `gemma` and configure it in `config.js`)*.

## Step 3: Install Project Dependencies (1 min)

In the project folder, run:
```bash
# Install Node.js dependencies
npm install

# Install Python dependencies
pip install -r requirements.txt
```

## Step 4: Run It! (instant)

```bash
npm start
```

You'll see:
```
╔════════════════════════════════════════════════════════╗
║     Multi-Agent AI Orchestrator (Local Ollama)        ║
║              No API Key Required                      ║
╚════════════════════════════════════════════════════════╝

✅ Using local Ollama model

📝 Enter your goal (or "quit" to exit): 
```

## 🎯 Example Goals to Try

Copy and paste these:

1. **"Explain quantum computing in simple terms"**
2. **"Create a fully functional calculator website"**
3. **"Write a marketing strategy for a fitness app"**

## 📁 File Structure

```
├── main.js              ← Run this to start
├── orchestrator.js      ← Manages workflow
├── agents.py            ← Python agents (Ollama API)
├── config.js            ← Configuration (baseUrl, model)
├── examples.js          ← Code examples
├── package.json         ← Node.js config
├── requirements.txt     ← Python config (requests)
└── README.md            ← Full documentation
```

## 📚 Customizing the Model

To change the local model being used, open `config.js` and edit the `model` parameter:
```javascript
  ollama: {
    baseUrl: 'http://localhost:11434',
    model: 'mistral', // Change to 'llama3', 'gemma', etc.
    maxTokens: 8192,
    temperature: 0.7
  }
```
Remember to download the model first (e.g. `ollama pull llama3`) before switching!
