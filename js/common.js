// Inversetigator - Common functionality

// Version - update this when creating a new release/tag
const VERSION = 'v1.1.0';

// Display version badge
document.getElementById('versionBadge').textContent = VERSION;

// Generate citation with current date
function generateCitation() {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    return `Inversetigator (${VERSION}). https://inversetigator.com. Accessed ${dateStr}.`;
}

// Initialize citation text
document.getElementById('citationText').textContent = generateCitation();

// Copy citation to clipboard
function copyCitation() {
    const citation = generateCitation();
    navigator.clipboard.writeText(citation).then(() => {
        const btn = event.target;
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => btn.textContent = originalText, 2000);
    });
}

// Utility functions
function parseNumber(str) {
    return parseInt(str.replace(/[,\s]/g, ''), 10);
}

function formatNumber(num) {
    return num.toLocaleString();
}
