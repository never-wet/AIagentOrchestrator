# Multi-Agent AI Orchestrator System (Local Ollama)

A powerful system that uses a single local AI model (running via Ollama) to orchestrate multiple specialized agents working together. Built with **Node.js frontend** and **Python backend**. No API keys required, works completely offline, private, and free.

## 🎯 How It Works

```
User Goal
    ↓
Manager Agent (Analyzes & Routes)
    ↓
Task 1 → Agent Type A → Execute
    ↓
Task 2 → Agent Type B → Execute
    ↓
Task 3 → Agent Type C → Execute
    ↓
Compile Results
```

The **Manager Agent** intelligently:
- Breaks down your goal into specific tasks
- Decides which agent type is best for each task (Researcher, Analyst, Coder, Writer)
- Recommends the best programming language if code is needed
- Defines the workflow strategy

Then each specialized agent executes its task sequentially, passing results forward to serve as context for successive tasks.

---

## 🚀 Quick Start

See [QUICKSTART.md](file:///Users/junhapark/documents/github/aiagentorchestrator/QUICKSTART.md) for a 5-minute setup guide.

### Prerequisites
- Node.js 14+ installed
- Python 3.8+ installed
- [Ollama](https://ollama.com) installed and running

### Installation & Setup

1. **Install Node.js dependencies**
```bash
npm install
```

2. **Install Python dependencies**
```bash
pip install -r requirements.txt
```

3. **Download a local model** (Mistral is default)
```bash
ollama pull mistral
```

4. **Run the System**
```bash
npm start
```
Or directly:
```bash
node main.js
```

---

## 📋 Example Goals

Try these to see the system in action:

1. **"Write a blog post about artificial intelligence"**
   - Manager breaks it into: Research → Analyze → Write → Edit
   - Each agent works on its part using local intelligence.

2. **"Create a Python script that analyzes CSV data and generates a report"**
   - Manager identifies: Research requirements → Code generation → Documentation.
   - Auto-saves code files directly into your workspace.

---

## 🧠 Available Agents

### 1. **Manager Agent**
- Analyzes your goal
- Creates task breakdown
- Routes to appropriate agents
- Decides strategies and programming languages

### 2. **Researcher Agent**
- Gathers information on topics
- Summarizes findings
- Provides sources and references

### 3. **Analyst Agent**
- Analyzes data and information
- Extracts patterns and insights
- Identifies opportunities and issues
- Provides recommendations

### 4. **Coder Agent**
- Writes production-ready code
- Automatically saves generated files (HTML, CSS, JS, Python, etc.) to your directory.
- Includes error handling and documentation

### 5. **Writer Agent**
- Creates polished written content
- Styles: Professional, Casual, Academic, Creative

---

## 🏗️ Architecture

```
┌─────────────────┐
│   main.js       │  ← User interface & CLI
└────────┬────────┘
         │
┌─────────────────┐
│ orchestrator.js │  ← Workflow coordination & local check
└────────┬────────┘
         │
    spawn child
    processes
         │
┌─────────────────┐
│  agents.py      │  ← AI agent implementations
│  (Python)       │     (Connects to localhost:11434)
└─────────────────┘
```

**Flow:**
1. **[main.js](file:///Users/junhapark/documents/github/aiagentorchestrator/main.js)** - Gets user input.
2. **[orchestrator.js](file:///Users/junhapark/documents/github/aiagentorchestrator/orchestrator.js)** - Manages the workflow, checks if Ollama is running, and calls Python agents.
3. **[agents.py](file:///Users/junhapark/documents/github/aiagentorchestrator/agents.py)** - Executes actual API requests to Ollama for each agent type.
4. **[config.js](file:///Users/junhapark/documents/github/aiagentorchestrator/config.js)** - Model selection settings.

---

## ⚙️ Configuration

Edit **[config.js](file:///Users/junhapark/documents/github/aiagentorchestrator/config.js)** to customize:

```javascript
ollama: {
  baseUrl: 'http://localhost:11434',
  model: 'mistral', // Change to 'llama3', 'gemma', etc.
  maxTokens: 8192,
  temperature: 0.7
}
```

---

## 🐛 Troubleshooting

### "Ollama is not running"
- Make sure you downloaded and started the Ollama app.
- Check if it's active in your menu bar/system tray or run `ollama serve` in a terminal.

### "Failed to parse response" or missing fields
- Local LLMs can sometimes output creative text instead of strict JSON. 
- The system includes a custom `parse_truncated_json` parser in [agents.py](file:///Users/junhapark/documents/github/aiagentorchestrator/agents.py) to recover data, but using a stronger local model like `llama3` or `mistral` will yield more stable JSON outputs.

---

## 🤝 Support

For issues or questions:
1. Verify Ollama is running.
2. Ensure you have pulled the model using `ollama pull [model-name]`.
3. Check Node.js and Python dependencies.
