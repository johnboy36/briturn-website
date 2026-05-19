(function () {
    'use strict';

    var PLACEHOLDER = 'images/news/placeholder.svg';
    var CAT_COLORS  = ['bg-primary', 'bg-danger', 'bg-success', 'bg-info', 'bg-warning'];

    // -------------------------------------------------------------------------
    //  Helpers
    // -------------------------------------------------------------------------

    function timeAgo(dateStr) {
        var ms = new Date(dateStr).getTime();
        if (!dateStr || isNaN(ms)) return '';
        var secs = Math.floor((Date.now() - ms) / 1000);
        if (secs < 60)    return secs + ' seconds ago';
        if (secs < 3600)  return Math.floor(secs / 60)   + ' minutes ago';
        if (secs < 86400) return Math.floor(secs / 3600)  + ' hours ago';
        return Math.floor(secs / 86400) + ' days ago';
    }

    // Safe HTML escaping for text content
    function esc(str) {
        var d = document.createElement('div');
        d.textContent = str || '';
        return d.innerHTML;
    }

    // Restrict URLs to http/https only — prevents javascript: injection
    function safeUrl(url) {
        if (!url) return '#';
        var trimmed = url.trim();
        return /^https?:\/\//i.test(trimmed) ? trimmed : '#';
    }

    function imgSrc(article) {
        var url = article.image_url && article.image_url.trim();
        return (url && /^https?:\/\//i.test(url)) ? url : PLACEHOLDER;
    }

    // Safe image URL for use inside CSS url('...') — escapes quotes and backslashes
    function cssImgUrl(article) {
        return imgSrc(article).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    }

    function catLabel(article, index) {
        var cats = article.categories;
        var label = (cats && cats.length)
            ? cats[0].charAt(0).toUpperCase() + cats[0].slice(1)
            : (article.source || 'News');
        return { label: label, color: CAT_COLORS[(index || 0) % CAT_COLORS.length] };
    }

    function snippet(article) {
        var text = article.description || article.snippet || '';
        return text.length > 160 ? text.substring(0, 157) + '...' : text;
    }

    function el(id) {
        return document.getElementById(id);
    }

    // -------------------------------------------------------------------------
    //  Section renderers
    // -------------------------------------------------------------------------

    function renderFeatured(articles) {
        function featuredItem(article, idx) {
            var cat = catLabel(article, idx);
            return '<div class="item" style="background-image:url(\'' + cssImgUrl(article) + '\')">'
                + '<div class="post-content">'
                + '<a href="' + safeUrl(article.url) + '" class="post-cat ' + cat.color + '" target="_blank" rel="noopener">' + esc(cat.label) + '</a>'
                + '<h2 class="slider-post-title"><a href="' + safeUrl(article.url) + '" target="_blank" rel="noopener">' + esc(article.title) + '</a></h2>'
                + '<div class="post-meta mt-2"><span class="posted-time"><i class="fa fa-clock-o mr-2 text-danger"></i>' + timeAgo(article.published_at) + '</span></div>'
                + '</div></div>';
        }

        function smallItem(article, idx) {
            var cat = catLabel(article, idx);
            return '<div class="post-content">'
                + '<a href="' + safeUrl(article.url) + '" class="post-cat ' + cat.color + '" target="_blank" rel="noopener">' + esc(cat.label) + '</a>'
                + '<h2 class="post-title"><a href="' + safeUrl(article.url) + '" target="_blank" rel="noopener">' + esc(article.title) + '</a></h2>'
                + '<div class="post-meta mt-2"><span class="posted-time"><i class="fa fa-clock-o mr-2 text-danger"></i>' + timeAgo(article.published_at) + '</span></div>'
                + '</div>';
        }

        var c1 = el('featured-1');
        if (c1 && articles[0]) c1.innerHTML = featuredItem(articles[0], 0);

        var c2 = el('featured-2');
        if (c2 && articles[1]) c2.innerHTML = featuredItem(articles[1], 1);

        var c3a = el('featured-3a');
        if (c3a && articles[2]) {
            c3a.style.backgroundImage = 'url(\'' + cssImgUrl(articles[2]) + '\')';
            c3a.innerHTML = smallItem(articles[2], 2);
        }

        var c3b = el('featured-3b');
        var art3b = articles[3] || articles[0];
        if (c3b && art3b) {
            c3b.style.backgroundImage = 'url(\'' + cssImgUrl(art3b) + '\')';
            c3b.innerHTML = smallItem(art3b, 3);
        }
    }

    function renderTrending(articles) {
        var container = el('trending-news');
        if (!container) return;

        var items = articles.slice(0, 5).map(function (a) {
            return '<div class="item"><div class="post-content">'
                + '<h2 class="post-title title-sm"><a href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">' + esc(a.title) + '</a></h2>'
                + '</div></div>';
        }).join('');

        container.innerHTML = items;
    }

    function renderEditorPicks(articles) {
        var container = el('editor-picks');
        if (!container) return;

        var html = '';
        for (var i = 0; i < articles.length; i += 2) {
            html += '<div class="item">' + articleBlock(articles[i], true);
            if (articles[i + 1]) html += articleBlock(articles[i + 1], true);
            html += '</div>';
        }
        container.innerHTML = html;
    }

    // Shared block builder used by editor picks
    function articleBlock(a, withDesc) {
        var desc = withDesc ? '<p>' + esc(snippet(a)) + '</p>' : '';
        return '<div class="post-block-wrapper clearfix mb-5">'
            + '<div class="post-thumbnail"><a href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">'
            + '<img class="img-fluid" src="' + imgSrc(a) + '" alt="' + esc(a.title) + '"/></a></div>'
            + '<div class="post-content"><h2 class="post-title mt-3">'
            + '<a href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">' + esc(a.title) + '</a></h2>'
            + '<div class="post-meta mb-2"><span class="posted-time"><i class="fa fa-clock-o mr-2"></i>' + timeAgo(a.published_at) + '</span>'
            + ' <span class="post-author">— ' + esc(a.source || '') + '</span></div>'
            + desc + '</div></div>';
    }

    function renderEUPolitics(articles) {
        var container = el('eu-politics-block');
        if (!container || !articles.length) return;

        var featured  = articles[0];
        var listItems = articles.slice(1, 5);

        var html = '<h3 class="news-title"><span>UK &amp; EU Politics</span></h3><div class="row">'
            + '<div class="col-md-6 col-sm-6"><div class="post-block-wrapper clearfix">'
            + '<div class="post-thumbnail"><a href="' + safeUrl(featured.url) + '" target="_blank" rel="noopener">'
            + '<img class="img-fluid" src="' + imgSrc(featured) + '" alt="' + esc(featured.title) + '"/></a></div>'
            + '<a class="post-category" href="' + safeUrl(featured.url) + '" target="_blank" rel="noopener">' + esc(catLabel(featured, 0).label) + '</a>'
            + '<div class="post-content"><h2 class="post-title mt-3"><a href="' + safeUrl(featured.url) + '" target="_blank" rel="noopener">' + esc(featured.title) + '</a></h2>'
            + '<div class="post-meta mb-2"><span class="posted-time"><i class="fa fa-clock-o mr-2"></i>' + timeAgo(featured.published_at) + '</span>'
            + ' <span class="post-author">— ' + esc(featured.source || '') + '</span></div>'
            + '<p>' + esc(snippet(featured)) + '</p>'
            + '</div></div></div>';

        if (listItems.length) {
            html += '<div class="col-md-6 col-sm-6"><div class="post-list-block m-top-0">';
            listItems.forEach(function (a) {
                html += '<div class="post-block-wrapper post-float clearfix">'
                    + '<div class="post-thumbnail"><a href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">'
                    + '<img class="img-fluid" src="' + imgSrc(a) + '" alt="' + esc(a.title) + '"/></a></div>'
                    + '<div class="post-content"><h2 class="post-title title-sm"><a href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">' + esc(a.title) + '</a></h2>'
                    + '<div class="post-meta"><span class="posted-time"><i class="fa fa-clock-o mr-2"></i>' + timeAgo(a.published_at) + '</span></div>'
                    + '</div></div>';
            });
            html += '</div></div>';
        }

        html += '</div>';
        container.innerHTML = html;
    }

    function renderHotNews(articles) {
        var container = el('hot-news-widget');
        if (!container || !articles.length) return;

        var featured  = articles[0];
        var listItems = articles.slice(1, 5);

        var html = '<h3 class="news-title"><span>Hot News</span></h3>'
            + '<div class="post-overlay-wrapper">'
            + '<div class="post-thumbnail"><img class="img-fluid" src="' + imgSrc(featured) + '" alt="' + esc(featured.title) + '"/></div>'
            + '<div class="post-content">'
            + '<a class="post-category white" href="' + safeUrl(featured.url) + '" target="_blank" rel="noopener">' + esc(catLabel(featured, 0).label) + '</a>'
            + '<h2 class="post-title"><a href="' + safeUrl(featured.url) + '" target="_blank" rel="noopener">' + esc(featured.title) + '</a></h2>'
            + '<div class="post-meta white"><span class="posted-time"><i class="fa fa-clock-o mr-1"></i>' + timeAgo(featured.published_at) + '</span></div>'
            + '</div></div>';

        if (listItems.length) {
            html += '<div class="post-list-block">';
            listItems.forEach(function (a) {
                html += '<div class="post-block-wrapper post-float">'
                    + '<div class="post-thumbnail"><a href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">'
                    + '<img class="img-fluid" src="' + imgSrc(a) + '" alt="' + esc(a.title) + '"/></a></div>'
                    + '<div class="post-content"><h2 class="post-title title-sm"><a href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">' + esc(a.title) + '</a></h2>'
                    + '<div class="post-meta"><span class="posted-time"><i class="fa fa-clock-o mr-1"></i>' + timeAgo(a.published_at) + '</span></div>'
                    + '</div></div>';
            });
            html += '</div>';
        }

        container.innerHTML = html;
    }

    function renderLatestArticles(articles) {
        var container = el('latest-articles');
        if (!container || !articles.length) return;

        var html = '<h3 class="news-title"><span>Latest Articles</span></h3><div class="all-news"><div class="row">';
        articles.forEach(function (a) {
            html += '<div class="col-lg-6 col-md-6">'
                + '<div class="post-block-wrapper post-float-half clearfix">'
                + '<div class="post-thumbnail"><a href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">'
                + '<img class="img-fluid" src="' + imgSrc(a) + '" alt="' + esc(a.title) + '"/></a></div>'
                + '<div class="post-content">'
                + '<a class="post-category" href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">' + esc(catLabel(a, 0).label) + '</a>'
                + '<h2 class="post-title mt-3"><a href="' + safeUrl(a.url) + '" target="_blank" rel="noopener">' + esc(a.title) + '</a></h2>'
                + '<div class="post-meta"><span class="posted-time">' + timeAgo(a.published_at) + '</span>'
                + ' <span class="post-author">— ' + esc(a.source || '') + '</span></div>'
                + '<p>' + esc(snippet(a)) + '</p>'
                + '</div></div></div>';
        });
        html += '</div></div>';
        container.innerHTML = html;
    }

    // -------------------------------------------------------------------------
    //  Error state
    // -------------------------------------------------------------------------

    function showError(message) {
        var msg = '<div class="alert alert-warning text-center p-4 mt-4">'
            + '<i class="fa fa-exclamation-triangle mr-2"></i>'
            + esc(message || 'Unable to load news. Please try again later.')
            + '</div>';

        var target = el('editor-picks') || el('latest-articles');
        if (target) target.innerHTML = msg;
    }

    // -------------------------------------------------------------------------
    //  Slick carousel re-initialisation
    //  (carousels are first initialised by custom.js on empty containers;
    //   we destroy and rebuild them once the API data is in the DOM)
    // -------------------------------------------------------------------------

    function reinitCarousels() {
        if (!window.jQuery || !window.jQuery.fn.slick) return;
        var $ = window.jQuery;

        function resetSlick(selector, options) {
            var $el = $(selector);
            if (!$el.length || !$el.children().length) return;
            if ($el.hasClass('slick-initialized')) $el.slick('unslick');
            $el.slick(options);
        }

        resetSlick('.trending-news-slider', {
            autoplay: true,
            autoplaySpeed: 3000,
            infinite: true,
            arrows: false,
            fade: false,
            vertical: true,
            verticalSwiping: true,
        });

        resetSlick('.news-style-one-slide', {
            infinite: true,
            slidesToShow: 2,
            slidesToScroll: 1,
            draggable: true,
            responsive: [
                { breakpoint: 991, settings: { slidesToShow: 2, slidesToScroll: 1, infinite: true } },
                { breakpoint: 600, settings: { slidesToShow: 2, slidesToScroll: 2 } },
                { breakpoint: 480, settings: { slidesToShow: 1, slidesToScroll: 1 } },
            ],
        });
    }

    // -------------------------------------------------------------------------
    //  Bootstrap — fetch news on page load
    // -------------------------------------------------------------------------

    document.addEventListener('DOMContentLoaded', function () {
        fetch('api/news.php')
            .then(function (response) {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.json();
            })
            .then(function (data) {
                var articles = data.data || [];

                if (!articles.length) {
                    showError('No news articles found. Please check back shortly.');
                    return;
                }

                var n = articles.length;

                // Spread articles across sections — use all available articles,
                // falling back gracefully when fewer than 12 are returned.
                renderFeatured(articles);
                renderTrending(articles);
                renderEditorPicks(articles);                          // all articles in pairs
                renderEUPolitics(articles.slice(0, Math.min(5, n))); // first 5
                renderHotNews(articles.slice(Math.max(0, n - 5)));   // last 5
                renderLatestArticles(articles.slice(0, Math.min(8, n))); // first 8

                reinitCarousels();
            })
            .catch(function (err) {
                console.error('Briturn: failed to load news —', err.message);
                showError();
            });
    });

}());
