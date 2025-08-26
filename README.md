# Firestore Batch Importer

A simple yet powerful web-based utility tool designed to batch-import structured content from a local JSON file into a Google Firestore database. This tool is perfect for developers who need to quickly populate a database with initial data, such as products, articles, questions, or any other related content.

## Key Features

- **Dependency Resolution:** Utilizes a two-phase import process. It first imports primary items (like products or questions) and then processes dependent collections (like categories or exams), correctly resolving relationships using a temporary `localId` system.
- **Generic Structure:** The tool is not tied to a specific data model. By editing the `content-package.json`, you can adapt it to import any kind of data in batches.
- **Clear UI Logging:** Provides real-time feedback on the import process directly in the browser, with color-coded messages for success, errors, and informational steps.
- **Secure by Design:** The Firebase configuration is intentionally left as a placeholder in `script.js`, ensuring no sensitive keys are ever committed to version control.

## Tech Stack

- **Frontend:** HTML5, CSS3
- **Logic:** JavaScript (ES Modules)
- **Database:** Google Firebase SDK (Firestore)

## Setup and Configuration

1.  **Clone or Download:** Get the project files.
2.  **Firebase Project:** Ensure you have a Firebase project with Firestore enabled.
3.  **Update Firebase Config:** Open `script.js` and replace the placeholder `firebaseConfig` object with your project's configuration keys from your Firebase project settings.
    ```javascript
    // IMPORTANT: Replace this placeholder with your own Firebase project configuration.
    const firebaseConfig = {
      apiKey: "YOUR_API_KEY",
      authDomain: "YOUR_AUTH_DOMAIN",
      // ...and so on
    };
    ```
4.  **Prepare your JSON:** Edit the `content-package.json` file with your own data. Ensure it is in the same folder as `index.html`.

## Usage

1.  Open the `index.html` file in a web browser.
2.  Click the "Start Content Package Import" button.
3.  Observe the log for real-time updates.

## JSON File Structure

The `content-package.json` must contain two main keys: `newItems` and `newCollections`.

-   **`newItems`**: An array of your primary data objects (e.g., products, articles). Each item **must** have a unique `localId` string, which acts as a temporary identifier.
-   **`newCollections`**: An array of collection objects that group the primary items. The `itemIds` array within each collection should reference the `localId` of the items. The script will automatically replace these with the real Firestore IDs.

```json
{
  "newItems": [
    {
      "localId": "unique-alias-for-item-1",
      "name": "My First Product",
      "price": 19.99
    }
  ],
  "newCollections": [
    {
      "id": "summer-collection-2025",
      "name": "Summer Collection",
      "itemIds": [
        "unique-alias-for-item-1"
      ]
    }
  ]
}
