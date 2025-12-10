// Inversetigator - Breakpoint Analysis

const colors = [
    '#e74c3c', '#3498db', '#27ae60', '#9b59b6',
    '#f39c12', '#1abc9c', '#e67e22', '#34495e'
];

let inversionCount = 0;

function addInversion(bp1 = '', bp2 = '') {
    const container = document.getElementById('inversionInputs');
    const index = inversionCount++;
    const color = colors[index % colors.length];

    const row = document.createElement('div');
    row.className = 'inversion-row';
    row.id = `inv-row-${index}`;
    row.innerHTML = `
        <span class="color-indicator" style="background: ${color}"></span>
        <label>inv${index + 1}:</label>
        <input type="text" placeholder="Breakpoint 1" id="bp1-${index}" value="${bp1}">
        <span>-</span>
        <input type="text" placeholder="Breakpoint 2" id="bp2-${index}" value="${bp2}">
        <button class="btn-danger" onclick="removeInversion(${index})">Remove</button>
    `;
    container.appendChild(row);
}

function removeInversion(index) {
    const row = document.getElementById(`inv-row-${index}`);
    if (row) {
        row.remove();
    }
}

function getInversions() {
    const inversions = [];
    const rows = document.querySelectorAll('.inversion-row');

    rows.forEach((row, displayIndex) => {
        const inputs = row.querySelectorAll('input');
        const bp1 = parseNumber(inputs[0].value);
        const bp2 = parseNumber(inputs[1].value);

        if (!isNaN(bp1) && !isNaN(bp2)) {
            inversions.push({
                name: `inv${displayIndex + 1}`,
                bp1: Math.min(bp1, bp2),
                bp2: Math.max(bp1, bp2),
                originalBp1: bp1,
                originalBp2: bp2,
                color: colors[displayIndex % colors.length]
            });
        }
    });

    return inversions;
}

function isInside(position, inversion) {
    return position > inversion.bp1 && position < inversion.bp2;
}

function analyzeBreakpoint(position, inversions, currentInversion) {
    const overlapping = inversions.filter(inv =>
        inv.name !== currentInversion.name && isInside(position, inv)
    );

    const count = overlapping.length;
    const signature = count % 2 === 0 ? '++/--' : '+/-';

    return {
        position,
        overlapping,
        count,
        signature
    };
}

function analyze() {
    const inversions = getInversions();

    if (inversions.length === 0) {
        alert('Please add at least one inversion with valid coordinates.');
        return;
    }

    document.getElementById('resultsContainer').style.display = 'block';
    drawVisualization(inversions);
    generateResultsTable(inversions);
}

function drawVisualization(inversions) {
    const viz = document.getElementById('visualization');
    const legend = document.getElementById('legend');

    viz.innerHTML = '<div class="chromosome-line"></div>';
    legend.innerHTML = '';

    let minPos = Infinity;
    let maxPos = -Infinity;

    inversions.forEach(inv => {
        minPos = Math.min(minPos, inv.bp1);
        maxPos = Math.max(maxPos, inv.bp2);
    });

    const range = maxPos - minPos;
    const padding = range * 0.1;
    minPos -= padding;
    maxPos += padding;

    const vizWidth = viz.clientWidth - 40;
    const leftOffset = 20;

    function posToX(pos) {
        return leftOffset + ((pos - minPos) / (maxPos - minPos)) * vizWidth;
    }

    inversions.forEach((inv, index) => {
        const x1 = posToX(inv.bp1);
        const x2 = posToX(inv.bp2);
        const y = 60 + (index * 35);

        const bar = document.createElement('div');
        bar.className = 'inversion-bar';
        bar.style.left = `${x1}px`;
        bar.style.width = `${x2 - x1}px`;
        bar.style.top = `${y}px`;
        bar.style.background = inv.color;
        viz.appendChild(bar);

        const label = document.createElement('div');
        label.className = 'inversion-label';
        label.style.left = `${x1 + 5}px`;
        label.style.top = `${y + 5}px`;
        label.textContent = inv.name;
        viz.appendChild(label);

        [inv.bp1, inv.bp2].forEach((bp) => {
            const marker = document.createElement('div');
            marker.className = 'breakpoint-marker';
            marker.style.left = `${posToX(bp)}px`;
            marker.style.top = `${y}px`;
            marker.style.height = '30px';
            marker.style.background = inv.color;
            viz.appendChild(marker);
        });

        const legendItem = document.createElement('div');
        legendItem.className = 'legend-item';
        legendItem.innerHTML = `
            <span class="color-indicator" style="background: ${inv.color}"></span>
            <span>${inv.name}: ${formatNumber(inv.bp1)} - ${formatNumber(inv.bp2)}</span>
        `;
        legend.appendChild(legendItem);
    });

    const scalePositions = [minPos, minPos + (maxPos - minPos) / 2, maxPos];
    scalePositions.forEach(pos => {
        const label = document.createElement('div');
        label.className = 'scale-label';
        label.style.left = `${posToX(pos)}px`;
        label.style.transform = 'translateX(-50%)';
        label.textContent = formatNumber(Math.round(pos));
        viz.appendChild(label);
    });
}

function generateResultsTable(inversions) {
    const container = document.getElementById('resultsTable');

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Inversion</th>
                    <th>Breakpoint</th>
                    <th>Position</th>
                    <th>Inside Other Inversions</th>
                    <th>Overlap Count</th>
                    <th>Read Signature</th>
                </tr>
            </thead>
            <tbody>
    `;

    inversions.forEach(inv => {
        const bp1Analysis = analyzeBreakpoint(inv.originalBp1, inversions, inv);
        const bp2Analysis = analyzeBreakpoint(inv.originalBp2, inversions, inv);

        [
            { label: 'Left', analysis: inv.originalBp1 <= inv.originalBp2 ? bp1Analysis : bp2Analysis },
            { label: 'Right', analysis: inv.originalBp1 <= inv.originalBp2 ? bp2Analysis : bp1Analysis }
        ].forEach((bp, index) => {
            const signatureClass = bp.analysis.signature === '++/--' ? 'signature-normal' : 'signature-flipped';
            const overlappingNames = bp.analysis.overlapping.map(o => o.name).join(', ') || '-';

            html += `
                <tr>
                    ${index === 0 ? `<td rowspan="2" style="vertical-align: middle;"><span class="color-indicator" style="background: ${inv.color}; vertical-align: middle;"></span> <strong>${inv.name}</strong></td>` : ''}
                    <td>${bp.label}</td>
                    <td>${formatNumber(bp.analysis.position)}</td>
                    <td class="overlap-list">${overlappingNames}</td>
                    <td>${bp.analysis.count} (${bp.analysis.count % 2 === 0 ? 'even' : 'odd'})</td>
                    <td class="signature ${signatureClass}">${bp.analysis.signature}</td>
                </tr>
            `;
        });
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

function loadExampleData() {
    document.getElementById('inversionInputs').innerHTML = '';
    inversionCount = 0;

    addInversion('20', '120');
    addInversion('300', '600');
    addInversion('500', '900');
}

// Initialize with 3 empty inversions
addInversion();
addInversion();
addInversion();
