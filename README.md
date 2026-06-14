# Multi-Agent AI Orchestrator System

A powerful system that uses a single AI model (Gemini) to orchestrate multiple specialized agents working together. Built with **Node.js frontend** and **Python backend**.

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
- Decides which agent type is best for each task
- Recommends the best programming language if code is needed
- Defines the workflow strategy

Then each specialized agent executes its task sequentially, passing results forward.

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ installed
- Python 3.8+ installed
- Gemini API key (get from https://makersuite.google.com/app/apikey)

### Installation

1. **Clone or download the project**
```bash
cd multi-agent-orchestrator
```

2. **Install Node.js dependencies**
```bash
npm install
```

3. **Install Python dependencies**
```bash
pip install -r requirements.txt
```

4. **Set your Gemini API key** (choose one method):

Option A - Environment variable:
```bash
export GEMINI_API_KEY="your-api-key-here"
```

Option B - Edit config.js:
```javascript
gemini: {
  apiKey: 'your-api-key-here',
  // ...
}
```

### Run the System

```bash
npm start
```

Or directly:
```bash
node main.js
```

You'll see an interactive prompt:
```
📝 Enter your goal (or "quit" to exit): 
```

## 📋 Example Goals

Try these to see the system in action:

1. **"Write a blog post about artificial intelligence"**
   - Manager breaks it into: Research → Analyze → Write → Edit
   - Each agent works on its part

2. **"Create a Python script that analyzes CSV data and generates a report"**
   - Manager identifies: Research requirements → Code generation → Documentation
   - Coder agent picks Python, Analyst agent processes data

3. **"Summarize the latest trends in machine learning and create a presentation outline"**
   - Manager routes to: Researcher → Analyst → Writer
   - Results flow through the pipeline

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
- Supports: Python, JavaScript, Java, C++, Go, Rust, SQL
- Includes error handling and documentation
- Can be asked to pick the best language for the task

### 5. **Writer Agent**
- Creates polished written content
- Styles: Professional, Casual, Academic, Creative
- Well-structured with intro, body, conclusion

## 🏗️ Architecture

```
┌─────────────────┐
│   main.js       │  ← User interface & CLI
└────────┬────────┘
         │
┌─────────────────┐
│ orchestrator.js │  ← Workflow coordination
└────────┬────────┘
         │
    spawn child
    processes
         │
┌─────────────────┐
│  agents.py      │  ← AI agent implementations
│  (Python)       │     (Uses Gemini API)
└─────────────────┘
```

**Flow:**
1. **main.js** - Gets user input
2. **orchestrator.js** - Manages the workflow, calls Python agents
3. **agents.py** - Executes actual Gemini API calls for each agent type
4. **config.js** - Configuration settings

## 📊 How Data Flows

```
User Input
    ↓
Node.js main.js (gets goal)
    ↓
Node.js orchestrator.js (initializes)
    ↓
Python agents.py - Manager Agent
    ↓ (manager analyzes & returns tasks)
    ↓
For each task:
  Node.js orchestrator.js
    ↓
  Python agents.py - Execute specific agent
    ↓ (agent processes & returns results)
    ↓
  Results stored in orchestrator
    ↓
Compile all results
    ↓
Display to user
    ↓
Option to save to file
```

## ⚙️ Configuration

Edit `config.js` to customize:

```javascript
// API settings
gemini: {
  apiKey: 'your-key',
  model: 'gemini-pro',
  maxTokens: 2048,
  temperature: 0.7
}

// Orchestrator behavior
orchestrator: {
  maxTasksPerGoal: 20,
  taskTimeoutMs: 120000,
  retryAttempts: 2,
  sequentialDelay: 1000
}
```

## 💾 Output

The system generates results in JSON format:

```json
{
  "goal": "Your goal here",
  "overall_strategy": "How the manager decided to approach it",
  "tasks_completed": 3,
  "results": {
    "Task Name 1": { ... },
    "Task Name 2": { ... },
    "Task Name 3": { ... }
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

Results can be saved to a file automatically.

## 🔧 Extending the System

### Add a New Agent Type

1. **Add to agents.py:**
```python
def my_custom_agent(data: str, api_key: str) -> Dict[str, Any]:
    setup_gemini(api_key)
    # Your agent logic
    return result

# Add to run_agent function:
elif agent_type == "my_custom_agent":
    return my_custom_agent(task_data.get("data", ""), api_key)
```

2. **Update config.js:**
```javascript
my_custom_agent: {
  name: 'My Custom Agent',
  description: 'What it does',
  type: 'my_custom_agent'
}
```

### Customize Agent Behavior

Edit the `prompt` variable in each agent function in `agents.py` to change how agents behave.

## 🐛 Troubleshooting

### "API key is required"
- Get a key from https://makersuite.google.com/app/apikey
- Set it via environment variable or config.js

### "Python agent failed"
- Make sure Python 3.8+ is installed
- Run: `pip install -r requirements.txt`
- Check Python path: `which python` (macOS/Linux) or `where python` (Windows)

### "Failed to parse agent response"
- Check your Gemini API key is valid
- Check internet connection
- Check API quota/rate limits

### Slow responses
- Normal for complex tasks - may take 1-5 minutes
- First task in a session is usually slower
- Adjust `sequentialDelay` in config.js if needed

## 📝 Notes

- Agents run **sequentially** (one after another) to minimize costs
- Each agent has access to results from previous agents
- The Manager Agent decides the entire workflow upfront
- Programming language recommendations are automatic based on task

## 🎓 Example Use Cases

- **Research & Documentation**: Researcher → Analyst → Writer
- **Code Generation**: Requirements Analysis → Code Generation → Testing
- **Content Creation**: Outline → Draft → Review → Polish
- **Data Processing**: Import → Clean → Analyze → Report
- **Project Planning**: Goal breakdown → Task assignment → Timeline creation

## 📄 License

MIT

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Verify API key and internet connection
3. Check logs for detailed error messages
4. Ensure Python and Node.js versions are up to date

---

**Happy Orchestrating! 🚀**
