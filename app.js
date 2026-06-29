// 1. Service Worker registrieren (für PWA / Offline-Modus)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then(reg => {
            console.log('Service Worker registriert', reg);
        }).catch(err => {
            console.warn('Service Worker Fehler', err);
        });
    });
}

// 2. Standard-Datum auf heute setzen
document.getElementById('date').valueAsDate = new Date();

// 3. Daten aus LocalStorage laden
let trackerData = JSON.parse(localStorage.getItem('bodyData')) || [];
let myChart = null;

// 4. Formular-Event (Speichern)
document.getElementById('trackerForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const entry = {
        date: document.getElementById('date').value,
        weight: parseFloat(document.getElementById('weight').value),
        waist: parseFloat(document.getElementById('waist').value) || null,
        hip: parseFloat(document.getElementById('hip').value) || null
    };

    // Prüfen, ob an dem Tag schon ein Eintrag existiert und ggf. überschreiben
    const existingIndex = trackerData.findIndex(item => item.date === entry.date);
    if (existingIndex !== -1) {
        trackerData[existingIndex] = entry;
    } else {
        trackerData.push(entry);
    }

    // Nach Datum sortieren und speichern
    trackerData.sort((a, b) => new Date(a.date) - new Date(b.date));
    localStorage.setItem('bodyData', JSON.stringify(trackerData));

    updateChart();
    alert('Daten gespeichert!');
});

// 5. Diagramm initialisieren/aktualisieren
function updateChart() {
    const ctx = document.getElementById('myChart').getContext('2d');
    
    const dates = trackerData.map(item => item.date);
    const weights = trackerData.map(item => item.weight);
    const waists = trackerData.map(item => item.waist);
    const hips = trackerData.map(item => item.hip);

    if (myChart) {
        myChart.destroy(); // Altes Diagramm zerstören
    }

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                { label: 'Gewicht (kg)', data: weights, borderColor: '#FFD700', backgroundColor: '#FFD700', tension: 0.1 },
                { label: 'Bauchumfang (cm)', data: waists, borderColor: '#2196F3', backgroundColor: '#2196F3', tension: 0.1 },
                { label: 'Hüftumfang (cm)', data: hips, borderColor: '#FF9800', backgroundColor: '#FF9800', tension: 0.1 }
            ]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: false } }
        }
    });
}

// 6. Daten löschen
function clearData() {
    if(confirm('Möchtest du wirklich alle lokal gespeicherten Daten löschen?')) {
        localStorage.removeItem('bodyData');
        trackerData = [];
        updateChart();
    }
}

// Diagramm beim ersten Laden aufbauen
updateChart();