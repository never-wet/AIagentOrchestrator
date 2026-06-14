/**
 * Example: Using the Multi-Agent Orchestrator Programmatically
 * 
 * This file shows how to integrate the orchestrator into your own Node.js applications
 * instead of just using the CLI interface.
 */

const MultiAgentOrchestrator = require('./orchestrator');
const config = require('./config');

// Example 1: Simple usage
async function example1_SimpleGoal() {
  console.log('\n=== Example 1: Simple Goal ===\n');

  const orchestrator = new MultiAgentOrchestrator(config.gemini.apiKey);
  const goal = "Write a summary of the benefits of renewable energy";

  const results = await orchestrator.orchestrate(goal);
  console.log('Results:', JSON.stringify(results, null, 2));
}

// Example 2: Complex project with multiple steps
async function example2_ComplexProject() {
  console.log('\n=== Example 2: Complex Multi-Step Project ===\n');

  const orchestrator = new MultiAgentOrchestrator(config.gemini.apiKey);
  const goal = "Create a complete project plan for building a weather monitoring app, including architecture design and sample code";

  const results = await orchestrator.orchestrate(goal);
  return results;
}

// Example 3: Batch processing multiple goals
async function example3_BatchProcessing() {
  console.log('\n=== Example 3: Batch Processing ===\n');

  const goals = [
    "Explain quantum computing",
    "List best practices for cybersecurity",
    "Create a simple Python script template"
  ];

  const results = [];

  for (const goal of goals) {
    console.log(`\nProcessing: ${goal}`);
    const orchestrator = new MultiAgentOrchestrator(config.gemini.apiKey);
    const result = await orchestrator.orchestrate(goal);
    results.push(result);
  }

  return results;
}

// Example 4: Accessing results during orchestration
async function example4_AccessingResults() {
  console.log('\n=== Example 4: Accessing Results During Execution ===\n');

  const orchestrator = new MultiAgentOrchestrator(config.gemini.apiKey);
  const goal = "Analyze the impact of AI on job market";

  const results = await orchestrator.orchestrate(goal);

  // Access specific results
  if (results && results.results) {
    console.log('\nTask Results:');
    for (const [taskName, taskResult] of Object.entries(results.results)) {
      console.log(`\n${taskName}:`);
      console.log(JSON.stringify(taskResult, null, 2).substring(0, 500) + '...');
    }
  }

  return results;
}

// Example 5: Custom error handling
async function example5_ErrorHandling() {
  console.log('\n=== Example 5: Error Handling ===\n');

  try {
    const orchestrator = new MultiAgentOrchestrator(config.gemini.apiKey);
    const goal = "This is a test goal";

    const results = await orchestrator.orchestrate(goal);

    if (!results) {
      console.error('Orchestration returned no results');
      return null;
    }

    // Validate results structure
    if (results.tasks_completed === 0) {
      console.warn('No tasks were completed');
      return results;
    }

    // Check for errors in individual tasks
    const errors = [];
    for (const [taskName, taskResult] of Object.entries(results.results)) {
      if (taskResult.error) {
        errors.push({ task: taskName, error: taskResult.error });
      }
    }

    if (errors.length > 0) {
      console.warn('Some tasks had errors:');
      errors.forEach(e => console.warn(`  - ${e.task}: ${e.error}`));
    }

    return results;

  } catch (error) {
    console.error('Orchestration failed:', error.message);
    return null;
  }
}

// Example 6: Using results in your application
async function example6_IntegratingResults() {
  console.log('\n=== Example 6: Using Results in Your App ===\n');

  const orchestrator = new MultiAgentOrchestrator(config.gemini.apiKey);
  const goal = "Create a marketing strategy outline for a tech startup";

  const results = await orchestrator.orchestrate(goal);

  if (!results) return;

  // Example: Send results to a database
  console.log('\nExample: Sending to database');
  const projectData = {
    id: Date.now(),
    goal: results.goal,
    timestamp: results.timestamp,
    completed_tasks: results.tasks_completed,
    data: JSON.stringify(results.results)
  };
  console.log('Would save to database:', projectData);

  // Example: Generate report from results
  console.log('\nExample: Generating report');
  let report = `# Project Report\n\n`;
  report += `Goal: ${results.goal}\n`;
  report += `Date: ${results.timestamp}\n`;
  report += `Tasks Completed: ${results.tasks_completed}\n\n`;
  report += `## Results\n\n`;

  for (const [taskName, taskResult] of Object.entries(results.results)) {
    report += `### ${taskName}\n`;
    report += `\`\`\`\n${JSON.stringify(taskResult, null, 2)}\n\`\`\`\n\n`;
  }

  console.log(report.substring(0, 500) + '...');

  return results;
}

// Example 7: Advanced - Processing specific task results
async function example7_ProcessingTaskResults() {
  console.log('\n=== Example 7: Processing Specific Task Results ===\n');

  const orchestrator = new MultiAgentOrchestrator(config.gemini.apiKey);
  const goal = "Analyze customer feedback data";

  const results = await orchestrator.orchestrate(goal);

  if (!results) return;

  // Process analyst results
  const tasks = results.results;
  for (const [taskName, taskData] of Object.entries(tasks)) {
    if (taskData.insights) {
      console.log(`\nKey Insights from ${taskName}:`);
      console.log(taskData.insights);
    }

    if (taskData.recommendations) {
      console.log(`\nRecommendations from ${taskName}:`);
      console.log(taskData.recommendations);
    }

    if (taskData.code) {
      console.log(`\nGenerated Code from ${taskName}:`);
      console.log(taskData.code.substring(0, 200) + '...');
    }
  }

  return results;
}

// Helper function to save results to file
function saveResults(results, filename) {
  const fs = require('fs');
  fs.writeFileSync(filename, JSON.stringify(results, null, 2));
  console.log(`Results saved to ${filename}`);
}

// Helper function to export results as different formats
function exportResults(results, format = 'json') {
  const fs = require('fs');
  let exported = '';

  switch (format) {
    case 'json':
      exported = JSON.stringify(results, null, 2);
      break;

    case 'csv':
      // Convert to CSV
      exported = 'Task,Status\n';
      for (const taskName of Object.keys(results.results)) {
        exported += `"${taskName}","completed"\n`;
      }
      break;

    case 'markdown':
      // Convert to Markdown
      exported = `# Orchestration Results\n\n`;
      exported += `**Goal:** ${results.goal}\n`;
      exported += `**Date:** ${results.timestamp}\n`;
      exported += `**Tasks Completed:** ${results.tasks_completed}\n\n`;

      for (const [taskName, taskData] of Object.entries(results.results)) {
        exported += `## ${taskName}\n\n`;
        exported += '```json\n' + JSON.stringify(taskData, null, 2) + '\n```\n\n';
      }
      break;
  }

  return exported;
}

// Main function to run examples
async function runExamples() {
  const args = process.argv.slice(2);
  const exampleNum = args[0] || '1';

  // Check if API key is configured
  if (!config.gemini.apiKey) {
    console.error('❌ Error: Gemini API key not configured');
    console.error('Set it in config.js or via GEMINI_API_KEY environment variable');
    process.exit(1);
  }

  try {
    switch (exampleNum) {
      case '1':
        await example1_SimpleGoal();
        break;
      case '2':
        await example2_ComplexProject();
        break;
      case '3':
        await example3_BatchProcessing();
        break;
      case '4':
        await example4_AccessingResults();
        break;
      case '5':
        await example5_ErrorHandling();
        break;
      case '6':
        await example6_IntegratingResults();
        break;
      case '7':
        await example7_ProcessingTaskResults();
        break;
      default:
        console.log('Usage: node examples.js [1-7]');
        console.log('\nAvailable examples:');
        console.log('1 - Simple goal orchestration');
        console.log('2 - Complex multi-step project');
        console.log('3 - Batch processing multiple goals');
        console.log('4 - Accessing results during execution');
        console.log('5 - Error handling');
        console.log('6 - Integrating results into your app');
        console.log('7 - Processing specific task results');
    }
  } catch (error) {
    console.error('Example failed:', error.message);
  }
}

// Run if executed directly
if (require.main === module) {
  runExamples();
}

module.exports = {
  MultiAgentOrchestrator,
  examples: {
    simple: example1_SimpleGoal,
    complex: example2_ComplexProject,
    batch: example3_BatchProcessing,
    accessResults: example4_AccessingResults,
    errorHandling: example5_ErrorHandling,
    integrate: example6_IntegratingResults,
    processResults: example7_ProcessingTaskResults
  },
  helpers: {
    saveResults,
    exportResults
  }
};
