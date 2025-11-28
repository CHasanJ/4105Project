/* -------------------------
   App Data & State
   ------------------------- */
let userData = { goal: null };
let mealItems = [
    { name: "Ramen", calories: 280, carbs: 50, protein: 10, fat: 5, weight: 200 },
    { name: "Meatballs", calories: 220, carbs: 5, protein: 20, fat: 12, weight: 150 },
    { name: "Green onions", calories: 50, carbs: 10, protein: 2, fat: 0, weight: 30 }
];
let mealHistory = [];
let aiFeedback = [];
let showCalories = true;
let showHistoryCalories = true;

/* -------------------------
   Screen Navigation
   ------------------------- */
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');

    // Show bottom nav only after onboarding is complete (home, snap, results, profile, history, gallery)
    const setupScreens = ['splash', 'onboard1', 'onboard2', 'onboard3'];
    const bottomNav = document.querySelector('.bottom-nav');
    if (setupScreens.includes(id)) {
        bottomNav.classList.remove('visible');
    } else {
        bottomNav.classList.add('visible');
    }

    if (id === 'onboard3') updateCalories();
    if (id === 'home') document.getElementById('userName').innerText = userData.name || 'User';
    if (id === 'snap') {
        // Reset detection input when showing snap screen
        document.querySelector('.detection-input').value = "Press Detect to analyze";
    }
    if (id === 'profile') {
        document.getElementById('profileName').innerText = userData.name || 'User';
        document.getElementById('profileGoal').innerText = userData.goal || 'N/A';
        document.getElementById('profileCalories').innerText = userData.calories || '—';
    }
    if (id === 'results') renderMeal();
    if (id === 'history') renderHistory();
}

/* -------------------------
   Onboarding Functions
   ------------------------- */
function selectGoal(el, goal) {
    document.querySelectorAll('.goal-option').forEach(opt => opt.classList.remove('selected'));
    el.classList.add('selected');
    userData.goal = goal;
}

function updateCalories() {
    let base = 2200;
    if (userData.goal === 'lose') base = 1800;
    if (userData.goal === 'gain') base = 2600;

    userData.calories = base;
    userData.name = document.getElementById('name').value;
    document.getElementById('calorieGoal').innerText = base + ' kcal/day';
}

/* -------------------------
   Meal Management
   ------------------------- */
function renderMeal() {
    const list = document.getElementById('foodList');
    list.innerHTML = '';

    let totalCalories = 0, totalCarbs = 0, totalProtein = 0, totalFat = 0;

    mealItems.forEach(item => {
        totalCalories += item.calories;
        totalCarbs += item.carbs;
        totalProtein += item.protein;
        totalFat += item.fat;

        const li = document.createElement('li');
        li.innerHTML = `<span>${item.name}</span><span>${showCalories ? item.calories + ' kcal' : item.weight + ' g'}</span>`;
        list.appendChild(li);
    });

    document.getElementById('totalCalories').innerText = totalCalories;
    document.getElementById('remainingCalories').innerText = (userData.calories || 0) - totalCalories;
    document.getElementById('macros').innerText = `C: ${totalCarbs}g • P: ${totalProtein}g • F: ${totalFat}g`;
}

function toggleUnits() {
    showCalories = !showCalories;
    renderMeal();
}

function renderHistory() {
    const container = document.getElementById('historyList');
    container.innerHTML = '';

    let totalToday = 0;

    mealHistory.forEach(meal => {
        let mealTotal = 0, mealCarbs = 0, mealProtein = 0, mealFat = 0;

        const mealDiv = document.createElement('div');
        mealDiv.className = 'history-widget';

        const header = document.createElement('div');
        header.innerHTML = `<strong>${meal.mealName}</strong> <small>${meal.time}</small>`;
        mealDiv.appendChild(header);

        const itemList = document.createElement('ul');
        meal.items.forEach(item => {
            mealTotal += item.calories;
            mealCarbs += item.carbs;
            mealProtein += item.protein;
            mealFat += item.fat;

            const li = document.createElement('li');
            li.innerHTML = `<span>${item.name}</span><span>${showHistoryCalories ? item.calories + ' kcal' : item.weight + ' g'}</span>`;
            itemList.appendChild(li);
        });
        mealDiv.appendChild(itemList);

        const summary = document.createElement('p');
        summary.innerText = `Total: ${mealTotal} kcal | C:${mealCarbs}g P:${mealProtein}g F:${mealFat}g`;
        mealDiv.appendChild(summary);

        container.appendChild(mealDiv);
        totalToday += mealTotal;
    });

    document.getElementById('dailyRemaining').innerText = `Daily remaining: ${(userData.calories || 0) - totalToday} kcal`;
}

function toggleHistoryUnits() {
    showHistoryCalories = !showHistoryCalories;
    renderHistory();
}

/* -------------------------
   Food Detection & Gallery
   ------------------------- */
// Simulated ML backend call for PoC - sends image info to web service and receives detection results
async function detectMeal() {
    // Show loading overlay
    document.getElementById('loadingOverlay').style.display = 'flex';
    
    try {
        // Add a small delay to make the loading feel more realistic
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const response = await fetch('/detect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageUrl: document.getElementById('snapImage').src })
        });
        
        const data = await response.json();
        
        // Update mealItems with data from backend
        mealItems = data.items;
        
        // Update detection input text to show detected ingredients
        document.querySelector('.detection-input').value = "Detected: " + data.items.map(i => i.name).join(', ');
        
        // Hide loading overlay
        document.getElementById('loadingOverlay').style.display = 'none';
        
        addMealAndShowResults();
    } catch (err) {
        console.error('Detection failed:', err);
        // Hide loading overlay on error
        document.getElementById('loadingOverlay').style.display = 'none';
        alert('Detection failed. Please try again.');
    }
}

function addMealAndShowResults() {
    document.getElementById('resultImage').src = document.getElementById('snapImage').src;
    showScreen('results');
    renderMeal();
}

function addToHistory() {
    const meal = {
        time: new Date().toLocaleTimeString(),
        mealName: 'Detected Meal',
        items: mealItems.map(i => ({ ...i })) // deep copy to preserve macros
    };

    mealHistory.push(meal);
    alert('Meal added to history!');
}

function selectGalleryImage(img) {
    document.getElementById('snapImage').src = img.src;
    document.querySelector('.detection-input').value = "Press Detect to analyze";
    showScreen('snap');
}

/* -------------------------
   Feedback System
   ------------------------- */
function showFeedback() {
    document.getElementById('feedbackPopup').style.display = 'block';
}

function closeFeedback() {
    document.getElementById('feedbackPopup').style.display = 'none';
}

function submitFeedback(rating) {
    aiFeedback.push(rating);
    alert('Thank you for your feedback!');
    closeFeedback();
}

/* -------------------------
   Manual Ingredient Stepper
   ------------------------- */
const stepFields = [
    { key: 'name', label: 'Ingredient Name', placeholder: 'e.g., Chicken Breast', type: 'text', helper: 'Enter ingredient name' },
    { key: 'calories', label: 'Calories', placeholder: 'kcal', type: 'number', helper: 'Enter calories (kcal)' },
    { key: 'carbs', label: 'Carbs (g)', placeholder: 'grams', type: 'number', helper: 'Enter carbs in grams' },
    { key: 'protein', label: 'Protein (g)', placeholder: 'grams', type: 'number', helper: 'Enter protein in grams' },
    { key: 'fat', label: 'Fat (g)', placeholder: 'grams', type: 'number', helper: 'Enter fat in grams' },
    { key: 'weight', label: 'Weight (g)', placeholder: 'grams', type: 'number', helper: 'Enter weight in grams' }
];

let stepperState = { step: 0, values: {} };

function openManualStepper() {
    stepperState = { step: 0, values: {} };
    document.getElementById('manualStepper').style.display = 'flex';
    updateStepperUI();
}

function closeManualStepper() {
    document.getElementById('manualStepper').style.display = 'none';
}

function updateStepperUI() {
    const s = stepperState.step;

    document.getElementById('stepperStepText').innerText = `Step ${s + 1} of ${stepFields.length}`;

    const field = stepFields[s];
    const input = document.getElementById('stepperInput');
    input.type = field.type === 'number' ? 'number' : 'text';
    input.placeholder = field.placeholder;
    input.value = (stepperState.values[field.key] !== undefined) ? stepperState.values[field.key] : '';
    document.getElementById('stepperHelper').innerText = field.helper;

    for (let i = 0; i < stepFields.length; i++) {
        const d = document.getElementById('dot' + i);
        if (i <= s) d.classList.add('active');
        else d.classList.remove('active');
    }

    document.getElementById('stepperBack').style.opacity = s === 0 ? '0.5' : '1';
    document.getElementById('stepperBack').disabled = s === 0;
    document.getElementById('stepperNext').innerText = s === stepFields.length - 1 ? 'Confirm' : 'Next';

    setTimeout(() => input.focus(), 50);
}

function stepperNext() {
    const s = stepperState.step;
    const field = stepFields[s];
    const input = document.getElementById('stepperInput');
    const valRaw = input.value;

    if (field.type === 'number') {
        const num = parseFloat(valRaw);
        if (isNaN(num) || num < 0) {
            alert('Please enter a valid number for ' + field.label);
            return;
        }
        stepperState.values[field.key] = Math.round(num * 100) / 100;
    } else {
        if (!valRaw || valRaw.trim().length === 0) {
            alert('Please enter ' + field.label);
            return;
        }
        stepperState.values[field.key] = valRaw.trim();
    }

    if (s < stepFields.length - 1) {
        stepperState.step++;
        updateStepperUI();
    } else {
        saveStepperIngredient();
    }
}

function stepperPrev() {
    if (stepperState.step === 0) return;
    stepperState.step--;
    updateStepperUI();
}

function saveStepperIngredient() {
    const v = stepperState.values;

    if (!v.name || v.name.length === 0 || isNaN(v.calories)) {
        alert('Missing required fields');
        return;
    }

    const newItem = {
        name: v.name,
        calories: Number(v.calories) || 0,
        carbs: Number(v.carbs) || 0,
        protein: Number(v.protein) || 0,
        fat: Number(v.fat) || 0,
        weight: Number(v.weight) || 0
    };

    mealItems.push(newItem);
    renderMeal();
    closeManualStepper();
    showScreen('results');
}

/* -------------------------
   Event Listeners
   ------------------------- */
document.addEventListener('keydown', function(e) {
    const overlay = document.getElementById('manualStepper');
    if (overlay.style.display === 'flex') {
        if (e.key === 'Enter') {
            e.preventDefault();
            stepperNext();
        }
        if (e.key === 'Escape') {
            closeManualStepper();
        }
    }
});

// Initialize dot elements
for (let i = 0; i < 6; i++) {
    // Dots are already in the markup
}