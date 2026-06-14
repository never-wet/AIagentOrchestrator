# 🚀 Quick Start Guide - Multi-Agent Orchestrator

Get up and running in 5 minutes!

## Step 1: Get Your API Key (2 min)

1. Go to: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy your key

## Step 2: Setup (2 min)

### On Windows, macOS, or Linux:

```bash
# 1. Extract the files to a folder
# 2. Open terminal/command prompt in that folder

# 3. Install Node.js dependencies
npm install

# 4. Install Python dependencies
pip install -r requirements.txt
```

## Step 3: Configure API Key (1 min)

Open `config.js` and replace:
```javascript
apiKey: process.env.GEMINI_API_KEY || ''
```

With:
```javascript
apiKey: 'your-actual-api-key-here'
```

OR set environment variable:
```bash
# macOS/Linux:
export GEMINI_API_KEY="your-api-key-here"

# Windows (Command Prompt):
set GEMINI_API_KEY=your-api-key-here

# Windows (PowerShell):
$env:GEMINI_API_KEY="your-api-key-here"
```

## Step 4: Run It! (instant)

```bash
npm start
```

You'll see:
```
╔════════════════════════════════════════════════════════╗
║     Multi-Agent AI Orchestrator System v1.0           ║
║          Powered by Gemini API                        ║
╚════════════════════════════════════════════════════════╝

📝 Enter your goal (or "quit" to exit): 
```

## Step 5: Try It!

Type a goal, for example:

```
📝 Enter your goal: Write a blog post about machine learning
```

Watch as:
1. 🧠 Manager Agent breaks it down
2. 📊 Agents execute tasks sequentially
3. 📦 Results compile automatically
4. 💾 Option to save results

## 🎯 Example Goals to Try

Copy and paste these:

1. **"Explain quantum computing in simple terms"**
2. **"Create a Python script to read a CSV file and calculate statistics"**
3. **"Write a marketing strategy for a fitness app"**
4. **"Summarize the benefits and risks of AI"**
5. **"Create a project plan for building a mobile app"**

## 📁 File Structure

```
├── main.js              ← Run this to start
├── orchestrator.js      ← Manages workflow
├── agents.py            ← Python agents (Gemini API)
├── config.js            ← Configuration
├── examples.js          ← Code examples
├── package.json         ← Node.js config
├── requirements.txt     ← Python config
└── README.md           ← Full documentation
```

## 🔗 How It Works Simply

```
You: "Write a blog post about AI"
         ↓
Manager: "I'll research, analyze, then write"
         ↓
Researcher: (gathers info)
         ↓
Analyst: (analyzes data)
         ↓
Writer: (writes content)
         ↓
You: (see final result)
```

## ⚠️ Troubleshooting

**"API key is required"**
- Make sure you set the API key in config.js or environment

**"Python agent failed"**
- Install Python: https://www.python.org/
- Run: `pip install -r requirements.txt`

**"command not found: npm"**
- Install Node.js: https://nodejs.org/
- Restart your terminal

**Slow responses**
- First task takes longer (normal)
- Complex goals take 1-5 minutes
- Be patient! 😊

## 📚 Next Steps

1. **Try different goals** - experiment!
2. **Read README.md** - full documentation
3. **Check examples.js** - code examples
4. **Customize agents.py** - modify agent behavior
5. **Add your own agents** - extend the system

## 💡 Tips

- Start with simple goals first
- Complex goals = more tasks = longer time
- Save results to a file for later use
- Check `config.js` to customize behavior
- Results are JSON - easy to process

## 🎓 What Each Agent Does

| Agent | Purpose |
|-------|---------|
| Manager | Routes tasks, decides strategy |
| Researcher | Gathers & summarizes info |
| Analyst | Analyzes data, finds insights |
| Coder | Writes code in any language |
| Writer | Creates polished content |

## 🆘 Need Help?

1. Check README.md for detailed docs
2. Look at examples.js for code examples
3. Check config.js for settings
4. Make sure API key is valid

---

**That's it! You're ready to orchestrate! 🎉**

Run `npm start` and enjoy!
