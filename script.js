// Import necessary Firestore functions from the Firebase SDK.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, doc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// --- Firebase Configuration ---
// IMPORTANT: Replace this placeholder with your own Firebase project configuration.
// You can find this in your Firebase project settings under "General".
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// --- Application Initialization ---
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- DOM Element References ---
const logElement = document.getElementById('log');
const importBtn = document.getElementById('import-btn');

/**
 * Logs a message to the UI with appropriate styling.
 * @param {string} message - The message to display.
 * @param {string} [type=''] - The type of message ('success', 'error', 'info', 'phase').
 */
function logMessage(message, type = '') {
    const span = document.createElement('span');
    if (type) {
        span.className = `log-${type}`;
    }
    span.textContent = message + '\n';
    logElement.appendChild(span);
    logElement.parentElement.scrollTop = logElement.parentElement.scrollHeight;
}

/**
 * Manages the UI state, disabling or enabling the import button.
 * @param {boolean} isLoading - True if the import process is running.
 */
function setUIState(isLoading) {
    importBtn.disabled = isLoading;
    importBtn.textContent = isLoading ? 'Importing...' : 'Start Content Package Import';
}

/**
 * Fetches and parses the content package from the local JSON file.
 * @returns {Promise<object>} A promise that resolves with the parsed JSON content.
 */
async function fetchContentPackage() {
    logMessage("Fetching content package from 'content-package.json'...", 'info');
    const response = await fetch('content-package.json');
    if (!response.ok) {
        throw new Error('Failed to load the content package file. Make sure it exists and is accessible.');
    }
    return response.json();
}

/**
 * Processes and imports the primary items (e.g., questions, products, articles).
 * It creates a map to link temporary local IDs to the final Firestore document IDs.
 * @param {Array<object>} items - An array of primary item objects from the JSON file.
 * @returns {Promise<Map<string, string>>} A promise that resolves with a map of {localId: firestoreId}.
 */
async function processPrimaryItems(items) {
    if (!items || items.length === 0) {
        logMessage("Phase 1: No primary items to add.", 'phase');
        return new Map();
    }

    logMessage(`Phase 1: Processing ${items.length} primary items...`, 'phase');
    const idMap = new Map();

    for (const item of items) {
        const { localId, ...itemData } = item;
        // The collection name 'items' is generic. A real application might use 'questions', 'products', etc.
        const docRef = await addDoc(collection(db, "items"), itemData);
        idMap.set(localId, docRef.id);
        logMessage(`> Item "${localId}" saved with Firestore ID: ${docRef.id}`, 'success');
    }
    return idMap;
}

/**
 * Processes collections (e.g., simulations, categories) that depend on the primary items.
 * @param {Array<object>} collections - An array of collection objects.
 * @param {Map<string, string>} idMap - The map of local IDs to Firestore IDs.
 */
async function processDependentCollections(collections, idMap) {
    if (!collections || collections.length === 0) {
        logMessage("Phase 2: No dependent collections to add.", 'phase');
        return;
    }

    logMessage(`Phase 2: Processing ${collections.length} dependent collections...`, 'phase');
    for (const coll of collections) {
        const { id: collectionId, itemIds, ...collectionData } = coll;

        // Save the collection metadata (e.g., name, description).
        await setDoc(doc(db, "collections", collectionId), collectionData);
        logMessage(`> Metadata for collection "${collectionId}" saved successfully.`);

        // Resolve local IDs to real Firestore IDs.
        const resolvedItemIds = itemIds.map(id => idMap.get(id) || id);
        
        // Save the list of resolved IDs, creating the relationship.
        await setDoc(doc(db, "collection_items", collectionId), { item_ids: resolvedItemIds });
        logMessage(`> Item list for "${collectionId}" (${resolvedItemIds.length} items) saved successfully.`, 'success');
    }
}

/**
 * Main function to handle the entire import process.
 */
async function handleImport() {
    setUIState(true);
    logElement.innerHTML = '';
    logMessage("Starting batch import process...", 'info');

    try {
        const contentPackage = await fetchContentPackage();
        
        // The process is divided into phases to handle dependencies correctly.
        const itemIdMap = await processPrimaryItems(contentPackage.newItems);
        await processDependentCollections(contentPackage.newCollections, itemIdMap);

        logMessage("\nPROCESS COMPLETED SUCCESSFULLY!", 'success');

    } catch (error) {
        console.error("Batch import error: ", error);
        logMessage(`\nERROR: ${error.message}`, 'error');
    } finally {
        setUIState(false);
    }
}

// Attach the main function to the button's click event.
importBtn.addEventListener('click', handleImport);
