module.exports = {
  // Gemini API Configuration
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '', // Set your API key here or use environment variable
    model: 'gemini-3.5-flash',
    maxTokens: 8192,
    temperature: 0.7
  },

  // Agent Configuration
  agents: {
    manager: {
      name: 'Manager Agent',
      description: 'Analyzes goals and creates task breakdown',
      type: 'manager'
    },
    researcher: {
      name: 'Researcher Agent',
      description: 'Gathers and summarizes information',
      type: 'researcher'
    },
    analyst: {
      name: 'Analyst Agent',
      description: 'Analyzes data and provides insights',
      type: 'analyst'
    },
    coder: {
      name: 'Coder Agent',
      description: 'Writes code in specified programming languages',
      type: 'coder',
      supportedLanguages: ['python', 'javascript', 'java', 'cpp', 'go', 'rust', 'sql']
    },
    writer: {
      name: 'Writer Agent',
      description: 'Creates polished written content',
      type: 'writer',
      styles: ['professional', 'casual', 'academic', 'creative']
    }
  },

  // Orchestrator Configuration
  orchestrator: {
    maxTasksPerGoal: 20,
    taskTimeoutMs: 120000, // 2 minutes per task
    retryAttempts: 2,
    sequentialDelay: 1000 // ms between tasks
  },

  // Logging Configuration
  logging: {
    enabled: true,
    level: 'info', // 'debug', 'info', 'warn', 'error'
    saveToFile: false,
    logFilePath: './logs/orchestrator.log'
  }
};
