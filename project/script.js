/* Проект: меню, выпадающее меню, форма обратной связи */
'use strict';

function initProject() {
    var navToggle = document.getElementById('nav-toggle'),
        navList = document.getElementById('nav-list'),
        dropdownToggles = document.querySelectorAll('.dropdown-toggle'),
        form = document.getElementById('project-form'),
        statusBox = document.getElementById('form-status'),
        submitBtn = document.getElementById('form-submit'),
        FORM_ENDPOINT = 'https://formcarry.com/s/YOUR_FORM_ID',
        i;

    if (navToggle && navList) {
        navToggle.addEventListener('click', function () {
            var isOpen = navList.classList.toggle('open');
            navToggle.classList.toggle('open', isOpen);
            navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    for (i = 0; i < dropdownToggles.length; i += 1) {
        dropdownToggles[i].addEventListener('click', function (event) {
            var parent = event.currentTarget.parentNode,
                menu = parent ? parent.querySelector('.dropdown-menu') : null;

            if (menu) {
                menu.classList.toggle('open');
            }
        });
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
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(object)
        })
            .then(function (response) {
                return response.json();
            })
            .then(function (result) {
                if (result && (result.code === 200 || result.status === 'success')) {
                    statusBox.textContent = 'Заявка успешно отправлена!';
                    statusBox.className = 'form-status success';
                    form.reset();
                } else {
                    statusBox.textContent = 'Ошибка отправки. Попробуйте ещё раз.';
                    statusBox.className = 'form-status error';
                }
            })
            .catch(function () {
                statusBox.textContent = 'Ошибка сети. Попробуйте ещё раз.';
                statusBox.className = 'form-status error';
            })
            .then(function () {
                submitBtn.disabled = false;
            });
    });
}

document.addEventListener('DOMContentLoaded', initProject);
