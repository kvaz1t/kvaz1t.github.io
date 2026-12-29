/* Меню и контактная форма Drupal-coder */
'use strict';
document.addEventListener('DOMContentLoaded', function () {
    const nav = document.getElementById('nav-list');
    const toggle = document.getElementById('nav-toggle');
    const dropdown = document.querySelector('.dropdown-toggle');
    const menu = document.querySelector('.dropdown-menu');
    const endpoint = 'https://formcarry.com/s/Mi0BR1UaumP';

    function setMenu(open) {
        menu.classList.toggle('open', open);
        dropdown.setAttribute('aria-expanded', String(open));
    }
    function closeNav() {
        nav.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Открыть меню');
        setMenu(false);
    }
    toggle.addEventListener('click', function () {
        const open = nav.classList.toggle('open');
        toggle.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
        if (!open) setMenu(false);
    });
    dropdown.addEventListener('click', function () {
        setMenu(!menu.classList.contains('open'));
    });
    const dropdownParent = dropdown.parentElement;
    const desktop = window.matchMedia('(min-width: 900px)');
    dropdownParent.addEventListener('mouseenter', function () {
        if (desktop.matches) setMenu(true);
    });
    dropdownParent.addEventListener('mouseleave', function () {
        if (desktop.matches && !dropdownParent.contains(document.activeElement)) setMenu(false);
    });
    document.addEventListener('click', function (event) {
        if (!dropdownParent.contains(event.target)) setMenu(false);
        if (!nav.contains(event.target) && !toggle.contains(event.target)) closeNav();
    });
    nav.addEventListener('click', function (event) {
        if (event.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeNav();
    });
    desktop.addEventListener('change', closeNav);

    async function send(data) {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Request failed');
        const result = await response.json();
        if (result.code && Number(result.code) >= 400) throw new Error('Request failed');
        return result;
    }
    const form = document.getElementById('project-form');
    const status = document.getElementById('form-status');
    const submit = document.getElementById('form-submit');
    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        if (!form.reportValidity() || submit.disabled) return;
        submit.disabled = true;
        submit.innerHTML = '<span class="spinner"></span> Отправка...';
        status.textContent = 'Отправка...';
        status.className = 'form-status sending';
        try {
            await send(Object.fromEntries(new FormData(form)));
            status.textContent = 'Заявка успешно отправлена!';
            status.className = 'form-status success';
            form.reset();
        } catch (error) {
            status.textContent = 'Ошибка отправки. Попробуйте ещё раз.';
            status.className = 'form-status error';
        } finally {
            submit.disabled = false;
            submit.textContent = 'СВЯЖИТЕСЬ С НАМИ';
        }
    });

    // Vue, Vue Router и Vuex подключены как development-сборки.
    const store = Vuex.createStore({
        state: function () {
            return {draft: {name: '', phone: '', email: '', message: '', consent: false},
                sending: false, error: '', success: ''};
        },
        mutations: {
            update: function (state, payload) { state.draft[payload.key] = payload.value; },
            status: function (state, payload) {
                state.sending = payload.sending;
                state.error = payload.error || '';
                state.success = payload.success || '';
            }
        }
    });
    try {
        const saved = JSON.parse(localStorage.getItem('drupal-contact-draft') || '{}');
        ['name', 'phone', 'email', 'message'].forEach(function (key) {
            if (typeof saved[key] === 'string') store.commit('update', {key: key, value: saved[key]});
        });
    } catch (error) { /* Storage can be unavailable. */ }
    store.subscribe(function (mutation, state) {
        if (mutation.type !== 'update') return;
        const d = state.draft;
        try {
            localStorage.setItem('drupal-contact-draft', JSON.stringify({
                name: d.name, phone: d.phone, email: d.email, message: d.message
            }));
        } catch (error) { /* Storage can be unavailable. */ }
    });
    // При открытии файла с диска (file://) и по адресу вида .../index.html
    // обычный режим роутера дописывает в конец «/», и браузер не находит файл.
    // В этих случаях состояние окна хранится после знака #.
    const useHash = window.location.protocol === 'file:' || !window.location.pathname.endsWith('/');
    const router = VueRouter.createRouter({
        history: useHash ? VueRouter.createWebHashHistory() : VueRouter.createWebHistory(window.location.pathname),
        routes: [{path: '/:pathMatch(.*)*', component: {template: '<span></span>'}}]
    });
    let origin = {x: window.innerWidth / 2, y: window.innerHeight / 2};
    let frame = 0;
    let closing = false;
    let lastTrigger = null;
    const modal = {
        data: function () { return {visible: false, previousFocus: null}; },
        computed: {
            opened: function () { return this.$route.query.contact === '1'; },
            state: function () { return this.$store.state; }
        },
        watch: {
            opened: {immediate: true, handler: function (open) {
                if (open) {
                    this.visible = true;
                    this.$nextTick(() => {
                        this.animate(true);
                        const input = this.$refs.first;
                        if (input) input.focus();
                    });
                } else if (this.visible) {
                    this.animate(false, () => {
                        this.visible = false;
                        closing = false;
                        if (lastTrigger) lastTrigger.focus();
                    });
                }
            }}
        },
        methods: {
            animate: function (opening, done) {
                const panel = this.$refs.panel;
                const backdrop = this.$refs.backdrop;
                if (!panel || !backdrop) { if (done) done(); return; }
                cancelAnimationFrame(frame);
                const rect = panel.getBoundingClientRect();
                const dx = origin.x - (rect.left + rect.width / 2);
                const dy = origin.y - (rect.top + rect.height / 2);
                let start;
                const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 280;
                const step = function (time) {
                    if (start === undefined) start = time;
                    const t = Math.min(1, (time - start) / duration);
                    const eased = 1 - Math.pow(1 - t, 3);
                    const p = opening ? eased : 1 - eased;
                    panel.style.transform = 'translate(' + dx * (1 - p) + 'px,' + dy * (1 - p) + 'px) scale(' + (0.8 + 0.2 * p) + ')';
                    panel.style.opacity = String(p);
                    backdrop.style.backgroundColor = 'rgba(5,13,33,' + (0.73 * p) + ')';
                    if (t < 1) frame = requestAnimationFrame(step);
                    else if (done) done();
                };
                frame = requestAnimationFrame(step);
            },
            update: function (key, value) { this.$store.commit('update', {key: key, value: value}); },
            close: function () {
                if (closing) return;
                closing = true;
                const query = Object.assign({}, this.$route.query);
                delete query.contact;
                this.$router.replace({path: '/', query: query, hash: this.$route.hash});
            },
            submit: async function () {
                if (this.state.sending) return;
                this.$store.commit('status', {sending: true});
                try {
                    await send(Object.assign({}, this.state.draft));
                    ['name', 'phone', 'email', 'message'].forEach(key => this.update(key, ''));
                    this.update('consent', false);
                    this.$store.commit('status', {sending: false, success: 'Заявка успешно отправлена!'});
                } catch (error) {
                    this.$store.commit('status', {sending: false, error: 'Ошибка отправки. Попробуйте ещё раз.'});
                }
            },
            keydown: function (event) {
                if (!this.visible) return;
                if (event.key === 'Escape') this.close();
                if (event.key === 'Tab' && this.$refs.panel) {
                    const nodes = this.$refs.panel.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled)');
                    const first = nodes[0], last = nodes[nodes.length - 1];
                    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
                }
            }
        },
        mounted: function () { document.addEventListener('keydown', this.keydown); },
        beforeUnmount: function () { document.removeEventListener('keydown', this.keydown); cancelAnimationFrame(frame); },
        template: `
          <div v-if="visible" ref="backdrop" class="modal-backdrop" @click.self="close">
            <section ref="panel" class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
              <button type="button" class="modal-close" aria-label="Закрыть" @click="close">×</button>
              <h2 id="modal-title">Связь с нами</h2>
              <form class="modal-form" @submit.prevent="submit">
                <label>Ваше имя<input ref="first" name="name" required :value="state.draft.name" @input="update('name', $event.target.value)"></label>
                <label>Телефон<input type="tel" name="phone" required :value="state.draft.phone" @input="update('phone', $event.target.value)"></label>
                <label>E-mail<input type="email" name="email" required :value="state.draft.email" @input="update('email', $event.target.value)"></label>
                <label>Ваш комментарий<textarea name="message" rows="3" :value="state.draft.message" @input="update('message', $event.target.value)"></textarea></label>
                <label class="form-consent"><input type="checkbox" required :checked="state.draft.consent" @change="update('consent', $event.target.checked)"><span>Отправляя заявку, вы соглашаетесь с политикой обработки персональных данных</span></label>
                <button class="btn btn-orange" type="submit" :disabled="state.sending"><span v-if="state.sending" class="spinner"></span>{{ state.sending ? 'Отправка...' : 'СВЯЖИТЕСЬ С НАМИ' }}</button>
                <p role="status" aria-live="polite" :class="['form-status', state.error ? 'error' : 'success']">{{ state.error || state.success }}</p>
              </form>
            </section>
          </div>`
    };
    // A persistent root is used so the dialog survives URL changes.
    const root = Vue.createApp(modal);
    root.use(store);
    root.use(router);
    root.mount('#contact-app');
    document.querySelectorAll('[data-contact]').forEach(function (link) {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            lastTrigger = link;
            const rect = link.getBoundingClientRect();
            origin = {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2};
            store.commit('status', {sending: false});
            router.push({path: '/', query: Object.assign({}, router.currentRoute.value.query, {contact: '1'}), hash: router.currentRoute.value.hash});
        });
    });
});
