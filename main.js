#!/usr/bin/env node

const MultiAgentOrchestrator = require('./orchestrator');
const config = require('./config');
const readline = require('readline');

// Setup readline for interactive input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (question) => {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
};

async function main() {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║     Multi-Agent AI Orchestrator (Local Ollama)        ║');
  console.log('║              No API Key Required                      ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  console.log('✅ Using local Ollama model\n');

  // Main loop
  let continueLoop = true;
  while (continueLoop) {
    const userGoal = await askQuestion('\n📝 Enter your goal (or "quit" to exit): ');

    if (userGoal.toLowerCase() === 'quit') {
      continueLoop = false;
      break;
    }

    if (!userGoal.trim()) {
      console.log('⚠️  Please enter a valid goal');
      continue;
    }

    // Initialize orchestrator
    const orchestrator = new MultiAgentOrchestrator();

    // Run orchestration
    const results = await orchestrator.orchestrate(userGoal);

    if (results) {
      console.log('\n\n╔════════════════════════════════════════════════════════╗');
      console.log('║                  ORCHESTRATION RESULTS                 ║');
      console.log('╚════════════════════════════════════════════════════════╝\n');

      console.log(JSON.stringify(results, null, 2));

      // Ask if user wants to save results
      const saveResults = await askQuestion('\n💾 Save results to file? (yes/no): ');
      if (saveResults.toLowerCase() === 'yes' || saveResults.toLowerCase() === 'y') {
        const fs = require('fs');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `results_${timestamp}.json`;
        fs.writeFileSync(filename, JSON.stringify(results, null, 2));
        console.log(`✅ Results saved to ${filename}`);
      }
    } else {
      console.log('❌ Orchestration failed. Please try again.');
    }

    const another = await askQuestion('\n🔄 Run another orchestration? (yes/no): ');
    if (another.toLowerCase() !== 'yes' && another.toLowerCase() !== 'y') {
      continueLoop = false;
    }
  }

  console.log('\n👋 Thank you for using Multi-Agent Orchestrator!\n');
  rl.close();
}

// Run main function
main().catch((error) => {
  console.error('Fatal error:', error.message);
  process.exit(1);
});
