$(function () {

    // Local storage tietojen tallentamiseen
    let foodLog = JSON.parse(localStorage.getItem('foodLog')) || [];

    // Alkuperäiset elementit
    const $foodForm = $('#foodForm');
    const $daySelect = $('#daySelect');
    const $foodType = $('#foodType');
    const $weight = $('#weight');
    const $calories = $('#calories');
    const $proteins = $('#proteins');
    const $fats = $('#fats');
    const $carbs = $('#carbs');
    const $daysContainer = $('#daysContainer');
    const $clearWeekBtn = $('#clearWeekBtn');

    const weekDays = ["Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai", "Sunnuntai"];

    // OSA 1: ALKUPERÄISEN HTML-POHJAN TOIMINNOT
    
    // Estetään negatiiviset arvot numerokentissä
    $('#weight, #calories, #proteins, #fats, #carbs').attr('min', '0').on('input', function () {
        const val = $(this).val();
        if (val !== '' && Number(val) < 0) {
            $(this).val(0);
        }
    });

    // Tarkastetaan syötettyjen arvojen kelvollisuus
    function validateInput() {
        let isValid = true;

        $foodType.removeClass('invalid');
        $weight.removeClass('invalid');
        $('#foodTypeError, #weightError').text('');

        if ($foodType.val().trim().length < 2) {
            $foodType.addClass('invalid');
            $('#foodTypeError').text('Anna nimi (väh. 2 merkkiä).');
            isValid = false;
        }

        if (!$weight.val() || Number($weight.val()) <= 0) {
            $weight.addClass('invalid');
            $('#weightError').text('Syötä kelvollinen paino.');
            isValid = false;
        }

        return isValid;
    }

    // Lomakkeen lähetys
    $foodForm.on('submit', function (e) {
        e.preventDefault();

        if (!validateInput()) return;

        const newEntry = {
            id: Date.now(),
            day: $daySelect.val(),
            name: $foodType.val().trim(),
            weight: Math.max(0, Number($weight.val()) || 0),
            calories: Math.max(0, Number($calories.val()) || 0),
            proteins: Math.max(0, Number($proteins.val()) || 0),
            fats: Math.max(0, Number($fats.val()) || 0),
            carbs: Math.max(0, Number($carbs.val()) || 0)
        };

        foodLog.push(newEntry);
        saveAndRender();
        $foodForm[0].reset();

        // Kutsutaan uuden osan ilmoituspalkkia
        showStatus(`Lisättiin "${newEntry.name}" (${newEntry.day}).`, 'success');
    });

    // Yksittäisen ruoka-annoksen poistaminen
    $daysContainer.on('click', '.delete-btn', function () {
        const idToDelete = Number($(this).data('id'));
        foodLog = foodLog.filter(item => item.id !== idToDelete);
        saveAndRender();

        // Kutsutaan uuden osan ilmoituspalkkia
        showStatus('Ruoka-aines poistettu.', 'warning');
    });

    // Koko viikon tyhjentäminen
    $clearWeekBtn.on('click', function () {
        if (confirm('Haluatko varmasti poistaa kaikkien päivien kirjaukset?')) {
            foodLog = [];
            saveAndRender();

            // Kutsutaan uuden osan ilmoituspalkkia
            showStatus('Koko viikon kirjaukset tyhjennetty.', 'danger');
        }
    });

    // Tallennetaan tiedot local storageen ja päivitetään näkymä
    function saveAndRender() {
        localStorage.setItem('foodLog', JSON.stringify(foodLog));
        render();
    }

    // Ruokapäiväkirjan taulukoiden luonti
    function render() {
        $daysContainer.empty();

        // Haetaan uuden osan suodattimen valinta ('ALL' tai yksittäinen päivä)
        const daysToRender = getFilteredDays();

        daysToRender.forEach(day => {
            const dayEntries = foodLog.filter(item => item.day === day);
            if (dayEntries.length === 0) return;

            const totals = dayEntries.reduce((acc, curr) => ({
                weight: acc.weight + curr.weight,
                calories: acc.calories + curr.calories,
                proteins: acc.proteins + curr.proteins,
                fats: acc.fats + curr.fats,
                carbs: acc.carbs + curr.carbs
            }), { weight: 0, calories: 0, proteins: 0, fats: 0, carbs: 0 });

            const rowsHtml = dayEntries.map(item => `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.weight} g</td>
                    <td>${item.calories} kcal</td>
                    <td>${item.proteins} g</td>
                    <td>${item.fats} g</td>
                    <td>${item.carbs} g</td>
                    <td><button class="delete-btn" data-id="${item.id}">Poista</button></td>
                </tr>
            `).join('');

            const $dayCard = $(`
                <div class="day-card">
                    <h3>${day}</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Ruoka-aines</th>
                                <th>Paino</th>
                                <th>Kalorit</th>
                                <th>Proteiini</th>
                                <th>Rasva</th>
                                <th>Hiilihydraatti</th>
                                <th>Toiminto</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th>Yhteensä</th>
                                <th>${totals.weight} g</th>
                                <th>${totals.calories} kcal</th>
                                <th>${totals.proteins} g</th>
                                <th>${totals.fats} g</th>
                                <th>${totals.carbs} g</th>
                                <th></th>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            `);

            $daysContainer.append($dayCard);
        });

        // Päivitetään uuden osan makroyhteenveto aina kun näkymä piirretään
        updateSummary();
    }


    // =========================================================================
    // OSA 2: UUSIEN HTML-LISÄYSTEN TOIMINNOT
    // (Ilmoituspalkki, viikon yhteenveto & makropalkit sekä päiväsuodatin)
    // =========================================================================

    // Uudet elementit
    const $statusMessage = $('#statusMessage');
    const $weeklyCaloriesText = $('#weeklyCaloriesText');
    const $proteinBar = $('#proteinBar');
    const $carbsBar = $('#carbsBar');
    const $fatsBar = $('#fatsBar');
    const $filterDay = $('#filterDay');

    // 1. Ilmoituspalkin hallinta (#statusMessage)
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

    // 2. Viikon yhteenveto ja makropalkit (#weeklyCaloriesText, #proteinBar, #carbsBar, #fatsBar)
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


    // =========================================================================
    // SOVELLUKSEN KÄYNNISTYS
    // =========================================================================
    render();
});