/**
 * CalcPro - Advanced Precision Calculator State Engine & UI Controller
 * 
 * This script implements a robust, accessible, and high-precision calculator state machine.
 * It features floating-point correction, keyboard mapping, calculation history persistent storage,
 * and theme state management.
 */

class Calculator {
    constructor(previousOperandElement, currentOperandElement, historyListElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.historyListElement = historyListElement;
        this.history = JSON.parse(localStorage.getItem('calc_history')) || [];
        this.clear();
        this.renderHistory();
    }

    /**
     * Resets the calculator state to default.
     */
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    /**
     * Deletes the last character from the current operand input.
     */
    delete() {
        if (this.shouldResetScreen) {
            this.clear();
            return;
        }
        if (this.currentOperand === '0' || this.currentOperand === '-0') return;
        if (this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    /**
     * Appends a digit or decimal point to the current operand.
     * @param {string} character - The digit or decimal to append.
     */
    appendCharacter(character) {
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }

        // Prevent multiple decimals
        if (character === '.' && this.currentOperand.includes('.')) return;
        
        // Handle starting with a decimal point
        if (character === '.' && this.currentOperand === '') {
            this.currentOperand = '0.';
            return;
        }

        // Prevent leading zeros while allowing single '0' or '0.'
        if (this.currentOperand === '0' && character !== '.') {
            this.currentOperand = character;
            return;
        }

        // Limit input length to prevent display overflow
        if (this.currentOperand.replace(/[^0-9]/g, '').length >= 15) return;

        this.currentOperand += character;
    }

    /**
     * Toggles the sign of the current operand (+/-).
     */
    toggleSign() {
        if (this.currentOperand === '0' || this.currentOperand === 'Error') return;
        if (this.currentOperand.startsWith('-')) {
            this.currentOperand = this.currentOperand.slice(1);
        } else {
            this.currentOperand = '-' + this.currentOperand;
        }
    }

    /**
     * Applies percentage division or computes a percentage of the previous operand.
     */
    applyPercentage() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;

        if (this.operation && this.previousOperand) {
            // Compute percentage of the previous operand (e.g., 200 + 10% = 200 + 20)
            const prev = parseFloat(this.previousOperand);
            this.currentOperand = this.stripPrecisionError((prev * current) / 100).toString();
        } else {
            // Standard percentage division (e.g., 50% = 0.5)
            this.currentOperand = this.stripPrecisionError(current / 100).toString();
        }
    }

    /**
     * Sets the binary operator and queues the calculation state.
     * @param {string} operation - The operator (+, -, ×, ÷).
     */
    chooseOperation(operation) {
        if (this.currentOperand === 'Error') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.shouldResetScreen = true;
    }

    /**
     * Evaluates the active mathematical expression.
     */
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
            case '*':
                computation = prev * current;
                break;
            case '÷':
            case '/':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.previousOperand = '';
                    this.operation = undefined;
                    this.shouldResetScreen = true;
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        // Correct floating-point precision issues
        const result = this.stripPrecisionError(computation);
        
        // Save to History Tape
        const expression = `${this.formatDisplayNumber(this.previousOperand)} ${this.operation} ${this.formatDisplayNumber(this.currentOperand)}`;
        this.saveToHistory(expression, result.toString());

        this.currentOperand = result.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    /**
     * Solves JavaScript floating-point precision errors (e.g., 0.1 + 0.2 = 0.30000000000000004)
     * by constraining the number representation to 12 significant digits.
     */
    stripPrecisionError(value) {
        return parseFloat(value.toPrecision(12));
    }

    /**
     * Formats numbers for display, adding thousands separators while preserving decimals.
     */
    formatDisplayNumber(numberString) {
        if (numberString === 'Error') return 'Error';
        if (!numberString) return '';
        
        const [integerPart, decimalPart] = numberString.split('.');
        const formattedInteger = parseFloat(integerPart).toLocaleString('en-US', {
            maximumFractionDigits: 0
        });

        if (decimalPart !== undefined) {
            return `${formattedInteger}.${decimalPart}`;
        }
        return formattedInteger;
    }

    /**
     * Updates the calculator screen DOM elements.
     */
    updateDisplay() {
        this.currentOperandElement.innerText = this.formatDisplayNumber(this.currentOperand);
        
        if (this.operation != null) {
            this.previousOperandElement.innerText = `${this.formatDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandElement.innerText = '';
        }
        
        // Accessibility: Update ARIA label for screen readers to announce the updated total
        const screenReaderText = `Result: ${this.currentOperandElement.innerText}`;
        this.currentOperandElement.setAttribute('aria-label', screenReaderText);
    }

    /**
     * Saves a calculation pair to localStorage and updates the UI history panel.
     */
    saveToHistory(expression, result) {
        const historyItem = { expression, result, id: Date.now() };
        this.history.unshift(historyItem);
        
        // Keep only the last 50 calculations
        if (this.history.length > 50) {
            this.history.pop();
        }
        
        localStorage.setItem('calc_history', JSON.stringify(this.history));
        this.renderHistory();
    }

    /**
     * Renders the history records into the sidebar/panel.
     */
    renderHistory() {
        if (!this.historyListElement) return;
        this.historyListElement.innerHTML = '';

        if (this.history.length === 0) {
            this.historyListElement.innerHTML = '<li class="history-empty">No history yet</li>';
            return;
        }

        this.history.forEach(item => {
            const li = document.createElement('li');
            li.className = 'history-item';
            li.tabIndex = 0; // Accessible focus
            li.setAttribute('role', 'button');
            li.setAttribute('aria-label', `Use calculation: ${item.expression} equals ${item.result}`);
            
            li.innerHTML = `
                <span class="hist-expr">${item.expression} =</span>
                <span class="hist-res">${this.formatDisplayNumber(item.result)}</span>
            `;
            
            // Click history entry to restore state
            li.addEventListener('click', () => this.loadHistoryItem(item));
            li.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.loadHistoryItem(item);
                }
            });
            this.historyListElement.appendChild(li);
        });
    }

    /**
     * Loads a past calculation back into the active view.
     */
    loadHistoryItem(item) {
        this.currentOperand = item.result;
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    /**
     * Clears calculation history from local storage and UI.
     */
    clearHistory() {
        this.history = [];
        localStorage.removeItem('calc_history');
        this.renderHistory();
    }
}

// Initialize DOM Event Handlers
document.addEventListener('DOMContentLoaded', () => {
    const previousOperandElement = document.querySelector('[data-previous-operand]') || document.getElementById('display-previous');
    const currentOperandElement = document.querySelector('[data-current-operand]') || document.getElementById('display-current');
    const historyListElement = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history');
    const themeToggleBtn = document.getElementById('theme-toggle');

    const calculator = new Calculator(previousOperandElement, currentOperandElement, historyListElement);

    // Button Event Listeners
    document.querySelectorAll('[data-number]').forEach(button => {
        button.addEventListener('click', () => {
            calculator.appendCharacter(button.innerText);
            calculator.updateDisplay();
        });
    });

    document.querySelectorAll('[data-operator]').forEach(button => {
        button.addEventListener('click', () => {
            // Map custom operator visual symbols to internal engine values
            let operator = button.innerText;
            if (operator === '÷') operator = '/';
            if (operator === '×') operator = '*';
            calculator.chooseOperation(operator);
            calculator.updateDisplay();
        });
    });

    const equalsBtn = document.querySelector('[data-equals]');
    if (equalsBtn) {
        equalsBtn.addEventListener('click', () => {
            calculator.compute();
            calculator.updateDisplay();
        });
    }

    const clearBtn = document.querySelector('[data-clear]');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            calculator.clear();
            calculator.updateDisplay();
        });
    }

    const deleteBtn = document.querySelector('[data-delete]');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
            calculator.delete();
            calculator.updateDisplay();
        });
    }

    const signBtn = document.querySelector('[data-sign]');
    if (signBtn) {
        signBtn.addEventListener('click', () => {
            calculator.toggleSign();
            calculator.updateDisplay();
        });
    }

    const percentBtn = document.querySelector('[data-percent]');
    if (percentBtn) {
        percentBtn.addEventListener('click', () => {
            calculator.applyPercentage();
            calculator.updateDisplay();
        });
    }

    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', () => {
            calculator.clearHistory();
        });
    }

    // Keyboard Accessibility Mapping
    window.addEventListener('keydown', (e) => {
        if (e.key >= '0' && e.key <= '9') {
            calculator.appendCharacter(e.key);
        } else if (e.key === '.') {
            calculator.appendCharacter('.');
        } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
            calculator.chooseOperation(e.key);
        } else if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault();
            calculator.compute();
        } else if (e.key === 'Backspace') {
            calculator.delete();
        } else if (e.key === 'Escape') {
            calculator.clear();
        } else if (e.key === '%') {
            calculator.applyPercentage();
        }
        calculator.updateDisplay();
    });

    // Theme Toggle Controller (Local Storage Persistent)
    if (themeToggleBtn) {
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const savedTheme = localStorage.getItem('theme') || (systemPrefersDark ? 'dark' : 'light');
        
        // Apply initial state
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }
});
