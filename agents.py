import google.generativeai as genai
import json
import sys
from typing import Dict, Any

# Configure Gemini API
def setup_gemini(api_key: str):
    genai.configure(api_key=api_key)

def parse_json_response(text: str) -> Dict[str, Any]:
    """
    Strips markdown formatting and parses JSON safely.
    """
    text = text.strip()
    if text.startswith("```"):
        # find the first newline and get everything after it
        first_newline = text.find("\n")
        if first_newline != -1:
            text = text[first_newline:].strip()
        # remove trailing ```
        if text.endswith("```"):
            text = text[:-3].strip()
    
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        # Fallback: try to find the first '{' and last '}'
        start_idx = text.find('{')
        end_idx = text.rfind('}')
        if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
            try:
                return json.loads(text[start_idx:end_idx+1])
            except json.JSONDecodeError:
                pass
        raise e

def parse_truncated_json(text: str, default_keys: list) -> Dict[str, Any]:
    """
    Attempts to extract fields from a truncated or malformed JSON response.
    """
    result = {key: "" for key in default_keys}
    if "word_count" in default_keys:
        result["word_count"] = 0
    if "facts" in default_keys:
        result["facts"] = []
    if "sources" in default_keys:
        result["sources"] = []
    if "patterns" in default_keys:
        result["patterns"] = []
    if "insights" in default_keys:
        result["insights"] = []
    if "issues_opportunities" in default_keys:
        result["issues_opportunities"] = []
    if "recommendations" in default_keys:
        result["recommendations"] = []
        
    text_clean = text.strip()
    # Remove markdown code block fences if present
    if text_clean.startswith("```"):
        first_newline = text_clean.find("\n")
        if first_newline != -1:
            text_clean = text_clean[first_newline:].strip()
        if text_clean.endswith("```"):
            text_clean = text_clean[:-3].strip()

    # Try to manually extract key-value pairs
    for key in default_keys:
        key_marker = f'"{key}":'
        idx = text_clean.find(key_marker)
        if idx == -1:
            continue
        
        # Find start of the value
        val_start = idx + len(key_marker)
        # Skip whitespaces
        while val_start < len(text_clean) and text_clean[val_start].isspace():
            val_start += 1
            
        if val_start >= len(text_clean):
            continue
            
        # If the value is a string
        if text_clean[val_start] == '"':
            start_q = val_start
            end_q = text_clean.find('"', start_q + 1)
            while end_q != -1 and text_clean[end_q - 1] == '\\':
                end_q = text_clean.find('"', end_q + 1)
            if end_q != -1:
                result[key] = text_clean[start_q + 1:end_q].replace('\\"', '"').replace('\\n', '\n')
            else:
                # Truncated string
                result[key] = text_clean[start_q + 1:].replace('\\"', '"').replace('\\n', '\n')
                
        # If the value is a list (e.g. facts, findings)
        elif text_clean[val_start] == '[':
            start_bracket = val_start
            end_bracket = text_clean.find(']', start_bracket + 1)
            list_str = text_clean[start_bracket:end_bracket + 1] if end_bracket != -1 else text_clean[start_bracket:]
            items = []
            item_start = 0
            while True:
                q_start = list_str.find('"', item_start)
                if q_start == -1:
                    break
                q_end = list_str.find('"', q_start + 1)
                while q_end != -1 and list_str[q_end - 1] == '\\':
                    q_end = list_str.find('"', q_end + 1)
                if q_end == -1:
                    items.append(list_str[q_start + 1:])
                    break
                items.append(list_str[q_start + 1:q_end].replace('\\"', '"').replace('\\n', '\n'))
                item_start = q_end + 1
            result[key] = items
            
    # Calculate word_count if needed
    if "word_count" in default_keys and "content" in result:
        result["word_count"] = len(result["content"].split())
        
    # If we got absolutely nothing, set a default field to the raw text
    has_content = any(bool(v) for v in result.values() if v not in (0, [], ""))
    if not has_content:
        if "content" in default_keys:
            result["content"] = text
            if "word_count" in default_keys:
                result["word_count"] = len(text.split())
        elif "summary" in default_keys:
            result["summary"] = text
        elif "insights" in default_keys:
            result["insights"] = [text]
            
    return result

def get_model(task_data: Dict[str, Any]) -> genai.GenerativeModel:
    """
    Creates and returns a Gemini model instance using configuration from Node.js.
    """
    model_config = task_data.get("modelConfig", {})
    model_name = model_config.get("model", "gemini-3.5-flash")
    temperature = model_config.get("temperature", 0.7)
    max_tokens = model_config.get("maxTokens", 2048)
    
    # Upgrade legacy model to a current one
    if model_name == "gemini-pro" or model_name == "gemini-1.5-flash":
        model_name = "gemini-3.5-flash"
        
    generation_config = genai.GenerationConfig(
        temperature=temperature,
        max_output_tokens=max_tokens
    )
    return genai.GenerativeModel(model_name, generation_config=generation_config)

def get_previous_results_context(task_data: Dict[str, Any]) -> str:
    """
    Formats history of previous task outputs as context.
    """
    previous_results = task_data.get("previousResults", {})
    if not previous_results:
        return ""
    
    context = "\n--- Context from previous tasks in this workflow ---\n"
    for name, result in previous_results.items():
        context += f"\nTask: {name}\n"
        if isinstance(result, dict):
            if "summary" in result:
                context += f"Summary: {result['summary']}\n"
            elif "content" in result:
                content_preview = result['content']
                if len(content_preview) > 500:
                    content_preview = content_preview[:500] + "... [truncated]"
                context += f"Content Preview: {content_preview}\n"
            
            if "findings" in result:
                context += f"Findings: {result['findings']}\n"
            if "insights" in result:
                context += f"Insights: {result['insights']}\n"
            if "recommendations" in result:
                context += f"Recommendations: {result['recommendations']}\n"
            if "code" in result:
                context += f"Generated Code:\n```\n{result['code']}\n```\n"
            
            context += f"Raw Output Keys: {list(result.keys())}\n"
            
            dump = json.dumps(result, indent=2)
            if len(dump) > 3000:
                dump = dump[:3000] + "\n... [truncated]"
            context += f"Raw JSON:\n{dump}\n"
        else:
            context += f"Result: {result}\n"
    context += "---------------------------------------------------\n"
    return context

# Manager Agent - decides routing and strategy
def manager_agent(goal: str, api_key: str, task_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Manager agent analyzes the goal and creates a task breakdown.
    Returns tasks with routing info and recommended programming languages.
    """
    setup_gemini(api_key)
    
    prompt = f"""You are a task manager AI. Analyze this goal and break it down into specific tasks.
    
Goal: {goal}

For each task, provide:
1. Task name
2. Agent type needed (researcher, analyst, coder, or writer)
3. Strategy/approach (what method should be used)
4. If coding is needed, recommend the best programming language
5. Input needed for this task
6. Expected output

Format your response as a JSON object with a "tasks" array. Each task should have:
- "name": string
- "agent_type": string
- "strategy": string
- "recommended_language": string (or "none" if no coding)
- "input": string
- "expected_output": string

Also include an "overall_strategy" field explaining the workflow.

Respond ONLY with valid JSON, no other text."""

    model = get_model(task_data)
    response = model.generate_content(prompt)
    
    try:
        result = parse_json_response(response.text)
        return result
    except Exception as e:
        # Fallback to manual parser
        return parse_truncated_json(response.text, ["tasks", "overall_strategy"])

# Researcher Agent
def researcher_agent(query: str, api_key: str, task_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Researcher agent gathers information on a topic.
    """
    setup_gemini(api_key)
    context = get_previous_results_context(task_data)
    
    prompt = f"""You are a research expert. Find and summarize relevant information about: {query}
{context}
Provide:
1. Key findings
2. Important facts
3. Credible sources/references
4. Summary of information

Format as JSON with keys: "findings", "facts", "sources", "summary"."""

    model = get_model(task_data)
    response = model.generate_content(prompt)
    
    try:
        result = parse_json_response(response.text)
        return result
    except Exception:
        return parse_truncated_json(response.text, ["findings", "facts", "sources", "summary"])

# Analyst Agent
def analyst_agent(data: str, api_key: str, task_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Analyst agent analyzes provided data and extracts insights.
    """
    setup_gemini(api_key)
    context = get_previous_results_context(task_data)
    
    prompt = f"""You are a data analyst. Analyze this information and provide insights:

Data Description/Instructions: {data}
{context}
Provide:
1. Key patterns
2. Important insights
3. Potential issues or opportunities
4. Recommendations

Format as JSON with keys: "patterns", "insights", "issues_opportunities", "recommendations"."""

    model = get_model(task_data)
    response = model.generate_content(prompt)
    
    try:
        result = parse_json_response(response.text)
        return result
    except Exception:
        return parse_truncated_json(response.text, ["patterns", "insights", "issues_opportunities", "recommendations"])

# Coder Agent
def coder_agent(task: str, language: str, api_key: str, task_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Coder agent writes code in the specified programming language.
    """
    setup_gemini(api_key)
    context = get_previous_results_context(task_data)
    
    prompt = f"""You are an expert programmer. Write code to accomplish this task:

Task: {task}
Programming Language: {language}
{context}
Requirements:
- Write clean, well-commented code
- Include error handling
- Make it production-ready
- Explain what the code does

Format your response as JSON with keys: "code", "explanation", "language", "how_to_run"."""

    model = get_model(task_data)
    response = model.generate_content(prompt)
    
    try:
        result = parse_json_response(response.text)
        return result
    except Exception:
        return parse_truncated_json(response.text, ["code", "explanation", "language", "how_to_run"])

# Writer Agent
def writer_agent(content: str, style: str, api_key: str, task_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Writer agent creates polished written content.
    """
    setup_gemini(api_key)
    context = get_previous_results_context(task_data)
    
    prompt = f"""You are a professional writer. Create polished content based on this information:

Information Description/Instructions: {content}
{context}
Style: {style}

Create well-structured, engaging content with:
1. Clear introduction
2. Well-organized body
3. Strong conclusion
4. Professional tone (unless otherwise specified)

Format as JSON with keys: "title", "content", "word_count", "summary"."""

    model = get_model(task_data)
    response = model.generate_content(prompt)
    
    try:
        result = parse_json_response(response.text)
        return result
    except Exception:
        return parse_truncated_json(response.text, ["title", "content", "word_count", "summary"])

# Generic Agent Handler
def run_agent(agent_type: str, task_data: Dict[str, Any], api_key: str) -> Dict[str, Any]:
    """
    Routes to the appropriate agent based on type.
    """
    agent_type = agent_type.lower()
    
    if agent_type == "manager":
        return manager_agent(task_data.get("goal", ""), api_key, task_data)
    elif agent_type == "researcher":
        query = task_data.get("input", task_data.get("query", ""))
        return researcher_agent(query, api_key, task_data)
    elif agent_type == "analyst":
        data = task_data.get("input", task_data.get("data", ""))
        return analyst_agent(data, api_key, task_data)
    elif agent_type == "coder":
        task = task_data.get("input", task_data.get("task", ""))
        language = task_data.get("recommended_language", task_data.get("language", "python"))
        return coder_agent(task, language, api_key, task_data)
    elif agent_type == "writer":
        content = task_data.get("input", task_data.get("content", ""))
        style = task_data.get("style", "professional")
        return writer_agent(content, style, api_key, task_data)
    else:
        if agent_type == "other":
            content = task_data.get("input", "")
            return writer_agent(content, "professional", api_key, task_data)
        return {"error": f"Unknown agent type: {agent_type}"}

# Main entry point for CLI usage
if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: python agents.py <api_key> <agent_type> [task_data_json]"}))
        sys.exit(1)
    
    api_key = sys.argv[1]
    agent_type = sys.argv[2]
    task_data = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}
    
    result = run_agent(agent_type, task_data, api_key)
    print(json.dumps(result, indent=2))
