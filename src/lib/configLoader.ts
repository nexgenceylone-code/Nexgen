import fs from 'fs';
import path from 'path';

/**
 * Sovereign Config Loader
 * cPanel වැනි පරිසරයකදී පහසුවෙන් JSON ෆයිල් එකක් හරහා පද්ධතියේ පහසුකම් ක්‍රියාත්මක කිරීමට සහාය වේ.
 */
export function loadSovereignConfig() {
    if (typeof window !== 'undefined' || typeof process === 'undefined' || !process.cwd) {
        return false;
    }
    
    try {
        const joinFn = path && typeof path.join === 'function' ? path.join : null;
        const configPath = joinFn ? joinFn(process.cwd(), 'sovereign_config.json') : 'sovereign_config.json';
        
        if (fs && typeof fs.existsSync === 'function' && fs.existsSync(configPath)) {
            const configRaw = fs.readFileSync(configPath, 'utf-8');
            const config = JSON.parse(configRaw);
            
            console.log("[SYSTEM] Sovereign JSON Config detected. Loading credentials...");
            
            // Map JSON keys to process.env for compatibility with existing logic
            Object.keys(config).forEach(key => {
                process.env[key] = config[key];
            });
            
            console.log("[SYSTEM] Config loaded successfully from JSON.");
            return true;
        }
    } catch (error) {
        console.error("[SYSTEM] Error reading sovereign_config.json:", error);
    }
    return false;
}

