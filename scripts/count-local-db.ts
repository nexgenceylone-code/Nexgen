import * as fs from 'fs';
import * as path from 'path';

async function main() {
    const dbPath = path.join(process.cwd(), 'local_database.json');
    if (!fs.existsSync(dbPath)) {
        console.error("local_database.json does not exist");
        return;
    }
    
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    console.log("Root keys in local_database.json:", Object.keys(db));
    
    for (const key of Object.keys(db)) {
        if (Array.isArray(db[key])) {
            console.log(`- Table/Collection '${key}': ${db[key].length} records`);
        } else {
            console.log(`- Key '${key}':`, typeof db[key]);
        }
    }
}

main().catch(console.error);
