import { writeExtensionField } from '../../../extensions.js';
import { characters, eventSource, event_types, this_chid } from '../../../../script.js';

/**
 * Extension: Disable Global Lore
 *
 * Adds a per-character toggle to exclude global lorebooks/world info
 * from that character's prompt context.
 */

const EXTENSION_KEY = 'disable_global_lore';

/**
 * Returns the current value of the toggle for the given character.
 * @param {number|string} chid Character ID
 * @returns {boolean}
 */
function getToggleState(chid) {
    return Boolean(characters[chid]?.data?.extensions?.[EXTENSION_KEY]);
}

/**
 * Creates and inserts the toggle UI into the character edit panel.
 * Called once on init.
 */
function createToggleUI() {
    const container = document.getElementById('creators_notes_div');
    if (!container) {
        console.debug('[Disable Global Lore] Creator\'s notes div not found, deferring...');
        return;
    }

    const toggle = document.createElement('div');
    toggle.id = 'disable_global_lore_toggle';
    toggle.title = 'Toggle global lorebooks for this character.';
    toggle.style.cssText = 'display: inline-flex; align-items: center; gap: 4px; padding: 2px 5px; border: 1px solid var(--SmartThemeBorderColor); border-radius: 5px; background-color: var(--SmartThemeBlurTintColor); color: var(--SmartThemeBodyColor); cursor: pointer; font-size: inherit; line-height: 1.2; transition: var(--animation-duration-2x, 0.2s);';

    const icon = document.createElement('i');
    icon.id = 'disable_global_lore_icon';
    icon.className = 'fa-solid fa-fw fa-book-open';
    toggle.appendChild(icon);

    const label = document.createElement('span');
    label.id = 'disable_global_lore_label';
    toggle.appendChild(label);

    // Insert after the styles button
    const stylesButton = document.getElementById('creators_note_styles_button');
    if (stylesButton?.parentNode) {
        stylesButton.parentNode.insertBefore(toggle, stylesButton.nextSibling);
    } else {
        container.appendChild(toggle);
    }

    // Set initial visual state
    updateToggleVisual(this_chid);

    // Click handler
    toggle.addEventListener('click', async (e) => {
        e.stopPropagation();
        const chid = this_chid;
        if (chid === undefined) return;

        const current = getToggleState(chid);
        const newValue = !current;

        await writeExtensionField(chid, EXTENSION_KEY, newValue);
        updateToggleVisual(chid);
    });
}

/**
 * Updates the toggle visual state for the given character.
 * @param {number|string} chid Character ID
 */
function updateToggleVisual(chid) {
    const toggle = document.getElementById('disable_global_lore_toggle');
    const icon = document.getElementById('disable_global_lore_icon');
    const label = document.getElementById('disable_global_lore_label');
    if (!toggle || !icon || !label) return;

    const isActive = getToggleState(chid);

    toggle.classList.toggle('active_toggle', isActive);
    toggle.style.color = isActive ? 'var(--interactable-color-highlight, #ffd700)' : '';
    toggle.style.filter = isActive ? 'none' : 'grayscale(0.5)';
    toggle.title = isActive
        ? 'Global lorebooks are disabled for this character.'
        : 'Global lorebooks are allowed for this character.';
    icon.className = isActive
        ? 'fa-solid fa-fw fa-book'
        : 'fa-solid fa-fw fa-book-open';
    label.textContent = isActive ? 'Global lore: disabled' : 'Global lore: allowed';
}

/**
 * Handler for CHARACTER_EDITOR_OPENED event.
 * Refreshes the toggle state to match the currently viewed character.
 * @param {number} chid Character ID
 */
function onCharacterEditorOpened(chid) {
    updateToggleVisual(chid);
}


/**
 * Handler for WORLDINFO_ENTRIES_LOADED event.
 * Clears global lore entries if the current character has the toggle enabled.
 * Mutates the array in-place because emit() awaits all listeners before
 * getSortedEntries() spreads the arrays.
 * @param {{ globalLore: object[], characterLore: object[], chatLore: object[], personaLore: object[] }} data
 */
function onWorldInfoEntriesLoaded(data) {
    const chid = this_chid;
    if (chid === undefined) return;
    if (!getToggleState(chid)) return;
    data.globalLore.length = 0;
    console.debug('[Disable Global Lore] Suppressed global entries for character', characters[chid]?.name);
}
/**
 * Extension entry point.
 */
export async function init() {
    createToggleUI();

    // Listen for character editor being opened to sync toggle state
    eventSource.on(event_types.CHARACTER_EDITOR_OPENED, onCharacterEditorOpened);

    // Also sync on character edited to reflect any changes
    eventSource.on(event_types.CHARACTER_EDITED, () => {
        if (this_chid !== undefined) {
            updateToggleVisual(this_chid);
        }
    });

    // Intercept world info entries to suppress global lore when toggle is active
    eventSource.on(event_types.WORLDINFO_ENTRIES_LOADED, onWorldInfoEntriesLoaded);

    console.debug('[Disable Global Lore] Extension initialized');
}