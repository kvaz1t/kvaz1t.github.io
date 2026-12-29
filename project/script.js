/* Проект: меню, выпадающее меню, форма обратной связи */
'use strict';

function initProject() {
    var navToggle = document.getElementById('nav-toggle'),
        navList = document.getElementById('nav-list'),
        dropdownToggles = document.querySelectorAll('.dropdown-toggle'),
        form = document.getElementById('project-form'),
        statusBox = document.getElementById('form-status'),
        submitBtn = document.getElementById('form-submit'),
        FORM_ENDPOINT = 'https://formcarry.com/s/Mi0BR1UaumP',
        i;

    
    //1) Ввод новой версии файла тут
    
    }

    if (!form) {
        return;
    }

    form.addEventListener('submit', function (event) {
        var data = new FormData(form),
            object = {},
            key;

        event.preventDefault();
        statusBox.textContent = 'Отправка...';
        statusBox.className = 'form-status sending';
        submitBtn.disabled = true;

        data.forEach(function (value, name) {
            object[name] = value;
        });

        fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
       // Ввод новой версии файла тут 
            .then(function () {
                submitBtn.disabled = false;
            });
    });
}

document.addEventListener('DOMContentLoaded', initProject);
