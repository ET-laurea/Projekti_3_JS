$(function () {
    // Local storage tietojen tallentamiseen
    let foodLog = JSON.parse(localStorage.getItem('foodLog')) || [];
    
    // Peruselementit
    const $foodForm = $('#foodForm');
    const $daySelect = $('#daySelect');
    const $foodType = $('#foodType');
    const $weight = $('#weight');
    const $calories = $('#calories');
    const $proteins = $('#proteins');
    const $fats = $('#fats');
    const $carbs = $('#carbs');
    const $daysContainer = $('#daysContainer');
    const $clearWeekButton = $('#clearWeekBtn');
    const $foodTypeError = $('#foodTypeError');
    const $weightError = $('#weightError');

    // Uudet elementit html-tiedostosta
    const $statusMessage = $('#statusMessage');
    const $weeklyCaloriesText = $('#weeklyCaloriesText');
    const $proteinBar = $('#proteinBar');
    const $carbsBar = $('#carbsBar');
    const $fatsBar = $('#fatsBar');
    const $filterDay = $('#filterDay');
    
    // Viikonpäivät
    const weekDays = ["Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai", "Sunnuntai"];


    // Osa 1: alkuperäiset toiminnot

    // Estetään negatiiviset arvot
    // Tarkastetaan syötettyjen arvojen kelpoisuus
    // Lomakkeen lähetys
    // Yksittäisen ruoka-annoksen poistaminen
    // Koko viikon tyhjentäminen
    // Tallennetaan tiedot local storageen ja päivitetään näkymä
    // Ruokapäiväkirjan taulukoiden luonti
    





    // ====================================================================
    // Osa 2: Uudet toiminnot
    // (Ilmoituspalkki, viikon yhteenveto & makropalkit sekä päiväsuodatin)
    // ====================================================================

    // Ilmoituspalkin hallinta: statusMessage
   let statusTimeout;
    function showStatus(message, type = 'success') {
        clearTimeout(statusTimeout);
        $statusMessage
            .removeClass('alert-success alert-danger alert-warning')
            .addClass(`alert-${type}`)
            .text(message)
            .stop(true, true)
            .fadeIn(200);

        statusTimeout = setTimeout(() => {
            $statusMessage.fadeOut(400);
        }, 3000);
    }

    // Viikon yhteenveto: makropalkit
    function updateSummary() {
        const totals = foodLog.reduce((acc, item) => ({
            calories: acc.calories + item.calories,
            proteins: acc.proteins + item.proteins,
            carbs: acc.carbs + item.carbs,
            fats: acc.fats + item.fats
        }), { calories: 0, proteins: 0, carbs: 0, fats: 0 });

        $weeklyCaloriesText.text(`Yhteensä: ${totals.calories} kcal`);

        const totalMacros = totals.proteins + totals.carbs + totals.fats;

        if (totalMacros === 0) {
            $proteinBar.css('width', '0%').text('P: 0%');
            $carbsBar.css('width', '0%').text('HH: 0%');
            $fatsBar.css('width', '0%').text('R: 0%');
            return;
        }

        const pPct = Math.round((totals.proteins / totalMacros) * 100);
        const cPct = Math.round((totals.carbs / totalMacros) * 100);
        const fPct = Math.max(0, 100 - pPct - cPct);

        $proteinBar.css('width', `${pPct}%`).text(`P: ${pPct}%`);
        $carbsBar.css('width', `${cPct}%`).text(`HH: ${cPct}%`);
        $fatsBar.css('width', `${fPct}%`).text(`R: ${fPct}%`);
    }

    // 3. Päiväsuodatin (#filterDay)
    function getFilteredDays() {
        const selectedFilter = $filterDay.val();
        return selectedFilter === 'ALL' ? weekDays : [selectedFilter];
    }

    $filterDay.on('change', function () {
        render();
    });

    render(); // Alustava renderöinti sivun latautuessa

});