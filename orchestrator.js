const { spawn } = require('child_process');
const path = require('path');
const config = require('./config');

class MultiAgentOrchestrator {
  constructor() {
    this.taskHistory = [];
    this.results = {};
  }

  /**
   * Check if Ollama is running locally
   */
  async checkOllama() {
    return new Promise((resolve) => {
      const http = require('http');
      const targetUrl = config.ollama.baseUrl || 'http://localhost:11434';
      const req = http.get(targetUrl, { timeout: 1000 }, () => {
        resolve(true);
      });
      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.abort();
        resolve(false);
      });
    });
  }

  /**
   * Execute a Python agent and get results
   */
  async executeAgent(agentType, taskData) {
    return new Promise((resolve, reject) => {
      const pythonScript = path.join(__dirname, 'agents.py');
      
      // Inject model configuration from config
      const fullTaskData = {
        ...taskData,
        modelConfig: {
          baseUrl: config.ollama.baseUrl,
          model: config.ollama.model,
          maxTokens: config.ollama.maxTokens,
          temperature: config.ollama.temperature
        }
      };
      const taskDataJson = JSON.stringify(fullTaskData);

      const spawnPython = (cmd) => {
        const proc = spawn(cmd, [
          pythonScript,
          agentType,
          taskDataJson
        ]);

        let output = '';
        let errorOutput = '';

        proc.stdout.on('data', (data) => {
          output += data.toString();
        });

        proc.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        proc.on('close', (code) => {
          if (code !== 0) {
            reject(new Error(`Python agent failed with code ${code}: ${errorOutput}`));
          } else {
            try {
              const result = JSON.parse(output);
              resolve(result);
            } catch (e) {
              reject(new Error(`Failed to parse agent response: ${e.message}\nRaw output: ${output}`));
            }
          }
        });

        proc.on('error', (err) => {
          if (err.code === 'ENOENT' && cmd === 'python3') {
            // Fallback to 'python'
            spawnPython('python');
          } else {
            reject(new Error(`Failed to start python process: ${err.message}`));
          }
        });
      };

      // Start with python3 on non-Windows, python on Windows
      const startCmd = process.platform === 'win32' ? 'python' : 'python3';
      spawnPython(startCmd);
    });
  }

  /**
   * Parse manager response and extract tasks
   */
  parseTasks(managerResponse) {
    if (managerResponse.tasks) {
      return managerResponse.tasks;
    }
    return [];
  }

  /**
   * Execute a single task
   */
  async executeTask(task) {
    console.log(`\n📋 Executing task: ${task.name}`);
    console.log(`   Agent type: ${task.agent_type}`);
    console.log(`   Strategy: ${task.strategy}`);

    const taskData = {
      ...task,
      // Pass previous results as context if needed
      previousResults: this.results
    };

    try {
      const result = await this.executeAgent(task.agent_type, taskData);
      this.results[task.name] = result;
      console.log(`✅ Task completed: ${task.name}`);

      // Auto-save code artifact to file system
      if (result && result.code) {
        this.saveCodeResult(task, result);
      }

      return result;
    } catch (error) {
      console.error(`❌ Task failed: ${task.name}`);
      console.error(`   Error: ${error.message}`);
      this.results[task.name] = { error: error.message };
      return null;
    }
  }

  /**
   * Automatically save generated code results to disk
   */
  saveCodeResult(task, result) {
    if (!result || !result.code) return;

    const fs = require('fs');
    let filename = '';
    const nameLower = task.name.toLowerCase();
    const langLower = (result.language || '').toLowerCase();

    // Determine default file name based on task name and language
    if (langLower === 'html' || nameLower.includes('html')) {
      filename = 'index.html';
    } else if (nameLower.includes('css') || langLower === 'css') {
      filename = 'style.css';
    } else if (nameLower.includes('javascript') || nameLower.includes('js') || langLower === 'javascript' || langLower === 'js') {
      filename = 'script.js';
    } else {
      // Normalize task name to make a safe filename
      const safeName = task.name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_')
        .replace(/_+/g, '_')
        .trim();
      
      const extMap = {
        python: 'py',
        javascript: 'js',
        js: 'js',
        html: 'html',
        css: 'css',
        java: 'java',
        cpp: 'cpp',
        go: 'go',
        rust: 'rs',
        sql: 'sql'
      };
      const ext = extMap[langLower] || 'txt';
      filename = `${safeName}.${ext}`;
    }

    try {
      fs.writeFileSync(filename, result.code);
      console.log(`💾 Auto-saved generated code to local file: ${filename}`);
    } catch (e) {
      console.error(`⚠️ Failed to auto-save code to ${filename}: ${e.message}`);
    }
  }

  /**
   * Main orchestration method
   */
  async orchestrate(userGoal) {
    // Check if local Ollama daemon is active
    const ollamaRunning = await this.checkOllama();
    if (!ollamaRunning) {
      console.error('❌ Ollama is not running');
      console.error('Please make sure Ollama is installed and running (run: ollama serve)');
      return null;
    }

    console.log('✅ Ollama is running locally\n');
    console.log('\n🚀 Starting Multi-Agent Orchestration');
    console.log(`📌 Goal: ${userGoal}\n`);

    try {
      // Step 1: Manager agent analyzes goal and creates task breakdown
      console.log('🧠 Consulting manager agent...');
      const managerResponse = await this.executeAgent('manager', {
        goal: userGoal
      });

      if (managerResponse.error) {
        console.error('Manager agent failed:', managerResponse.error);
        return null;
      }

      console.log('\n📊 Task Breakdown:');
      console.log(JSON.stringify(managerResponse.overall_strategy, null, 2));

      // Step 2: Extract tasks
      const tasks = this.parseTasks(managerResponse);

      if (tasks.length === 0) {
        console.error('No tasks generated by manager');
        return null;
      }

      console.log(`\n Found ${tasks.length} tasks to execute\n`);

      // Step 3: Execute tasks sequentially
      for (const task of tasks) {
        await this.executeTask(task);

        // Add small delay between tasks to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      // Step 4: Compile final results
      console.log('\n\n📦 Compiling Final Results...');
      const finalResults = {
        goal: userGoal,
        overall_strategy: managerResponse.overall_strategy,
        tasks_completed: tasks.length,
        results: this.results,
        timestamp: new Date().toISOString()
      };

      return finalResults;

    } catch (error) {
      console.error('Orchestration failed:', error.message);
      return null;
    }
  }

  /**
   * Get execution history
   */
  getHistory() {
    return {
      tasks: this.taskHistory,
      results: this.results
    };
  }

  /**
   * Clear history for new orchestration
   */
  clearHistory() {
    this.taskHistory = [];
    this.results = {};
  }
}

module.exports = MultiAgentOrchestrator;
