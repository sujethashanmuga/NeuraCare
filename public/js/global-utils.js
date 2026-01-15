// Global utility functions for NeuraCare
// Include country-config.js before this file

// Get current user's country
function getCurrentUserCountry() {
    const userData = localStorage.getItem('neuracare_user') || sessionStorage.getItem('neuracare_user');
    if (userData) {
        const user = JSON.parse(userData);
        return user.country || 'US';
    }
    return 'US';
}

// Format currency for display
function formatPrice(amount, countryCode = null) {
    const country = countryCode || getCurrentUserCountry();
    return formatCurrency(amount, country);
}

// Update all price elements on the page
function updateAllPrices() {
    const country = getCurrentUserCountry();
    const priceElements = document.querySelectorAll('[data-price]');
    
    priceElements.forEach(element => {
        const price = parseFloat(element.getAttribute('data-price'));
        if (!isNaN(price)) {
            element.textContent = formatPrice(price, country);
        }
    });
}

// Add currency symbol to input placeholders
function updateCurrencyPlaceholders() {
    const country = getCurrentUserCountry();
    const config = getCountryConfig(country);
    
    const currencyInputs = document.querySelectorAll('input[type="number"][data-currency]');
    currencyInputs.forEach(input => {
        const currentPlaceholder = input.getAttribute('placeholder') || '';
        if (config.currencyPosition === 'before') {
            input.placeholder = `${config.currencySymbol}${currentPlaceholder}`;
        } else {
            input.placeholder = `${currentPlaceholder}${config.currencySymbol}`;
        }
    });
}

// Display user's country in UI
function displayUserCountry() {
    const country = getCurrentUserCountry();
    const config = getCountryConfig(country);
    
    const countryElements = document.querySelectorAll('[data-country-display]');
    countryElements.forEach(element => {
        element.textContent = config.name;
    });
    
    const currencyElements = document.querySelectorAll('[data-currency-display]');
    currencyElements.forEach(element => {
        element.textContent = `${config.currencySymbol} (${config.currency})`;
    });
}

// Initialize country-specific settings
function initializeCountrySettings() {
    updateAllPrices();
    updateCurrencyPlaceholders();
    displayUserCountry();
}

// Convert weight for display based on user's country
function displayWeight(weightKg) {
    const country = getCurrentUserCountry();
    const units = getUnitsConfig(country);
    
    if (units.weight === 'lb') {
        const weightLb = convertWeight(weightKg, 'kg', 'lb');
        return `${Math.round(weightLb)} lb`;
    }
    return `${Math.round(weightKg)} kg`;
}

// Convert height for display based on user's country
function displayHeight(heightCm) {
    const country = getCurrentUserCountry();
    const units = getUnitsConfig(country);
    
    if (units.height === 'ft') {
        const heightFt = convertHeight(heightCm, 'cm', 'ft');
        const feet = Math.floor(heightFt);
        const inches = Math.round((heightFt - feet) * 12);
        return `${feet}'${inches}"`;
    }
    return `${Math.round(heightCm)} cm`;
}

// Update form labels based on user's country units
function updateFormUnits() {
    const country = getCurrentUserCountry();
    const units = getUnitsConfig(country);
    
    // Update weight labels
    const weightLabels = document.querySelectorAll('label[for="weight"], .weight-unit');
    weightLabels.forEach(label => {
        if (label.textContent.includes('kg') || label.textContent.includes('lb')) {
            label.textContent = label.textContent.replace(/kg|lb/gi, units.weight);
        }
    });
    
    // Update height labels
    const heightLabels = document.querySelectorAll('label[for="height"], .height-unit');
    heightLabels.forEach(label => {
        if (label.textContent.includes('cm') || label.textContent.includes('ft')) {
            label.textContent = label.textContent.replace(/cm|ft/gi, units.height);
        }
    });
}

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeCountrySettings();
    updateFormUnits();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getCurrentUserCountry,
        formatPrice,
        updateAllPrices,
        updateCurrencyPlaceholders,
        displayUserCountry,
        initializeCountrySettings,
        displayWeight,
        displayHeight,
        updateFormUnits
    };
}
