// Dropdown Fix - Works Properly
document.addEventListener('DOMContentLoaded', function() {
    const peripheralGroups = [
        {
            label: 'Input & Capture',
            links: [
                ['Webcam', '/peripherals/webcam.html'],
                ['Mouse & Keyboard', '/peripherals/mousekb.html']
            ]
        },
        {
            label: 'PC Components',
            links: [
                ['Power Supply', '/peripherals/psu.html'],
                ['Casings', '/peripherals/casing.html'],
                ['Coolers', '/peripherals/cooler.html'],
                ['Processors', '/peripherals/processor.html'],
                ['Motherboard', '/peripherals/mobo.html'],
                ['Desktop RAM', '/peripherals/ram.html'],
                ['VGA Card', '/peripherals/vga.html'],
                ['Sound Card', '/peripherals/sound.html']
            ]
        }
    ];

    function makePeripheralMenu(container) {
        if (!container || container.dataset.peripheralMenuReady === 'true') return;
        container.replaceChildren();

        const allLink = document.createElement('a');
        allLink.href = '/peripherals/index.html';
        allLink.textContent = 'All Peripherals';
        container.appendChild(allLink);

        peripheralGroups.forEach(function(group) {
            const submenu = document.createElement('div');
            submenu.className = 'dropdown peripheral-submenu-group';
            const trigger = document.createElement('a');
            trigger.href = '#';
            trigger.setAttribute('aria-haspopup', 'true');
            trigger.setAttribute('aria-expanded', 'false');
            trigger.textContent = group.label;
            const content = document.createElement('div');
            content.className = 'dropdown-content';
            group.links.forEach(function(linkData) {
                const link = document.createElement('a');
                link.href = linkData[1];
                link.textContent = linkData[0];
                content.appendChild(link);
            });
            submenu.append(trigger, content);
            container.appendChild(submenu);
        });

        container.dataset.peripheralMenuReady = 'true';
    }

    document.querySelectorAll('.navbar .dropdown-content > a[href]').forEach(function(link) {
        if (!/peripherals/i.test(link.getAttribute('href') || '') || !/peripherals/i.test(link.textContent || '')) return;
        const dropdown = document.createElement('div');
        dropdown.className = 'dropdown peripheral-submenu-dropdown';
        const content = document.createElement('div');
        content.className = 'dropdown-content';
        link.parentNode.insertBefore(dropdown, link);
        dropdown.append(link, content);
        makePeripheralMenu(content);
    });

    document.querySelectorAll('.navbar .dropdown').forEach(function(dropdown) {
        const label = dropdown.querySelector(':scope > a[href]');
        const content = dropdown.querySelector(':scope > .dropdown-content');
        if (label && content && /peripherals/i.test(label.getAttribute('href') || '')) {
            makePeripheralMenu(content);
        }
    });

    document.querySelectorAll('.navbar-left > a[href]').forEach(function(link) {
        if (!/peripherals/i.test(link.getAttribute('href') || '') || link.closest('.dropdown')) return;
        const dropdown = document.createElement('div');
        dropdown.className = 'dropdown peripheral-nav-dropdown';
        const content = document.createElement('div');
        content.className = 'dropdown-content';
        link.parentNode.insertBefore(dropdown, link);
        dropdown.append(link, content);
        makePeripheralMenu(content);
    });

    document.querySelectorAll('.navbar-left').forEach(function(nav) {
        function isPeripheralRootLink(link) {
            const href = (link.getAttribute('href') || '').replace(/\/index\.html$/i, '').replace(/\/+$/, '');
            return /(?:^|\/)peripherals$/i.test(href) && /^\s*peripherals\b/i.test(link.textContent || '');
        }

        const links = Array.from(nav.querySelectorAll('a[href]')).filter(isPeripheralRootLink);
        if (!links.length) return;

        const link = links[0];
        let peripheralDropdown = link.closest('.dropdown');
        if (!peripheralDropdown) {
            peripheralDropdown = document.createElement('div');
            peripheralDropdown.className = 'dropdown peripheral-submenu-dropdown';
            const peripheralMenu = document.createElement('div');
            peripheralMenu.className = 'dropdown-content';
            peripheralDropdown.append(link, peripheralMenu);
        }
        link.href = '/peripherals/index.html';
        link.textContent = 'Peripherals';
        link.classList.add('nav-link');
        link.removeAttribute('style');
        let peripheralMenu = peripheralDropdown.querySelector(':scope > .dropdown-content');
        if (!peripheralMenu) {
            peripheralMenu = document.createElement('div');
            peripheralMenu.className = 'dropdown-content';
            peripheralDropdown.appendChild(peripheralMenu);
        }
        makePeripheralMenu(peripheralMenu);

        let categoryDropdown = Array.from(nav.querySelectorAll(':scope > .dropdown')).find(function(dropdown) {
            const trigger = dropdown.querySelector(':scope > button, :scope > a');
            return trigger && /categories/i.test(trigger.textContent || '');
        });
        if (!categoryDropdown) {
            categoryDropdown = document.createElement('div');
            categoryDropdown.className = 'dropdown';
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'nav-link';
            button.textContent = 'Categories';
            const categoryContent = document.createElement('div');
            categoryContent.className = 'dropdown-content';
            categoryDropdown.append(button, categoryContent);
            const home = Array.from(nav.children).find(function(child) {
                return child.matches('a[href]') && /home|index\.html/i.test(child.getAttribute('href') || '');
            });
            nav.insertBefore(categoryDropdown, home ? home.nextSibling : nav.firstChild);
        }

        const categoryContent = categoryDropdown.querySelector(':scope > .dropdown-content');
        if (!categoryContent) return;
        const categoryButton = categoryDropdown.querySelector(':scope > button, :scope > a');
        if (categoryButton) categoryButton.textContent = 'Categories';

        peripheralDropdown.remove();
        categoryContent.replaceChildren();
        [
            ['Laptops', '/laptops/index.html'],
            ['PC & Components', '/pc/index.html'],
            ['Gaming', '/gaming/index.html'],
            ['Monitors', '/monitor/index.html']
        ].forEach(function(item) {
            const categoryLink = document.createElement('a');
            categoryLink.href = item[1];
            categoryLink.textContent = item[0];
            categoryContent.appendChild(categoryLink);
        });
        categoryContent.appendChild(peripheralDropdown);
        const buildLink = document.createElement('a');
        buildLink.href = '/build-pc/index.html';
        buildLink.textContent = 'Build a PC';
        categoryContent.appendChild(buildLink);

        links.slice(1).forEach(function(extra) {
            const extraDropdown = extra.closest('.dropdown');
            if (extraDropdown && extraDropdown !== peripheralDropdown) extraDropdown.remove();
            else extra.remove();
        });
    });

    const dropdowns = document.querySelectorAll('.dropdown');
    
    dropdowns.forEach(dropdown => {
        const button = dropdown.querySelector('button');
        const content = dropdown.querySelector('.dropdown-content');
        let timeout;
        let isHovering = false;
        
        function showDropdown() {
            isHovering = true;
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (isHovering && content) {
                    content.style.opacity = '1';
                    content.style.visibility = 'visible';
                    content.style.pointerEvents = 'auto';
                    content.style.transform = 'translateY(0)';
                }
            }, 250);
        }
        
        function hideDropdown() {
            isHovering = false;
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (!isHovering && content) {
                    content.style.opacity = '0';
                    content.style.visibility = 'hidden';
                    content.style.pointerEvents = 'none';
                    content.style.transform = 'translateY(-8px)';
                }
            }, 200);
        }
        
        dropdown.addEventListener('mouseenter', showDropdown);
        dropdown.addEventListener('mouseleave', hideDropdown);
        
        if (content) {
            content.addEventListener('mouseenter', () => {
                isHovering = true;
                clearTimeout(timeout);
            });
            content.addEventListener('mouseleave', hideDropdown);
        }
        
        // Sub-dropdowns
        const subDropdowns = dropdown.querySelectorAll('.dropdown-content .dropdown');
        subDropdowns.forEach(subDropdown => {
            const subButton = subDropdown.querySelector('a');
            const subContent = subDropdown.querySelector('.dropdown-content');
            let subTimeout;
            let subIsHovering = false;
            
            function showSubDropdown() {
                subIsHovering = true;
                clearTimeout(subTimeout);
                subTimeout = setTimeout(() => {
                    if (subIsHovering && subContent) {
                        subContent.style.opacity = '1';
                        subContent.style.visibility = 'visible';
                        subContent.style.pointerEvents = 'auto';
                        subContent.style.transform = 'translateX(0)';
                    }
                }, 300);
            }
            
            function hideSubDropdown() {
                subIsHovering = false;
                clearTimeout(subTimeout);
                subTimeout = setTimeout(() => {
                    if (!subIsHovering && subContent) {
                        subContent.style.opacity = '0';
                        subContent.style.visibility = 'hidden';
                        subContent.style.pointerEvents = 'none';
                        subContent.style.transform = 'translateX(-4px)';
                    }
                }, 250);
            }
            
            if (subButton) {
                subButton.addEventListener('mouseenter', showSubDropdown);
                subButton.addEventListener('mouseleave', hideSubDropdown);
            }
            
            if (subContent) {
                subContent.addEventListener('mouseenter', () => {
                    subIsHovering = true;
                    clearTimeout(subTimeout);
                });
                subContent.addEventListener('mouseleave', hideSubDropdown);
            }
        });
    });

    document.addEventListener('click', function(event) {
        const trigger = event.target.closest('.dropdown > a[href="#"], .dropdown > button');
        if (trigger) {
            event.preventDefault();
            const dropdown = trigger.closest('.dropdown');
            const opening = !dropdown.classList.contains('is-open');
            const siblings = dropdown.parentElement ? dropdown.parentElement.querySelectorAll(':scope > .dropdown.is-open') : [];
            siblings.forEach(function(sibling) {
                sibling.classList.remove('is-open');
                sibling.querySelector(':scope > a, :scope > button')?.setAttribute('aria-expanded', 'false');
            });
            dropdown.classList.toggle('is-open', opening);
            trigger.setAttribute('aria-expanded', String(opening));
            return;
        }

        const navLink = event.target.closest('.peripheral-nav-dropdown > a, .dropdown .dropdown > a[href*="peripherals"]');
        if (navLink && window.matchMedia('(hover: none)').matches) {
            const dropdown = navLink.parentElement;
            if (!dropdown.classList.contains('is-open')) {
                event.preventDefault();
                dropdown.classList.add('is-open');
                navLink.setAttribute('aria-expanded', 'true');
            }
            return;
        }

        if (!event.target.closest('.dropdown')) {
            document.querySelectorAll('.navbar .dropdown.is-open').forEach(function(dropdown) {
                dropdown.classList.remove('is-open');
                dropdown.querySelector(':scope > a, :scope > button')?.setAttribute('aria-expanded', 'false');
            });
        }
    });

    document.addEventListener('keydown', function(event) {
        if (event.key !== 'Escape') return;
        document.querySelectorAll('.navbar .dropdown.is-open').forEach(function(dropdown) {
            dropdown.classList.remove('is-open');
            dropdown.querySelector(':scope > a, :scope > button')?.setAttribute('aria-expanded', 'false');
        });
    });
});
