/* Задание 8: модальная форма обратной связи */
'use strict';

function initContactModal() {
    var modal = document.getElementById('contact-modal'),
        openBtn = document.getElementById('open-contact'),
        closeBtn = document.getElementById('close-contact'),
        form = document.getElementById('contact-form'),
        statusBox = document.getElementById('contact-status'),
        overlay = document.getElementById('contact-overlay'),
        fields = form ? form.querySelectorAll('input, textarea') : [],
        STORAGE_KEY = 'contactFormData',
        FORM_ENDPOINT = 'https://formcarry.com/s/YOUR_FORM_ID',
        i;

    if (!modal || !form) {
        return;
    }

    function saveFormData() {
        var data = {},
            field,
            j;

        for (j = 0; j < fields.length; j += 1) {
            field = fields[j];
            if (field.name) {
                data[field.name] = field.type === 'checkbox' ? field.checked : field.value;
            }
        }
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            /* ignore */
        }
    }

    function restoreFormData() {
        var raw = null,
            data,
            field,
            j;

        try {
            raw = window.localStorage.getItem(STORAGE_KEY);
        } catch (e) {
            return;
        }
        if (!raw) {
            return;
        }

        try {
            data = JSON.parse(raw);
        } catch (e) {
            return;
        }

        for (j = 0; j < fields.length; j += 1) {
            field = fields[j];
            if (!field.name || !(field.name in data)) {
                continue;
            }
            if (field.type === 'checkbox') {
                field.checked = Boolean(data[field.name]);
            } else {
                field.value = data[field.name];
            }
        }
    }

    function clearFormData() {
        try {
            window.localStorage.removeItem(STORAGE_KEY);
        } catch (e) {
            /* ignore */
        }
    }

    function showStatus(message, isError) {
        statusBox.textContent = message;
        statusBox.className = 'contact-status ' + (isError ? 'error' : 'success');
    }

    function openModal() {
        modal.hidden = false;
        document.body.classList.add('modal-open-body');
        restoreFormData();
        statusBox.textContent = '';
        statusBox.className = 'contact-status';

        if (window.location.hash !== '#contact') {
            window.history.pushState({ modal: 'contact' }, '', '#contact');
        }
    }

    function closeModal() {
        modal.hidden = true;
        document.body.classList.remove('modal-open-body');
        statusBox.textContent = '';
        statusBox.className = 'contact-status';

        if (window.location.hash === '#contact') {
            window.history.back();
        }
    }

    function handlePopState() {
        if (window.location.hash === '#contact') {
            modal.hidden = false;
            document.body.classList.add('modal-open-body');
            restoreFormData();
            statusBox.textContent = '';
            statusBox.className = 'contact-status';
        } else {
            modal.hidden = true;
            document.body.classList.remove('modal-open-body');
            statusBox.textContent = '';
            statusBox.className = 'contact-status';
        }
    }

    function onSubmit(event) {
        var formData = {},
            j,
            field,
            body;

        event.preventDefault();
        statusBox.textContent = 'Отправка...';
        statusBox.className = 'contact-status sending';

        for (j = 0; j < fields.length; j += 1) {
            field = fields[j];
            if (!field.name) {
                continue;
            }
            if (field.type === 'checkbox') {
                formData[field.name] = field.checked;
            } else {
                formData[field.name] = field.value;
            }
        }

        body = JSON.stringify(formData);

        fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: body
        })
            .then(function (response) {
                return response.json();
            })
            .then(function (result) {
                if (result && (result.code === 200 || result.status === 'success')) {
                    showStatus('Сообщение успешно отправлено!', false);
                    form.reset();
                    clearFormData();
                } else {
                    showStatus((result && result.message) || 'Ошибка отправки. Попробуйте ещё раз.', true);
                }
            })
            .catch(function () {
                showStatus('Ошибка сети. Проверьте подключение и попробуйте снова.', true);
            });
    }

    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);
    form.addEventListener('submit', onSubmit);

    for (i = 0; i < fields.length; i += 1) {
        fields[i].addEventListener('input', saveFormData);
        fields[i].addEventListener('change', saveFormData);
    }

    window.addEventListener('popstate', handlePopState);

    if (window.location.hash === '#contact') {
        handlePopState();
    }
}

document.addEventListener('DOMContentLoaded', initContactModal);
