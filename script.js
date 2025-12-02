// State
let surveyOptions = [];
let responses = [];
let currentResponse = 0;
const TOTAL_RESPONDENTS = 5; // Simulate 5 classmates

// DOM
const introScreen = document.getElementById('intro-screen');
const designScreen = document.getElementById('design-screen');
const adminScreen = document.getElementById('admin-screen');
const resultsScreen = document.getElementById('results-screen');
const respNumEl = document.getElementById('resp-num');
const favSelect = document.getElementById('fav-select');
const suggestionInput = document.getElementById('suggestion');
const goodCountEl = document.getElementById('good-count');
const okayCountEl = document.getElementById('okay-count');
const badCountEl = document.getElementById('bad-count');
const favListEl = document.getElementById('fav-list');
const suggestionsListEl = document.getElementById('suggestions-list');
const autoRecEl = document.getElementById('auto-rec');
const successSound = document.getElementById('success-sound');

// Buttons
document.getElementById('start-btn').addEventListener('click', () => {
    introScreen.classList.add('hidden');
    designScreen.classList.remove('hidden');
});

document.getElementById('administer-btn').addEventListener('click', () => {
    const q1Input = document.getElementById('q1').value.trim();
    if (!q1Input) {
        alert("Please enter lunch options for question 1!");
        return;
    }
    
    // Parse options
    surveyOptions = q1Input.split(',').map(opt => opt.trim()).filter(opt => opt);
    if (surveyOptions.length < 2) {
        alert("Please enter at least 2 lunch options (separated by commas)!");
        return;
    }
    
    // Reset responses
    responses = [];
    currentResponse = 0;
    
    designScreen.classList.add('hidden');
    adminScreen.classList.remove('hidden');
    loadRespondent();
    playSound();
});

function loadRespondent() {
    if (currentResponse >= TOTAL_RESPONDENTS) {
        showResults();
        return;
    }
    
    respNumEl.textContent = currentResponse + 1;
    
    // Load favorite food options
    favSelect.innerHTML = '';
    surveyOptions.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt;
        option.textContent = opt;
        favSelect.appendChild(option);
    });
    
    // Clear inputs
    suggestionInput.value = '';
    document.querySelectorAll('.rating').forEach(btn => {
        btn.classList.remove('selected');
    });
}

document.querySelectorAll('.rating').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.rating').forEach(b => b.classList.remove('selected'));
        this.classList.add('selected');
    });
});

document.getElementById('submit-resp').addEventListener('click', () => {
    const selectedFav = favSelect.value;
    const selectedRating = document.querySelector('.rating.selected')?.dataset.value;
    const suggestion = suggestionInput.value.trim();
    
    if (!selectedFav || !selectedRating) {
        alert("Please answer all questions!");
        return;
    }
    
    responses.push({
        favorite: selectedFav,
        rating: selectedRating,
        suggestion: suggestion || "No suggestion"
    });
    
    currentResponse++;
    loadRespondent();
});

document.getElementById('finish-early').addEventListener('click', () => {
    if (responses.length === 0) {
        alert("Please collect at least one response!");
        return;
    }
    showResults();
});

function showResults() {
    adminScreen.classList.add('hidden');
    resultsScreen.classList.remove('hidden');
    
    // Analyze data
    const favCount = {};
    let good = 0, okay = 0, bad = 0;
    const suggestions = [];
    
    responses.forEach(resp => {
        favCount[resp.favorite] = (favCount[resp.favorite] || 0) + 1;
        if (resp.rating === 'Good') good++;
        else if (resp.rating === 'Okay') okay++;
        else bad++;
        if (resp.suggestion && resp.suggestion !== "No suggestion") {
            suggestions.push(resp.suggestion);
        }
    });
    
    // Top favorite
    const sortedFavs = Object.entries(favCount).sort((a, b) => b[1] - a[1]);
    favListEl.innerHTML = '';
    sortedFavs.forEach(([food, count]) => {
        const li = document.createElement('li');
        li.textContent = `${food} (${count} votes)`;
        favListEl.appendChild(li);
    });
    
    // Ratings
    goodCountEl.textContent = good;
    okayCountEl.textContent = okay;
    badCountEl.textContent = bad;
    
    // Suggestions
    suggestionsListEl.innerHTML = '';
    if (suggestions.length > 0) {
        // Count suggestion frequency
        const suggestionCount = {};
        suggestions.forEach(s => {
            suggestionCount[s] = (suggestionCount[s] || 0) + 1;
        });
        const topSuggestion = Object.entries(suggestionCount)
            .sort((a, b) => b[1] - a[1])[0][0];
        autoRecEl.innerHTML = `Based on the data, we should add <strong>${topSuggestion}</strong> to the menu!`;
        
        // Show all suggestions
        suggestions.forEach(s => {
            const li = document.createElement('li');
            li.textContent = s;
            suggestionsListEl.appendChild(li);
        });
    } else {
        autoRecEl.textContent = "No new food suggestions were given.";
        suggestionsListEl.innerHTML = '<li>None</li>';
    }
    
    playSound();
}

document.getElementById('download-btn').addEventListener('click', () => {
    let csv = 'Favorite Food,Rating,Suggestion\n';
    responses.forEach(r => {
        csv += `"${r.favorite}","${r.rating}","${r.suggestion}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lunch_survey_results.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    playSound();
});

document.getElementById('new-survey').addEventListener('click', () => {
    resultsScreen.classList.add('hidden');
    introScreen.classList.remove('hidden');
    responses = [];
    currentResponse = 0;
});

function playSound() {
    successSound.currentTime = 0;
    successSound.play().catch(e => console.log("Audio play failed:", e));
}