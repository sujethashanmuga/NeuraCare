// Country-specific configurations
const COUNTRY_CONFIG = {
    US: {
        name: 'United States',
        currency: 'USD',
        currencySymbol: '$',
        currencyPosition: 'before',
        units: {
            weight: 'lb',
            height: 'ft',
            temperature: 'fahrenheit'
        },
        dateFormat: 'MM/DD/YYYY',
        localFoods: [
            'Apple', 'Banana', 'Orange', 'Strawberry', 'Blueberry',
            'Chicken Breast', 'Ground Beef', 'Salmon', 'Tuna',
            'Broccoli', 'Spinach', 'Potato', 'Sweet Potato',
            'Rice', 'Pasta', 'Bread', 'Oatmeal',
            'Milk', 'Cheese', 'Yogurt', 'Eggs',
            'Almonds', 'Peanut Butter', 'Avocado', 'Olive Oil'
        ],
        popularDishes: [
            'Grilled Chicken Salad', 'Turkey Sandwich', 'Spaghetti Bolognese',
            'Caesar Salad', 'Hamburger', 'Pizza', 'Tacos', 'Stir Fry'
        ]
    },
    IN: {
        name: 'India',
        currency: 'INR',
        currencySymbol: '₹',
        currencyPosition: 'before',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'DD/MM/YYYY',
        localFoods: [
            'Apple', 'Banana', 'Mango', 'Guava', 'Papaya',
            'Chicken Curry', 'Lentils (Dal)', 'Chickpeas (Chana)',
            'Basmati Rice', 'Roti', 'Naan', 'Paratha',
            'Spinach (Palak)', 'Potato (Aloo)', 'Onion', 'Tomato',
            'Curd (Yogurt)', 'Paneer', 'Ghee', 'Turmeric',
            'Lentils', 'Chickpea Flour', 'Coconut', 'Almonds'
        ],
        popularDishes: [
            'Dal Rice', 'Chicken Curry', 'Vegetable Biryani', 'Palak Paneer',
            'Aloo Paratha', 'Samosa', 'Idli', 'Dosa', 'Upma', 'Khichdi'
        ]
    },
    GB: {
        name: 'United Kingdom',
        currency: 'GBP',
        currencySymbol: '£',
        currencyPosition: 'before',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'DD/MM/YYYY',
        localFoods: [
            'Apple', 'Banana', 'Orange', 'Strawberry', 'Raspberry',
            'Chicken', 'Beef', 'Salmon', 'Cod', 'Haddock',
            'Potato', 'Carrot', 'Peas', 'Cabbage', 'Broccoli',
            'Bread', 'Pasta', 'Rice', 'Oats',
            'Milk', 'Cheese (Cheddar)', 'Yogurt', 'Eggs',
            'Butter', 'Beans', 'Tomatoes', 'Onions'
        ],
        popularDishes: [
            'Fish and Chips', 'Roast Beef', 'Shepherd\'s Pie', 'Full English Breakfast',
            'Chicken Tikka Masala', 'Bangers and Mash', 'Ploughman\'s Lunch'
        ]
    },
    CA: {
        name: 'Canada',
        currency: 'CAD',
        currencySymbol: '$',
        currencyPosition: 'before',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'DD/MM/YYYY',
        localFoods: [
            'Apple', 'Blueberry', 'Strawberry', 'Maple Syrup',
            'Salmon', 'Atlantic Cod', 'Turkey', 'Bison',
            'Potato', 'Corn', 'Tomatoes', 'Lettuce',
            'Maple Syrup', 'Poutine', 'Butter Tarts', 'Nanaimo Bars'
        ],
        popularDishes: [
            'Poutine', 'Butter Tart', 'Nanaimo Bar', 'Tourtière',
            'Peameal Bacon', 'Montreal Smoked Meat', 'Atlantic Lobster'
        ]
    },
    AU: {
        name: 'Australia',
        currency: 'AUD',
        currencySymbol: '$',
        currencyPosition: 'before',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'DD/MM/YYYY',
        localFoods: [
            'Apple', 'Banana', 'Mango', 'Pineapple', 'Kiwi',
            'Lamb', 'Beef', 'Chicken', 'Barramundi', 'Tuna',
            'Avocado', 'Macadamia Nuts', 'Eucalyptus Honey',
            'Vegemite', 'Pavlova', 'Lamington'
        ],
        popularDishes: [
            'Meat Pie', 'Barbie (BBQ)', 'Pavlova', 'Lamington',
            'Sausage Sizzle', 'Fish and Chips', 'Barramundi'
        ]
    },
    DE: {
        name: 'Germany',
        currency: 'EUR',
        currencySymbol: '€',
        currencyPosition: 'after',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'DD.MM.YYYY',
        localFoods: [
            'Apple', 'Banana', 'Grapes', 'Strawberry', 'Cherry',
            'Pork', 'Beef', 'Chicken', 'Sausage (Wurst)', 'Fish',
            'Potato', 'Sauerkraut', 'Cabbage', 'Carrot', 'Onion',
            'Bread (Brot)', 'Pretzel (Brezel)', 'Cheese', 'Beer'
        ],
        popularDishes: [
            'Bratwurst', 'Sauerbraten', 'Schnitzel', 'Pretzel',
            'Sauerkraut', 'German Potato Salad', 'Black Forest Cake'
        ]
    },
    FR: {
        name: 'France',
        currency: 'EUR',
        currencySymbol: '€',
        currencyPosition: 'after',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'DD/MM/YYYY',
        localFoods: [
            'Apple', 'Grape', 'Strawberry', 'Raspberry', 'Orange',
            'Cheese (Camembert, Brie)', 'Baguette', 'Croissant',
            'Wine', 'Foie Gras', 'Escargot', 'Coq au Vin',
            'Ratatouille', 'Crème Brûlée', 'Macaron'
        ],
        popularDishes: [
            'Croissant', 'Baguette Sandwich', 'Ratatouille', 'Coq au Vin',
            'French Onion Soup', 'Crêpes', 'Macarons', 'Cheese Platter'
        ]
    },
    JP: {
        name: 'Japan',
        currency: 'JPY',
        currencySymbol: '¥',
        currencyPosition: 'before',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'YYYY/MM/DD',
        localFoods: [
            'Apple', 'Mandarin Orange', 'Persimmon', 'Melon', 'Strawberry',
            'Rice', 'Soy Sauce', 'Miso', 'Tofu', 'Seaweed',
            'Fish (Salmon, Tuna)', 'Sushi', 'Ramen', 'Udon', 'Soba',
            'Green Tea', 'Wasabi', 'Ginger', 'Daikon'
        ],
        popularDishes: [
            'Sushi', 'Ramen', 'Tempura', 'Yakitori', 'Miso Soup',
            'Udon', 'Soba', 'Tonkatsu', 'Okonomiyaki'
        ]
    },
    CN: {
        name: 'China',
        currency: 'CNY',
        currencySymbol: '¥',
        currencyPosition: 'before',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'YYYY/MM/DD',
        localFoods: [
            'Apple', 'Pear', 'Peach', 'Lychee', 'Dragon Fruit',
            'Rice', 'Noodles', 'Dumplings', 'Spring Rolls',
            'Pork', 'Chicken', 'Beef', 'Fish', 'Tofu',
            'Bok Choy', 'Chinese Cabbage', 'Ginger', 'Garlic',
            'Soy Sauce', 'Oyster Sauce', 'Sesame Oil'
        ],
        popularDishes: [
            'Fried Rice', 'Sweet and Sour Pork', 'Kung Pao Chicken',
            'Dumplings', 'Hot Pot', 'Mapo Tofu', 'Peking Duck'
        ]
    },
    BR: {
        name: 'Brazil',
        currency: 'BRL',
        currencySymbol: 'R$',
        currencyPosition: 'before',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'DD/MM/YYYY',
        localFoods: [
            'Apple', 'Banana', 'Orange', 'Mango', 'Papaya',
            'Passion Fruit', 'Acai Berry', 'Guava',
            'Beef', 'Chicken', 'Pork', 'Fish',
            'Black Beans', 'Rice', 'Manioc', 'Sweet Potato',
            'Coffee', 'Guarana', 'Coconut'
        ],
        popularDishes: [
            'Feijoada', 'Churrasco (BBQ)', 'Moqueca', 'Açaí Bowl',
            'Pão de Queijo', 'Brigadeiro', 'Coxinha'
        ]
    },
    MX: {
        name: 'Mexico',
        currency: 'MXN',
        currencySymbol: '$',
        currencyPosition: 'before',
        units: {
            weight: 'kg',
            height: 'cm',
            temperature: 'celsius'
        },
        dateFormat: 'DD/MM/YYYY',
        localFoods: [
            'Apple', 'Banana', 'Orange', 'Mango', 'Papaya',
            'Avocado', 'Lime', 'Tomato', 'Chili Pepper',
            'Corn', 'Beans', 'Rice', 'Tortilla',
            'Chicken', 'Beef', 'Pork', 'Fish',
            'Cilantro', 'Onion', 'Garlic', 'Cumin'
        ],
        popularDishes: [
            'Tacos', 'Burritos', 'Enchiladas', 'Quesadilla',
            'Guacamole', 'Salsa', 'Chiles Rellenos', 'Pozole'
        ]
    }
};

// Default configuration for countries not specifically listed
const DEFAULT_CONFIG = {
    name: 'International',
    currency: 'USD',
    currencySymbol: '$',
    currencyPosition: 'before',
    units: {
        weight: 'kg',
        height: 'cm',
        temperature: 'celsius'
    },
    dateFormat: 'DD/MM/YYYY',
    localFoods: [
        'Apple', 'Banana', 'Orange', 'Strawberry', 'Grape',
        'Chicken', 'Beef', 'Fish', 'Eggs',
        'Rice', 'Pasta', 'Bread', 'Potato',
        'Milk', 'Cheese', 'Yogurt', 'Butter',
        'Lettuce', 'Tomato', 'Onion', 'Carrot'
    ],
    popularDishes: [
        'Grilled Chicken', 'Vegetable Salad', 'Pasta Dish',
        'Rice Bowl', 'Sandwich', 'Soup', 'Stir Fry'
    ]
};

// Get country configuration
function getCountryConfig(countryCode) {
    return COUNTRY_CONFIG[countryCode] || DEFAULT_CONFIG;
}

// Format currency based on country
function formatCurrency(amount, countryCode) {
    const config = getCountryConfig(countryCode);
    const formattedAmount = amount.toFixed(2);
    
    if (config.currencyPosition === 'before') {
        return `${config.currencySymbol}${formattedAmount}`;
    } else {
        return `${formattedAmount}${config.currencySymbol}`;
    }
}

// Get local foods for diet recommendations
function getLocalFoods(countryCode) {
    const config = getCountryConfig(countryCode);
    return config.localFoods;
}

// Get popular dishes for meal plans
function getPopularDishes(countryCode) {
    const config = getCountryConfig(countryCode);
    return config.popularDishes;
}

// Get units configuration
function getUnitsConfig(countryCode) {
    const config = getCountryConfig(countryCode);
    return config.units;
}

// Get date format
function getDateFormat(countryCode) {
    const config = getCountryConfig(countryCode);
    return config.dateFormat;
}

// Convert weight between units
function convertWeight(weight, fromUnit, toUnit) {
    if (fromUnit === toUnit) return weight;
    
    // Convert to kg first, then to target unit
    const inKg = fromUnit === 'lb' ? weight * 0.453592 : weight;
    return toUnit === 'lb' ? inKg / 0.453592 : inKg;
}

// Convert height between units
function convertHeight(height, fromUnit, toUnit) {
    if (fromUnit === toUnit) return height;
    
    // Convert to cm first, then to target unit
    const inCm = fromUnit === 'ft' ? height * 30.48 : height;
    return toUnit === 'ft' ? inCm / 30.48 : inCm;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getCountryConfig,
        formatCurrency,
        getLocalFoods,
        getPopularDishes,
        getUnitsConfig,
        getDateFormat,
        convertWeight,
        convertHeight,
        COUNTRY_CONFIG,
        DEFAULT_CONFIG
    };
}
