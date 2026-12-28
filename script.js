
// THE LODGE — EVENT MANAGEMENT
//
// Add new events using this format:
//
// {
//     date: "2027-01-15",
//     title: "Event name",
//     description: "Time, event details, and logistics.",
//     location: "Meeting location",
//     rsvp: "https://your-registration-link",
//     poster: "assets/events/event-folder/00-poster.webp"
// }
//
// RSVP and poster fields are optional.
// Save and commit this file in GitHub to publish changes.

const events = [
    {
        "date": "2027-01-20",
        "title": "The Silent Salmon Killer: 6PPD-Q Panel",
        "description": "3:30–5 p.m. | Learn how Tribal advocacy and UW-led scientific research helped solve a decades-long mystery surrounding the deaths of coho salmon returning to spawn in Seattle-area streams, and how attorneys at Earthjustice are now working to hold tire manufacturers accountable and advance solutions. Featuring Dr. Edward Kolodziej, Earthjustice Senior Attorney Elizabeth Forsyth, and WSB Engineering Senior Environmental Manager Tanya Dempsey, this interdisciplinary panel will explore the complex ways in which science, law, and policy are coming together to address a pervasive water pollution problem that threatens salmon throughout their range. Co-hosted by The Lodge and UW AWRA. Open to all UW students. Light food provided.",
        "location": "UW School of Law, William H. Gates Hall, Room 138",
        "rsvp": "https://docs.google.com/forms/d/e/1FAIpQLSez8_JTvgG7F1p7trOgWk-fMPJh1JqFjI_uOErJxtLdu6qCdQ/viewform",
        "poster": "assets/events/2027-01-20-6ppd-q-panel/00-poster.png"
    },
    {
        "date": "2027-01-23",
        "title": "The Silent Salmon Killer: 6PPD-Q Field Visit",
        "description": "10 a.m.–1 p.m. | Explore the science behind 6PPD-quinone firsthand through a visit to an active research and sampling site in West Seattle. Learn how scientists investigate the transport, persistence, and ecological impacts of tire-derived contaminants in urban waterways, and how this research informs litigation, environmental policy, and stormwater management. Complementing our January 20 panel, this field visit brings together UW graduate researchers, Earthjustice attorney Elizabeth Forsyth, and others to explore the connections between scientific research and environmental problem-solving in the field. Co-hosted by The Lodge and UW AWRA. Open to all UW students. No prior experience necessary. Carpooling from UW campus will be coordinated as needed.",
        "location": "West Seattle creek — exact location to be announced",
        "rsvp": "https://docs.google.com/forms/d/e/1FAIpQLSerXVHvDMxIFQ38FdwUahGutgcnNHTDbkOMx7evpwdrS4_3qg/viewform"
    }
];

// Loading screen: preserve the original cabin animation on first visit.
document.addEventListener('DOMContentLoaded', () => {
    const loadingScreen = document.getElementById('loadingScreen');

    if (loadingScreen) {
        let alreadyVisited = false;

        try {
            alreadyVisited = sessionStorage.getItem('lodgeVisited') === 'true';
            sessionStorage.setItem('lodgeVisited', 'true');
        } catch (error) {
            // The CSS animation still finishes if storage is blocked.
        }

        if (alreadyVisited) {
            loadingScreen.style.display = 'none';
        } else {
            setTimeout(() => {
                loadingScreen.style.pointerEvents = 'none';
            }, 2300);
        }
    }

    initializeCalendar();
});

// Calendar initialization.
const now = new Date();
let currentDate = new Date(now.getFullYear(), now.getMonth(), 1);

// Open to the month containing the next scheduled event.
const todayKeyOnLoad = dateKey(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
);

const nextEvent = events
    .filter(event => event.date >= todayKeyOnLoad)
    .sort((a, b) => a.date.localeCompare(b.date))[0];

if (nextEvent) {
    const [year, month] = nextEvent.date.split('-').map(Number);
    currentDate = new Date(year, month - 1, 1);
}

const monthNames = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'
];

function initializeCalendar() {
    const requiredIds = [
        'prevMonth',
        'nextMonth',
        'currentMonth',
        'calendarMonth',
        'eventsList',
        'showAllEvents'
    ];

    // Pages without a calendar can safely use this script.
    if (!requiredIds.every(id => document.getElementById(id))) return;

    document.getElementById('prevMonth').addEventListener('click', () => {
        changeMonth(-1);
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        changeMonth(1);
    });

    document.getElementById('showAllEvents').addEventListener('click', () => {
        document.querySelectorAll('.calendar-day[aria-pressed]').forEach(button => {
            button.setAttribute('aria-pressed', 'false');
        });

        renderEventsList();
    });

    renderCalendar();
}

function changeMonth(offset) {
    currentDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + offset,
        1
    );

    renderCalendar();
}

function dateKey(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatDate(value) {
    const [year, month, day] = value.split('-').map(Number);

    return new Date(year, month - 1, day).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function renderCalendar() {
    const calendarMonth = document.getElementById('calendarMonth');

    if (!calendarMonth) return;

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    document.getElementById('currentMonth').textContent =
        `${monthNames[month]} ${year}`;

    calendarMonth.replaceChildren();

    // Calendar weekday headings.
    const header = document.createElement('div');
    header.className = 'calendar-header';

    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => {
        const element = document.createElement('div');
        element.className = 'day-name';
        element.textContent = day;
        header.appendChild(element);
    });

    calendarMonth.appendChild(header);

    // Calendar grid.
    const grid = document.createElement('div');
    grid.className = 'calendar-grid';

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = new Date();

    const todayKey = dateKey(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    // Consistent six-week calendar grid.
    for (let i = 0; i < 42; i++) {
        const day = i - firstDay + 1;
        const actualDate = new Date(year, month, day);
        const inMonth = day >= 1 && day <= daysInMonth;

        const key = dateKey(
            actualDate.getFullYear(),
            actualDate.getMonth(),
            actualDate.getDate()
        );

        const hasEvent = inMonth && events.some(event => event.date === key);

        const element = document.createElement(hasEvent ? 'button' : 'div');

        element.className = 'calendar-day';
        element.textContent = actualDate.getDate();

        if (!inMonth) {
            element.classList.add('other-month');
        }

        if (inMonth && key === todayKey) {
            element.classList.add('today');
            element.setAttribute('aria-current', 'date');
        }

        if (hasEvent) {
            element.type = 'button';
            element.classList.add('has-event');
            element.setAttribute('aria-label', `Show events for ${formatDate(key)}`);
            element.setAttribute('aria-pressed', 'false');

            element.addEventListener('click', () => {
                grid.querySelectorAll('[aria-pressed]').forEach(button => {
                    button.setAttribute('aria-pressed', 'false');
                });

                element.setAttribute('aria-pressed', 'true');
                renderEventsList(key);
            });
        }

        grid.appendChild(element);
    }

    calendarMonth.appendChild(grid);

    renderEventsList();
}

function renderEventsList(selectedDate = null) {
    const list = document.getElementById('eventsList');

    if (!list) return;

    const monthPrefix = dateKey(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
    ).slice(0, 7);

    const matching = events.filter(event =>
        selectedDate
            ? event.date === selectedDate
            : event.date.startsWith(monthPrefix + '-')
    ).sort((a, b) => a.date.localeCompare(b.date));

    list.replaceChildren();

    // Empty calendar message.
    if (!matching.length) {
        const message = document.createElement('div');
        message.className = 'no-events';

        message.textContent = selectedDate
            ? 'No events on this date.'
            : 'No events scheduled for this month. Check back soon!';

        list.appendChild(message);

        const link = document.createElement('a');
        link.href = 'https://mailman23.u.washington.edu/mailman/listinfo/thelodge';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Join our listserv for event announcements.';

        message.append(document.createElement('br'), link);

        return;
    }

    matching.forEach(event => {
        list.appendChild(createEventElement(event));
    });
}

function createEventElement(event) {
    const item = document.createElement('article');
    item.className = 'event-item';

    const fields = [
        ['event-date', formatDate(event.date)],
        ['event-title', event.title],
        ['event-description', event.description],
        ['event-location', event.location ? `📍 ${event.location}` : '']
    ];

    // Display event details safely as plain text.
    fields.forEach(([className, value]) => {
        if (!value) return;

        const element = document.createElement('div');
        element.className = className;
        element.textContent = value;

        item.appendChild(element);
    });

    // Optional RSVP button and flyer thumbnail.
    if (event.rsvp || event.poster) {
        const actions = document.createElement('div');

        actions.style.display = 'flex';
        actions.style.flexWrap = 'wrap';
        actions.style.alignItems = 'center';
        actions.style.gap = '1rem';
        actions.style.marginTop = '1rem';

        // RSVP button.
        if (event.rsvp) {
            const rsvpButton = document.createElement('a');

            rsvpButton.href = event.rsvp;
            rsvpButton.className = 'cta-button';
            rsvpButton.textContent = 'RSVP for Event ↗';
            rsvpButton.target = '_blank';
            rsvpButton.rel = 'noopener noreferrer';

            actions.appendChild(rsvpButton);
        }

        // Clickable event flyer.
        if (event.poster) {
            const posterLink = document.createElement('a');

            posterLink.href = event.poster;
            posterLink.target = '_blank';
            posterLink.rel = 'noopener noreferrer';
            posterLink.setAttribute('aria-label', `View full flyer for ${event.title}`);

            posterLink.style.display = 'flex';
            posterLink.style.flexDirection = 'column';
            posterLink.style.alignItems = 'center';
            posterLink.style.color = 'var(--primary-green)';
            posterLink.style.fontSize = '0.85rem';
            posterLink.style.fontWeight = '600';

            const posterImage = document.createElement('img');

            posterImage.src = event.poster;
            posterImage.alt = `Promotional flyer for ${event.title}`;
            posterImage.loading = 'lazy';
            posterImage.decoding = 'async';

            posterImage.style.width = '100px';
            posterImage.style.maxWidth = '100%';
            posterImage.style.height = 'auto';
            posterImage.style.borderRadius = '4px';
            posterImage.style.border = '1px solid var(--border-color)';

            const posterLabel = document.createElement('span');
            posterLabel.textContent = 'View Flyer ↗';

            // Keep the clickable text link if the thumbnail cannot load.
            posterImage.addEventListener('error', () => {
                posterImage.style.display = 'none';
            });

            posterLink.appendChild(posterImage);
            posterLink.appendChild(posterLabel);

            actions.appendChild(posterLink);
        }

        item.appendChild(actions);
    }

    return item;
}
