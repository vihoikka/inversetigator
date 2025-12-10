// Inversetigator - Timeline View

const segmentColors = [
    '#e74c3c', '#3498db', '#27ae60', '#9b59b6',
    '#f39c12', '#1abc9c', '#e67e22', '#34495e',
    '#e91e63', '#00bcd4', '#8bc34a', '#ff5722',
    '#673ab7', '#009688', '#ffc107', '#795548'
];

let inversionCount = 0;
let inversions = [];
let currentStep = 0;
let isPlaying = false;
let playInterval = null;
let animationSpeed = 1500;
let genomeState = [];
let allGenomeStates = [];
let breakpoints = [];
let genomeLength = null;
let genomeStart = 0;

function addInversion(bp1 = '', bp2 = '') {
    const container = document.getElementById('inversionInputs');
    const index = inversionCount++;

    const row = document.createElement('div');
    row.className = 'inversion-row';
    row.id = `inv-row-${index}`;
    row.innerHTML = `
        <span class="order-badge">${index + 1}</span>
        <label>Inversion ${index + 1}:</label>
        <input type="text" placeholder="Start position" id="bp1-${index}" value="${bp1}">
        <span>-</span>
        <input type="text" placeholder="End position" id="bp2-${index}" value="${bp2}">
        <button class="btn-danger" onclick="removeInversion(${index})">Remove</button>
    `;
    container.appendChild(row);
    updateOrderBadges();
}

function removeInversion(index) {
    const row = document.getElementById(`inv-row-${index}`);
    if (row) {
        row.remove();
        updateOrderBadges();
    }
}

function updateOrderBadges() {
    const rows = document.querySelectorAll('.inversion-row');
    rows.forEach((row, i) => {
        const badge = row.querySelector('.order-badge');
        const label = row.querySelector('label');
        if (badge) badge.textContent = i + 1;
        if (label) label.textContent = `Inversion ${i + 1}:`;
    });
}

function getInversions() {
    const invs = [];
    const rows = document.querySelectorAll('.inversion-row');

    rows.forEach((row, index) => {
        const inputs = row.querySelectorAll('input');
        const bp1 = parseNumber(inputs[0].value);
        const bp2 = parseNumber(inputs[1].value);

        if (!isNaN(bp1) && !isNaN(bp2)) {
            invs.push({
                index: index + 1,
                start: Math.min(bp1, bp2),
                end: Math.max(bp1, bp2)
            });
        }
    });

    return invs;
}

function calculateBreakpoints(inversions) {
    const points = new Set([0]);
    inversions.forEach(inv => {
        points.add(inv.start);
        points.add(inv.end);
    });
    return Array.from(points).sort((a, b) => a - b);
}

function initializeGenome(breakpoints) {
    const segments = [];
    for (let i = 0; i < breakpoints.length - 1; i++) {
        const start = breakpoints[i];
        const end = breakpoints[i + 1];
        segments.push({
            id: i,
            originalStart: start,
            originalEnd: end,
            currentStart: start,
            currentEnd: end,
            inverted: false,
            color: segmentColors[i % segmentColors.length]
        });
    }
    const lastBp = breakpoints[breakpoints.length - 1];
    const finalEnd = lastBp + (breakpoints[1] - breakpoints[0]);
    segments.push({
        id: breakpoints.length - 1,
        originalStart: lastBp,
        originalEnd: finalEnd,
        currentStart: lastBp,
        currentEnd: finalEnd,
        inverted: false,
        color: segmentColors[(breakpoints.length - 1) % segmentColors.length],
        isFinal: true
    });
    return segments;
}

function applyInversion(segments, inversion) {
    const newSegments = segments.map(s => ({ ...s }));

    const toInvert = [];
    for (let i = 0; i < newSegments.length; i++) {
        const seg = newSegments[i];
        if (seg.currentStart < inversion.end && seg.currentEnd > inversion.start) {
            toInvert.push(i);
        }
    }

    if (toInvert.length > 0) {
        const minIdx = Math.min(...toInvert);
        const maxIdx = Math.max(...toInvert);
        const inversionStart = newSegments[minIdx].currentStart;

        const extracted = toInvert.map(i => ({
            ...newSegments[i],
            inverted: !newSegments[i].inverted
        })).reverse();

        let pos = inversionStart;
        for (let i = 0; i < extracted.length; i++) {
            const width = extracted[i].originalEnd - extracted[i].originalStart;
            extracted[i].currentStart = pos;
            extracted[i].currentEnd = pos + width;
            pos += width;
        }

        return [
            ...newSegments.slice(0, minIdx),
            ...extracted,
            ...newSegments.slice(maxIdx + 1)
        ];
    }

    return newSegments;
}

function renderGenome(segments) {
    const stackedContainer = document.getElementById('stackedGenomes');
    const markersContainer = document.getElementById('positionMarkers');
    stackedContainer.innerHTML = '';
    markersContainer.innerHTML = '';

    const segmentWidth = segments.reduce((sum, seg) => sum + (seg.originalEnd - seg.originalStart), 0);
    const maxInvPos = Math.max(...breakpoints);
    let displayStart = genomeStart;
    let displayEnd = genomeLength || maxInvPos;

    const statesToShow = allGenomeStates.slice(0, currentStep + 1);

    statesToShow.forEach((state, stateIndex) => {
        const isCurrent = stateIndex === currentStep;

        const row = document.createElement('div');
        row.className = `genome-row ${isCurrent ? 'current' : 'previous'}`;
        row.id = `genome-row-${stateIndex}`;

        const label = document.createElement('div');
        label.className = 'genome-row-label';
        label.textContent = stateIndex === 0 ? 'Original' : `Inv ${stateIndex}`;
        row.appendChild(label);

        const genomeContainer = document.createElement('div');
        genomeContainer.className = 'genome-container';
        genomeContainer.id = `genome-container-${stateIndex}`;

        state.segments.forEach((seg) => {
            const width = seg.originalEnd - seg.originalStart;
            const widthPercent = (width / segmentWidth) * 100;

            const div = document.createElement('div');
            div.className = 'genome-segment';
            div.style.width = `${widthPercent}%`;
            div.style.background = seg.color;
            div.dataset.segmentId = seg.id;

            const segLabel = seg.isFinal ? `${formatNumber(seg.originalStart)}+` :
                `${formatNumber(seg.originalStart)}-${formatNumber(seg.originalEnd)}`;

            div.innerHTML = `
                <span class="segment-label">${String.fromCharCode(65 + seg.id)}</span>
                <span class="orientation">${seg.inverted ? '&larr;' : '&rarr;'}</span>
            `;
            div.title = `Segment ${String.fromCharCode(65 + seg.id)}: ${segLabel}\nOrientation: ${seg.inverted ? 'Inverted' : 'Original'}`;

            genomeContainer.appendChild(div);
        });

        row.appendChild(genomeContainer);
        stackedContainer.appendChild(row);
    });

    setTimeout(() => {
        drawInversionLines(statesToShow);
    }, 50);

    const vizElement = document.getElementById('visualization');
    const vizWidth = vizElement.clientWidth - 65;
    renderPositionMarkers(displayStart, displayEnd, vizWidth);
    renderSegmentColors(segments);
}

function drawInversionLines(states) {
    document.querySelectorAll('.inversion-lines-container').forEach(el => el.remove());

    for (let i = 1; i < states.length; i++) {
        const prevRow = document.getElementById(`genome-row-${i - 1}`);
        const currRow = document.getElementById(`genome-row-${i}`);

        if (!prevRow || !currRow) continue;

        const prevContainer = document.getElementById(`genome-container-${i - 1}`);

        const svgContainer = document.createElement('div');
        svgContainer.className = 'inversion-lines-container';
        const topOffset = prevRow.offsetTop + 40;
        const height = currRow.offsetTop - prevRow.offsetTop - 40;
        svgContainer.style.top = `${topOffset}px`;
        svgContainer.style.height = `${height}px`;

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'inversion-lines-svg');
        svg.style.position = 'absolute';
        svg.style.top = '0';
        svg.style.left = '0';
        svg.style.width = '100%';
        svg.style.height = '100%';
        svg.setAttribute('viewBox', `0 0 ${prevContainer.offsetWidth} ${height}`);
        svg.setAttribute('preserveAspectRatio', 'none');

        const prevState = states[i - 1].segments;
        const currState = states[i].segments;

        const containerWidth = prevContainer.offsetWidth;
        const segmentWidth = prevState.reduce((sum, seg) => sum + (seg.originalEnd - seg.originalStart), 0);

        const prevPositions = calculateSegmentPositions(prevState, containerWidth, segmentWidth);
        const currPositions = calculateSegmentPositions(currState, containerWidth, segmentWidth);

        prevState.forEach(seg => {
            const prevPos = prevPositions.find(p => p.id === seg.id);
            const currPos = currPositions.find(p => p.id === seg.id);
            const currSeg = currState.find(s => s.id === seg.id);

            if (prevPos && currPos && currSeg) {
                const wasInverted = seg.inverted !== currSeg.inverted;
                const ribbon = document.createElementNS('http://www.w3.org/2000/svg', 'path');

                let d;
                if (wasInverted && Math.abs(prevPos.center - currPos.center) < 1) {
                    const cpOffset = height * 0.4;
                    d = `
                        M ${prevPos.start} 0
                        C ${prevPos.start} ${cpOffset}, ${currPos.end} ${height - cpOffset}, ${currPos.end} ${height}
                        L ${currPos.start} ${height}
                        C ${currPos.start} ${height - cpOffset}, ${prevPos.end} ${cpOffset}, ${prevPos.end} 0
                        Z
                    `;
                } else {
                    const cpOffset = height * 0.4;
                    d = `
                        M ${prevPos.start} 0
                        C ${prevPos.start} ${cpOffset}, ${currPos.start} ${height - cpOffset}, ${currPos.start} ${height}
                        L ${currPos.end} ${height}
                        C ${currPos.end} ${height - cpOffset}, ${prevPos.end} ${cpOffset}, ${prevPos.end} 0
                        Z
                    `;
                }

                ribbon.setAttribute('d', d);
                ribbon.setAttribute('fill', seg.color);
                ribbon.setAttribute('class', 'synteny-ribbon' + (wasInverted ? ' inverted' : ''));

                const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
                title.textContent = `Segment ${String.fromCharCode(65 + seg.id)}${wasInverted ? ' (inverted)' : ''}`;
                ribbon.appendChild(title);

                svg.appendChild(ribbon);
            }
        });

        svgContainer.appendChild(svg);
        document.getElementById('stackedGenomes').appendChild(svgContainer);
    }
}

function calculateSegmentPositions(segments, containerWidth, totalSegmentWidth) {
    const positions = [];
    let currentX = 0;

    segments.forEach(seg => {
        const width = (seg.originalEnd - seg.originalStart);
        const widthPx = (width / totalSegmentWidth) * containerWidth;

        positions.push({
            id: seg.id,
            start: currentX,
            end: currentX + widthPx,
            center: currentX + widthPx / 2,
            width: widthPx
        });

        currentX += widthPx;
    });

    return positions;
}

function renderPositionMarkers(start, end, vizWidth) {
    const container = document.getElementById('positionMarkers');
    container.innerHTML = '';

    const range = end - start;
    const targetTicks = 8;
    const rawInterval = range / targetTicks;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawInterval)));
    const normalized = rawInterval / magnitude;

    let interval;
    if (normalized <= 1.5) interval = magnitude;
    else if (normalized <= 3) interval = 2 * magnitude;
    else if (normalized <= 7) interval = 5 * magnitude;
    else interval = 10 * magnitude;

    const firstTick = Math.ceil(start / interval) * interval;

    for (let pos = firstTick; pos <= end; pos += interval) {
        const xPercent = ((pos - start) / range) * 100;

        const marker = document.createElement('div');
        marker.className = 'position-marker major';
        marker.style.left = `${xPercent}%`;
        marker.textContent = formatCompactNumber(pos);
        container.appendChild(marker);
    }

    if (firstTick > start) {
        const startMarker = document.createElement('div');
        startMarker.className = 'position-marker';
        startMarker.style.left = '0%';
        startMarker.textContent = formatCompactNumber(start);
        container.appendChild(startMarker);
    }

    const lastTick = Math.floor(end / interval) * interval;
    if (lastTick < end && (end - lastTick) / range > 0.05) {
        const endMarker = document.createElement('div');
        endMarker.className = 'position-marker';
        endMarker.style.left = '100%';
        endMarker.textContent = formatCompactNumber(end);
        container.appendChild(endMarker);
    }
}

function formatCompactNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(0) + 'k';
    }
    return num.toString();
}

function renderSegmentColors(segments) {
    const container = document.getElementById('segmentColors');
    const uniqueSegments = [...new Map(segments.map(s => [s.id, s])).values()].sort((a, b) => a.id - b.id);

    container.innerHTML = uniqueSegments.map(seg => {
        const label = seg.isFinal ? `${formatNumber(seg.originalStart)}+` :
            `${formatNumber(seg.originalStart)}-${formatNumber(seg.originalEnd)}`;
        return `
            <div class="color-item">
                <span class="color-box" style="background: ${seg.color}"></span>
                <span>${String.fromCharCode(65 + seg.id)}: ${label}</span>
            </div>
        `;
    }).join('');
}

function renderHistory() {
    const container = document.getElementById('historySteps');
    let html = `
        <div class="history-step ${currentStep === 0 ? 'active' : 'completed'}">
            <div class="step-number">0</div>
            <div class="step-info">
                <div class="step-title">Original Genome</div>
                <div class="step-desc">Reference state before any inversions</div>
            </div>
        </div>
    `;

    inversions.forEach((inv, i) => {
        const stepNum = i + 1;
        let className = 'history-step';
        if (stepNum === currentStep) className += ' active';
        else if (stepNum < currentStep) className += ' completed';
        else className += ' future';

        html += `
            <div class="${className}" onclick="goToStep(${stepNum})">
                <div class="step-number">${stepNum}</div>
                <div class="step-info">
                    <div class="step-title">Inversion ${stepNum}</div>
                    <div class="step-desc">${formatNumber(inv.start)} - ${formatNumber(inv.end)}</div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function updateStepIndicator() {
    const indicator = document.getElementById('stepIndicator');
    if (currentStep === 0) {
        indicator.textContent = 'Original Genome';
    } else {
        const inv = inversions[currentStep - 1];
        indicator.textContent = `After Inversion ${currentStep}: ${formatNumber(inv.start)} - ${formatNumber(inv.end)}`;
    }
}

function goToStep(step) {
    currentStep = step;
    genomeState = allGenomeStates[currentStep].segments;

    renderGenome(genomeState);
    renderHistory();
    updateStepIndicator();
}

function stepForward() {
    if (currentStep < inversions.length) {
        goToStep(currentStep + 1);
    }
}

function stepBackward() {
    if (currentStep > 0) {
        goToStep(currentStep - 1);
    }
}

function goToStart() {
    goToStep(0);
}

function goToEnd() {
    goToStep(inversions.length);
}

function togglePlay() {
    isPlaying = !isPlaying;
    const btn = document.getElementById('playPauseBtn');

    if (isPlaying) {
        btn.innerHTML = '&#10074;&#10074;';
        playInterval = setInterval(() => {
            if (currentStep < inversions.length) {
                stepForward();
            } else {
                togglePlay();
            }
        }, animationSpeed);
    } else {
        btn.innerHTML = '&#9654;';
        if (playInterval) {
            clearInterval(playInterval);
            playInterval = null;
        }
    }
}

function updateSpeed() {
    const slider = document.getElementById('speedSlider');
    const display = document.getElementById('speedValue');
    animationSpeed = parseInt(slider.value);
    display.textContent = (animationSpeed / 1000).toFixed(1) + 's';

    if (isPlaying) {
        clearInterval(playInterval);
        playInterval = setInterval(() => {
            if (currentStep < inversions.length) {
                stepForward();
            } else {
                togglePlay();
            }
        }, animationSpeed);
    }
}

function startVisualization() {
    inversions = getInversions();

    if (inversions.length === 0) {
        alert('Please add at least one inversion with valid coordinates.');
        return;
    }

    const genomeLengthInput = document.getElementById('genomeLengthInput').value;
    genomeLength = genomeLengthInput ? parseNumber(genomeLengthInput) : null;
    genomeStart = 0;

    breakpoints = calculateBreakpoints(inversions);

    allGenomeStates = [];
    let currentState = initializeGenome(breakpoints);
    allGenomeStates.push({ segments: JSON.parse(JSON.stringify(currentState)), inversion: null });

    for (let i = 0; i < inversions.length; i++) {
        currentState = applyInversion(currentState, inversions[i]);
        allGenomeStates.push({ segments: JSON.parse(JSON.stringify(currentState)), inversion: inversions[i] });
    }

    genomeState = allGenomeStates[0].segments;
    currentStep = 0;

    document.getElementById('resultsContainer').style.display = 'block';

    renderGenome(genomeState);
    renderHistory();
    updateStepIndicator();

    isPlaying = false;
    document.getElementById('playPauseBtn').innerHTML = '&#9654;';
    if (playInterval) {
        clearInterval(playInterval);
        playInterval = null;
    }
}

function loadExampleData() {
    document.getElementById('inversionInputs').innerHTML = '';
    inversionCount = 0;

    document.getElementById('genomeLengthInput').value = '1000';

    addInversion('20', '120');
    addInversion('300', '600');
    addInversion('500', '900');
}

// Initialize with 3 empty inversions
addInversion();
addInversion();
addInversion();
