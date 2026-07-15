/* ==========================================================================
   Jetly Private Jet Charter - Theme Core Script
   ========================================================================== */

(function ($) {
    "use strict";

    // 1. Preloader
    $(document).ready(function () {
        setTimeout(function() {
            if ($('.preloader').length) {
                $('.preloader').addClass('loaded').fadeOut('slow');
            }
        }, 500);
    });

    // 2. Sticky Header & Back to Top Button
    $(window).on('scroll', function () {
        // Sticky Header Toggle
        if ($(window).scrollTop() > 100) {
            if (!$('.main-menu-three').hasClass('stricky-header')) {
                $('.main-menu-three').addClass('stricky-header stricked-menu');
            }
        } else {
            $('.main-menu-three').removeClass('stricky-header stricked-menu');
        }

        // Back to Top Button Toggle
        if ($(window).scrollTop() > 300) {
            $('.scroll-to-top').fadeIn('slow');
        } else {
            $('.scroll-to-top').fadeOut('slow');
        }
    });

    $(document).ready(function () {

        // 3. Mobile Navigation Drawer Toggle
        if ($('.mobile-nav__toggler').length) {
            $('.mobile-nav__toggler').on('click', function (e) {
                e.preventDefault();
                $('.mobile-nav__wrapper').toggleClass('expanded');
            });
        }

        // Populate Mobile Menu with Desktop Menu Content
        if ($('.mobile-nav__container').length && $('.main-menu__list').length) {
            let menuContent = $('.main-menu__list').html();
            // Remove complex structures if any
            $('.mobile-nav__container').html('<ul class="mobile-nav__menu">' + menuContent + '</ul>');
            
            // Add sub-menu collapse indicators
            $('.mobile-nav__container .sub-menu').parent('li').addClass('menu-item-has-children');
            $('.mobile-nav__container .menu-item-has-children > a').append('<button class="dropdown-btn"><i class="fa fa-angle-down"></i></button>');
            
            // Dropdown toggle click
            $('.mobile-nav__container .dropdown-btn').on('click', function(e) {
                e.preventDefault();
                $(this).parent('a').parent('li').toggleClass('active');
                $(this).parent('a').siblings('.sub-menu').slideToggle(300);
            });
        }

        // 4. Search Drawer Overlay Toggler
        if ($('.search-toggler').length) {
            $('.search-toggler').on('click', function (e) {
                e.preventDefault();
                $('.search-popup').toggleClass('expanded');
            });
        }

        // 5. Scroll to Top Trigger
        if ($('.scroll-to-top').length) {
            $('.scroll-to-top').on('click', function (e) {
                e.preventDefault();
                $('html, body').animate({ scrollTop: 0 }, 500);
            });
        }

        // 6. Shop Cart Logic (localStorage Counter)
        initCart();

        function initCart() {
            let cartCount = parseInt(localStorage.getItem('jetlyCartCount')) || 0;
            updateCartBadge(cartCount);

            $('.add-to-cart-btn').on('click', function (e) {
                e.preventDefault();
                cartCount++;
                localStorage.setItem('jetlyCartCount', cartCount);
                updateCartBadge(cartCount);
                showToast("Added to your Jetly luxury items bag!");
            });
            
            // Clear Cart button if on cart page (optional hook)
            $('.clear-cart-btn').on('click', function(e) {
                e.preventDefault();
                localStorage.setItem('jetlyCartCount', 0);
                updateCartBadge(0);
                showToast("Bag emptied successfully.");
            });
        }

        function updateCartBadge(count) {
            if ($('.main-menu-three__cart-box').length) {
                let badge = $('.main-menu-three__cart-box span.badge');
                if (badge.length === 0) {
                    $('.main-menu-three__cart').append('<span class="badge">' + count + '</span>');
                } else {
                    badge.text(count);
                }
            }
        }

        // 7. Interactive Toast Notice
        function showToast(message) {
            let toast = $('<div class="jetly-toast">' + message + '</div>');
            $('body').append(toast);
            
            // Toast style
            toast.css({
                'position': 'fixed',
                'bottom': '30px',
                'right': '30px',
                'background-color': '#a79132',
                'color': '#ffffff',
                'padding': '15px 30px',
                'z-index': '99999',
                'font-family': 'DM Sans, sans-serif',
                'font-weight': '700',
                'text-transform': 'uppercase',
                'font-size': '12px',
                'letter-spacing': '0.1em',
                'box-shadow': '0 10px 30px rgba(0,0,0,0.15)',
                'display': 'none'
            });

            toast.fadeIn(300).delay(2500).fadeOut(300, function() {
                $(this).remove();
            });
        }

        // 8. Flight Booking Form Validation & Submit Simulator
        $('.request-form').on('submit', function (e) {
            e.preventDefault();
            
            let from = $('#fly-from').val();
            let to = $('#fly-to').val();
            let passengers = $('#passengers').val();
            let date = $('#departure-date').val();
            
            if (!from || !to || !passengers || !date) {
                showToast("Please fill in all flight parameters.");
                return;
            }
            
            showToast("Searching Private Jets... Inquiry Submitted!");
            setTimeout(function() {
                alert(`Inquiry Confirmed!\nCharter Route: ${from} to ${to}\nPassengers: ${passengers}\nDeparture: ${date}\n\nOur private aviation expert will contact you within 15 minutes.`);
            }, 500);
        });

        // 9. Contact Form Submission Simulator
        $('.contact-form').on('submit', function (e) {
            e.preventDefault();
            var name = $('#fullName').val() || $(this).find('input').first().val();
            var email = $('#email').val() || $(this).find('input[type="email"]').val();
            var msg = $('#message').val() || $(this).find('textarea').val();

            if (!name || !email || !msg) {
                showToast('Please complete all required fields.');
                return;
            }

            // Show inline success card (defined in contact.html)
            if (typeof handleContactSubmit === 'function') {
                handleContactSubmit(e);
                return;
            }

            showToast('Message dispatched to our support team!');
            setTimeout(function() {
                $('.contact-form')[0].reset();
            }, 800);
        });

        // 10. Login Authentication Simulator
        $('.login-form').on('submit', function (e) {
            e.preventDefault();
            let email = $(this).find('input[type="email"]').val();
            let pwd = $(this).find('input[type="password"]').val();

            if (!email || !pwd) {
                showToast("Email and Password are required.");
                return;
            }

            showToast("Authenticating...");
            setTimeout(function() {
                alert(`Welcome back! Logged in as ${email}. Redirecting to home...`);
                window.location.href = "index.html";
            }, 1000);
        });

        // 11. Shop Price Filter Simulator
        if ($('#price-range-slider').length) {
            $('#price-range-slider').on('input', function() {
                let maxPrice = parseInt($(this).val());
                $('#price-val-label').text('$' + maxPrice);
                
                $('.product-card').each(function() {
                    let cardPrice = parseInt($(this).data('price'));
                    if (cardPrice <= maxPrice) {
                        $(this).parent().fadeIn(300);
                    } else {
                        $(this).parent().fadeOut(300);
                    }
                });
            });
        }

        // 12. Countdown Timers for Deals
        $('.deal-card__countdown').each(function() {
            let container = $(this);
            let hours = parseInt(container.data('hours')) || 0;
            let mins = parseInt(container.data('mins')) || 0;
            let secs = parseInt(container.data('secs')) || 0;
            let totalSeconds = (hours * 3600) + (mins * 60) + secs;

            let timerInterval = setInterval(function() {
                if (totalSeconds <= 0) {
                    clearInterval(timerInterval);
                    container.html("Offer Expired");
                    return;
                }
                totalSeconds--;
                let h = Math.floor(totalSeconds / 3600);
                let m = Math.floor((totalSeconds % 3600) / 60);
                let s = totalSeconds % 60;

                h = h < 10 ? '0' + h : h;
                m = m < 10 ? '0' + m : m;
                s = s < 10 ? '0' + s : s;

                container.find('span').text(`${h}h ${m}m ${s}s`);
            }, 1000);
        });

        // 13. Parallax Mouse Movement on Hero Plane
        if ($('.cinematic-hero').length) {
            $('.cinematic-hero').on('mousemove', function(e) {
                let amountMovedX = (e.pageX * -1 / 50);
                let amountMovedY = (e.pageY * -1 / 50);
                $('.floating-plane').css({
                    'transform': `translate(${amountMovedX}px, ${amountMovedY}px)`
                });
            });
        }

        // 14. Testimonials Swiper Carousel
        if ($('.testimonials-swiper').length) {
            new Swiper('.testimonials-swiper', {
                slidesPerView: 1,
                spaceBetween: 30,
                loop: true,
                autoplay: {
                    delay: 4500,
                    disableOnInteraction: false,
                },
                pagination: {
                    el: '.testimonials-pagination',
                    clickable: true,
                },
                breakpoints: {
                    768: {
                        slidesPerView: 2,
                    }
                }
            });
        }

        // 15. Booking Process Timeline Animation Simulator
        if ($('.process-step').length) {
            let steps = $('.process-step');
            let progressBar = $('#process-progress');
            let currentIndex = 0;

            setInterval(function() {
                steps.removeClass('active');
                currentIndex = (currentIndex + 1) % steps.length;
                
                // Highlight up to current index
                steps.slice(0, currentIndex + 1).addClass('active');

                // Progress Bar Width percentage
                let pct = (currentIndex / (steps.length - 1)) * 100;
                progressBar.css('width', pct + '%');
            }, 3000);
        }

        // 16. Re-activated Main Hero Slider (Jetly Cinematic Style)
        if ($('.jetly-hero-swiper').length) {
            new Swiper('.jetly-hero-swiper', {
                slidesPerView: 1,
                loop: true,
                autoplay: {
                    delay: 5500,
                    disableOnInteraction: false,
                },
                effect: 'fade',
                fadeEffect: { crossFade: true },
                speed: 1200,
                pagination: {
                    el: '.jetly-hero-pagination',
                    clickable: true,
                },
                navigation: {
                    nextEl: '.jetly-hero-next',
                    prevEl: '.jetly-hero-prev',
                },
            });
        }

        // 16b. Hero plane scroll parallax — plane glides RIGHT → LEFT (medium-fast)
        (function() {
            var hero = document.getElementById('jetlyHero');
            if (!hero) return;
            var planes = hero.querySelectorAll('.jetly-slide-plane');
            if (!planes.length) return;

            var ticking = false;
            window.addEventListener('scroll', function() {
                if (!ticking) {
                    window.requestAnimationFrame(function() {
                        var scrollY = window.pageYOffset;
                        var heroH  = hero.offsetHeight || window.innerHeight;
                        // Only apply parallax on screens wider than mobile breakpoint (767px)
                        if (window.innerWidth > 767) {
                            if (scrollY <= heroH) {
                                // Shift leftward from center, -0.6px per scroll px
                                var shiftX = scrollY * -0.6;
                                planes.forEach(function(plane) {
                                    plane.style.transform =
                                        'translate(calc(-50% + ' + shiftX + 'px), -50%)';
                                });
                            } else {
                                planes.forEach(function(plane) {
                                    plane.style.transform = 'translate(-50%, -50%)';
                                });
                            }
                        } else {
                            // On mobile, reset standard CSS values to prevent layout misalignment
                            planes.forEach(function(plane) {
                                plane.style.transform = 'none';
                            });
                        }
                        ticking = false;
                    });
                    ticking = true;
                }
            }, { passive: true });
        })();

        // 17. About Page Counters Animation
        if ($('[data-count]').length) {
            let counters = $('[data-count]');
            let hasRun = false;

            $(window).on('scroll', function() {
                let statsSec = $('#stats');
                if (statsSec.length) {
                    let oTop = statsSec.offset().top - window.innerHeight;
                    if (!hasRun && $(window).scrollTop() > oTop) {
                        counters.each(function() {
                            let item = $(this);
                            let countTo = parseInt(item.attr('data-count'));
                            if (isNaN(countTo)) return;
                            let countNum = 0;
                            let increment = countTo / 40;
                            let timer = setInterval(function() {
                                countNum += increment;
                                if (countNum >= countTo) {
                                    clearInterval(timer);
                                    if (countTo === 99) {
                                        item.text(countTo + '%');
                                    } else {
                                        item.text(countTo + '+');
                                    }
                                } else {
                                    if (countTo === 99) {
                                        item.text(Math.floor(countNum) + '%');
                                    } else {
                                        item.text(Math.floor(countNum) + '+');
                                    }
                                }
                            }, 30);
                        });
                        hasRun = true;
                    }
                }
            });
        }
    });

})(jQuery);
