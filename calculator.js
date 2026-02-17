/**
 * OpenClaw Cost Calculator
 * Interactive cost estimation logic
 */

// Pricing data for all models (per 1M tokens)
const MODEL_PRICING = {
    'gpt4o': { input: 2.50, output: 10.00, name: 'GPT-4o' },
    'gpt4o-mini': { input: 0.15, output: 0.60, name: 'GPT-4o Mini' },
    'claude-sonnet': { input: 3.00, output: 15.00, name: 'Claude 3.5 Sonnet' },
    'claude-haiku': { input: 0.25, output: 1.25, name: 'Claude 3.5 Haiku' },
    'claude-opus': { input: 15.00, output: 75.00, name: 'Claude 3.5 Opus' }
};

// Hosting pricing
const HOSTING_PRICING = {
    'local': { price: 0, name: 'Local Machine' },
    'simpleclaw': { price: 5, name: 'SimpleClaw Cloud' },
    'myclaw': { price: 12, name: 'MyClaw' },
    'digitalocean': { price: 6, name: 'DigitalOcean' },
    'hetzner': { price: 4.51, name: 'Hetzner' },
    'aws': { price: 15, name: 'AWS EC2' }
};

// Extra features pricing
const EXTRAS_PRICING = {
    'voice-tts': { monthly: 5, name: 'Voice/TTS' },
    'image-gen': { monthly: 10, name: 'Image Generation' }
};

// Multipliers for features
const FEATURE_MULTIPLIERS = {
    'browser-use': 1.3,
    'multi-step': 1.5
};

/**
 * Initialize the calculator
 */
function initCalculator() {
    // Get all input elements
    const hostingSelect = document.getElementById('hosting-type');
    const modelSelect = document.getElementById('model-choice');
    const dailyRequestsSlider = document.getElementById('daily-requests');
    const avgTokensSlider = document.getElementById('avg-tokens');
    const teamSizeSlider = document.getElementById('team-size');
    const browserUseCheck = document.getElementById('browser-use');
    const multiStepCheck = document.getElementById('multi-step');
    const voiceCheck = document.getElementById('voice-tts');
    const imageGenCheck = document.getElementById('image-gen');

    // Update range value displays
    const dailyRequestsVal = document.getElementById('daily-requests-val');
    const avgTokensVal = document.getElementById('avg-tokens-val');
    const teamSizeVal = document.getElementById('team-size-val');

    // Add event listeners
    const inputs = [
        hostingSelect, modelSelect, dailyRequestsSlider, 
        avgTokensSlider, teamSizeSlider, browserUseCheck, 
        multiStepCheck, voiceCheck, imageGenCheck
    ];

    inputs.forEach(input => {
        input.addEventListener('change', calculateCosts);
        input.addEventListener('input', calculateCosts);
    });

    // Update range displays
    dailyRequestsSlider.addEventListener('input', (e) => {
        dailyRequestsVal.textContent = e.target.value;
    });

    avgTokensSlider.addEventListener('input', (e) => {
        avgTokensVal.textContent = parseInt(e.target.value).toLocaleString();
    });

    teamSizeSlider.addEventListener('input', (e) => {
        teamSizeVal.textContent = e.target.value;
    });

    // Initial calculation
    calculateCosts();
}

/**
 * Calculate and display all costs
 */
function calculateCosts() {
    // Get values
    const hostingType = document.getElementById('hosting-type').value;
    const modelChoice = document.getElementById('model-choice').value;
    const dailyRequests = parseInt(document.getElementById('daily-requests').value);
    const avgTokens = parseInt(document.getElementById('avg-tokens').value);
    const teamSize = parseInt(document.getElementById('team-size').value);
    const browserUse = document.getElementById('browser-use').checked;
    const multiStep = document.getElementById('multi-step').checked;
    const voiceTTS = document.getElementById('voice-tts').checked;
    const imageGen = document.getElementById('image-gen').checked;

    // Calculate hosting cost
    const hostingCost = HOSTING_PRICING[hostingType].price;

    // Calculate API cost
    const model = MODEL_PRICING[modelChoice];
    const monthlyRequests = dailyRequests * 30 * teamSize;
    const monthlyTokens = monthlyRequests * avgTokens;
    
    // Assume 70% input, 30% output ratio
    const inputTokens = monthlyTokens * 0.7;
    const outputTokens = monthlyTokens * 0.3;
    
    let apiCost = (inputTokens / 1000000 * model.input) + (outputTokens / 1000000 * model.output);
    
    // Apply multipliers for features
    let multiplier = 1;
    if (browserUse) multiplier *= FEATURE_MULTIPLIERS['browser-use'];
    if (multiStep) multiplier *= FEATURE_MULTIPLIERS['multi-step'];
    apiCost *= multiplier;

    // Calculate extras cost
    let extrasCost = 0;
    if (voiceTTS) extrasCost += EXTRAS_PRICING['voice-tts'].monthly * teamSize;
    if (imageGen) extrasCost += EXTRAS_PRICING['image-gen'].monthly * teamSize;

    // Total cost
    const totalCost = hostingCost + apiCost + extrasCost;

    // Update display
    updateDisplay({
        total: totalCost,
        hosting: hostingCost,
        api: apiCost,
        extras: extrasCost
    });

    // Update savings tip
    updateSavingsTip(modelChoice, dailyRequests, avgTokens, teamSize, browserUse, multiStep);
}

/**
 * Update the cost display
 */
function updateDisplay(costs) {
    document.getElementById('total-cost').textContent = `$${costs.total.toFixed(2)}`;
    document.getElementById('hosting-cost').textContent = `$${costs.hosting.toFixed(2)}`;
    document.getElementById('api-cost').textContent = `$${costs.api.toFixed(2)}`;
    document.getElementById('extras-cost').textContent = `$${costs.extras.toFixed(2)}`;
}

/**
 * Update the savings tip based on current selection
 */
function updateSavingsTip(currentModel, dailyRequests, avgTokens, teamSize, browserUse, multiStep) {
    const tipElement = document.getElementById('savings-tip');
    
    // Calculate current cost
    const currentPricing = MODEL_PRICING[currentModel];
    const monthlyRequests = dailyRequests * 30 * teamSize;
    const monthlyTokens = monthlyRequests * avgTokens;
    const inputTokens = monthlyTokens * 0.7;
    const outputTokens = monthlyTokens * 0.3;
    let currentCost = (inputTokens / 1000000 * currentPricing.input) + (outputTokens / 1000000 * currentPricing.output);
    
    let multiplier = 1;
    if (browserUse) multiplier *= FEATURE_MULTIPLIERS['browser-use'];
    if (multiStep) multiplier *= FEATURE_MULTIPLIERS['multi-step'];
    currentCost *= multiplier;

    // Find cheaper alternatives
    let bestSavings = 0;
    let bestAlternative = '';
    let tipText = '';

    // Compare with budget options
    if (currentModel !== 'gpt4o-mini') {
        const budgetPricing = MODEL_PRICING['gpt4o-mini'];
        let budgetCost = (inputTokens / 1000000 * budgetPricing.input) + (outputTokens / 1000000 * budgetPricing.output);
        budgetCost *= multiplier;
        const savings = currentCost - budgetCost;
        
        if (savings > bestSavings) {
            bestSavings = savings;
            bestAlternative = 'GPT-4o Mini';
        }
    }

    if (currentModel !== 'claude-haiku' && currentModel !== 'gpt4o-mini') {
        const haikuPricing = MODEL_PRICING['claude-haiku'];
        let haikuCost = (inputTokens / 1000000 * haikuPricing.input) + (outputTokens / 1000000 * haikuPricing.output);
        haikuCost *= multiplier;
        const savings = currentCost - haikuCost;
        
        if (savings > bestSavings) {
            bestSavings = savings;
            bestAlternative = 'Claude Haiku';
        }
    }

    // Generate tip
    if (bestSavings > 5) {
        const savingsPercent = Math.round((bestSavings / currentCost) * 100);
        tipText = `💡 <strong>Tip:</strong> Switch to ${bestAlternative} to save <strong>$${bestSavings.toFixed(0)}/month</strong> (${savingsPercent}% less)`;
    } else if (currentCost > 200) {
        tipText = `⚠️ <strong>Warning:</strong> Your API costs are high. Consider setting spending limits and reviewing your usage patterns.`;
    } else {
        tipText = `✅ <strong>Good choice!</strong> Your current model selection is cost-effective for your usage level.`;
    }

    tipElement.innerHTML = tipText;
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initCalculator);
