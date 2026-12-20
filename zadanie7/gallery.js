/* Задание 7: горизонтальный слайдер изображений с пейджером */
'use strict';

function initGallery() {
    var track = document.getElementById('gallery-track'),
        prevBtn = document.getElementById('gallery-prev'),
        nextBtn = document.getElementById('gallery-next'),
        dotsContainer = document.getElementById('gallery-dots'),
        textContainer = document.getElementById('gallery-page-text'),
        slides = track ? track.querySelectorAll('.slider-slide') : [],
        currentPage = 0,
        itemsPerPage = 3,
        totalPages = 3,
        resizeTimer = null, 
        i;

    function getItemsPerPage() {
        return window.innerWidth < 768 ? 1 : 3;
    }

    function getTotalPages() {
        return Math.ceil(slides.length / itemsPerPage);
    }

    function renderPager() {
        var dot;

        while (dotsContainer.firstChild) {
            dotsContainer.removeChild(dotsContainer.firstChild);
        }

        for (i = 0; i < totalPages; i += 1) {
            dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'pager-dot' + (i === currentPage ? ' active' : '');
            dot.setAttribute('data-page', String(i));
            dot.setAttribute('aria-label', 'Страница ' + (i + 1));
            dotsContainer.appendChild(dot);
        }

        textContainer.textContent = 'Страница ' + (currentPage + 1) + ' из ' + totalPages;
    }

    function updateSlider() {
        track.style.transform = 'translateX(-' + (currentPage * 100) + '%)';
        prevBtn.disabled = (currentPage === 0);
        nextBtn.disabled = (currentPage === totalPages - 1);
    }

    function goToPage(page) {
        if (page < 0 || page >= totalPages) {
            return;
        }
        currentPage = page;
        updateSlider();
        renderPager();
    }

    function onPrevClick() {
        goToPage(currentPage - 1);
    }

    function onNextClick() {
        goToPage(currentPage + 1);
    }

    function onDotsClick(event) {
        var target = event.target,
            pageAttr = target.getAttribute('data-page');

        if (pageAttr !== null) {
            goToPage(parseInt(pageAttr, 10));
        }
    }

    function handleResize() {
        var newItems = getItemsPerPage(),
            newTotal;

        if (newItems !== itemsPerPage) {
            itemsPerPage = newItems;
            newTotal = getTotalPages();
            if (currentPage >= newTotal) {
                currentPage = newTotal - 1;
            }
            totalPages = newTotal;
            updateSlider();
            renderPager();
        }
    }

    function onResize() {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(handleResize, 150);
    }

    if (!track || slides.length === 0) {
        return;
    }

    itemsPerPage = getItemsPerPage();
    totalPages = getTotalPages();

    prevBtn.addEventListener('click', onPrevClick);
    nextBtn.addEventListener('click', onNextClick);
    dotsContainer.addEventListener('click', onDotsClick);
    window.addEventListener('resize', onResize);

    updateSlider();
    renderPager();
}

document.addEventListener('DOMContentLoaded', initGallery);
